import { cloneElement, createElement, Fragment, isValidElement, type ReactNode } from 'react';
import { currentLanguage, PIECE, tr } from './translate';

/**
 * Translates the props of an element of the page. The children of one element are read as one sentence, with the
 * elements inside it as places: `Hours left: <b>2</b> of 6` is looked up as `Hours left: {0} of {1}`.
 */

const TEXT_PROPS = ['aria-label', 'title', 'alt', 'placeholder', 'label'] as const;
/** Code stays as it is in every language, and so does what our toy model reads and writes. */
const CODE = new Set(['code', 'pre', 'style', 'textarea']);

type Props = Record<string, unknown>;

const isText = (child: unknown): child is string | number => typeof child === 'string' || typeof child === 'number';
const inside = (child: unknown): readonly unknown[] => (Array.isArray(child) && child.some(isText) ? child.flatMap(inside) : [child]);
const formatNumber = (value: number) => (Number.isInteger(value) ? String(value) : value.toLocaleString('ro-RO'));

/** A piece keeps its key when words come and go around it, so an input inside a sentence keeps its focus. */
function withKey(piece: unknown, at: number) {
  if (isValidElement(piece)) return piece.key === null ? cloneElement(piece, { key: `piece-${at}` }) : piece;
  return createElement(Fragment, { key: `piece-${at}` }, piece as ReactNode);
}

function translateChildren(children: unknown): { readonly children: unknown; readonly isList: boolean } {
  if (typeof children === 'string') return { children: tr(children), isList: false };
  if (typeof children === 'number') return { children: formatNumber(children), isList: false };
  if (!Array.isArray(children)) return { children, isList: false };
  const list = inside(children).filter((child) => child !== null && child !== undefined && typeof child !== 'boolean');
  if (!list.some((child) => typeof child === 'string')) return { children, isList: false };

  const pieces: unknown[] = [];
  const sentence = list
    .map((child) => {
      if (typeof child === 'string') return child;
      if (typeof child === 'number') return formatNumber(child);
      pieces.push(withKey(child, pieces.length));
      return String.fromCharCode(PIECE + pieces.length - 1);
    })
    .join('');
  const result = tr(sentence).split(/([\uE000-\uF8FF])/u).filter(Boolean).map((part) => {
    const at = part.charCodeAt(0) - PIECE;
    return at >= 0 && at < pieces.length ? pieces[at] : part;
  });
  return { children: result as ReactNode, isList: true };
}

export function translateProps(type: unknown, props: Props, isPage: boolean): { readonly props: Props; readonly isList: boolean } {
  if (currentLanguage() === 'en' || !isPage || props['lang'] === 'en' || CODE.has(type as string)) return { props, isList: false };
  const next: Props = { ...props };
  for (const name of TEXT_PROPS) if (typeof next[name] === 'string') next[name] = tr(next[name]);
  if (!('children' in props)) return { props: next, isList: false };
  const { children, isList } = translateChildren(props['children']);
  next['children'] = children;
  return { props: next, isList };
}
