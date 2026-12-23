import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseSync } from 'vite';

/** Reads every text a player can see out of the source. Only the tests and the translators use this. */

interface Node {
  readonly type: string;
  readonly [key: string]: unknown;
}

const isNode = (value: unknown): value is Node => typeof value === 'object' && value !== null && typeof (value as Node).type === 'string';
const list = (value: unknown) => (Array.isArray(value) ? value.filter(isNode) : []);

/** The rule JSX uses for line breaks in a text. */
function jsxText(raw: string): string {
  const lines = raw.split(/\r\n|\n|\r/);
  return lines
    .map((line, i) => (i === 0 ? line : line.replace(/^[ \t]+/, '')))
    .map((line, i) => (i === lines.length - 1 ? line : line.replace(/[ \t]+$/, '')))
    .filter(Boolean)
    .join(' ');
}

const SKIPPED = new Set(['ImportDeclaration', 'TSTypeAliasDeclaration', 'TSInterfaceDeclaration']);
const PLAIN_PROPS = /^(aria-label|title|alt|placeholder|label|name|note|text|quote|story|trayLabel|goalText|value|side|question|client)$/;

export function textsIn(file: string, source: string): string[] {
  const found: string[] = [];

  function template(node: Node): string {
    let at = 0;
    return (node['quasis'] as { value: { cooked: string } }[]).map(({ value }, i) => (i ? `{${at++}}` : '') + value.cooked).join('');
  }

  function element(node: Node) {
    let at = 0;
    let hasText = false;
    const sentence = list(node['children']).map((child) => {
      if (child.type === 'JSXText') {
        const text = jsxText(child['raw'] as string);
        hasText ||= /\p{L}/u.test(text);
        return text;
      }
      if (child.type === 'JSXExpressionContainer') {
        const inner = child['expression'] as Node;
        if (inner.type === 'JSXEmptyExpression') return '';
        if (inner.type === 'Literal' && typeof inner['value'] === 'string') return inner['value'];
      }
      return `{${at++}}`;
    }).join('');
    if (hasText) found.push(sentence.trim());
  }

  function visit(value: unknown, under: string) {
    if (Array.isArray(value)) return value.forEach((one) => visit(one, under));
    if (!isNode(value)) return;
    if (SKIPPED.has(value.type)) return;
    // Errors are for programmers, and code is code in every language.
    if (value.type === 'NewExpression' && (value['callee'] as Node)['name'] === 'Error') return;
    if (value.type === 'Property' && (value['key'] as Node)['name'] === 'code') return;
    if (value.type === 'JSXElement' || value.type === 'JSXFragment') element(value);
    if (value.type === 'JSXAttribute') {
      const { name } = value['name'] as { name: string };
      const inner = value['value'] as Node | null;
      if (inner?.type === 'Literal' && !PLAIN_PROPS.test(name)) return;
      if (/^(className|to|href|here|style|d|viewBox|key|id|type|mode)$/.test(name)) return;
    }
    if (value.type === 'Literal' && typeof value['value'] === 'string') found.push(value['value']);
    if (value.type === 'TemplateLiteral') found.push(template(value));
    for (const [key, child] of Object.entries(value)) {
      if (key === 'typeAnnotation' || key === 'typeArguments' || key === 'returnType' || key === 'source') continue;
      if (key === 'key' && !value['computed']) continue;
      visit(child, value.type);
    }
  }

  visit(parseSync(file, source).program, '');
  return found;
}

/** Ids, class names, colours and paths are not texts. A text has a space in it, or starts with a capital. */
export const isForPlayers = (text: string) =>
  /\p{L}{2}/u.test(text.replace(/\{\d+\}/g, '')) && (/\s/.test(text.trim()) || /^[“{]?\p{Lu}/u.test(text)) && !/^(#|\.\/|M\d|https?:|[a-z]+(-[a-z]+)+$)/.test(text);

export function sourceFiles(folder: string): string[] {
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$|^i18n/.test(file))
    .map((file) => join(folder, file));
}

export const allTexts = (folder: string) =>
  new Map(sourceFiles(folder).map((file) => [file.slice(folder.length + 1), [...new Set(textsIn(file, readFileSync(file, 'utf8')).filter(isForPlayers))]] as const));
