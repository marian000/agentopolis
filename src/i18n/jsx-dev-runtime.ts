import type { ElementType, Key } from 'react';
import * as dev from 'react/jsx-dev-runtime';
import { translateProps } from './jsx';

/** The same as `jsx-runtime.ts`, for the development server. */
export type { JSX } from 'react/jsx-runtime';
export const Fragment = dev.Fragment;

type JsxDev = (type: ElementType, props: Record<string, unknown>, key: Key | undefined, isStatic: boolean, source?: unknown, self?: unknown) => unknown;
const reactJsxDev = (dev as unknown as { readonly jsxDEV: JsxDev }).jsxDEV;

export const jsxDEV: JsxDev = (type, given, key, isStatic, source, self) => {
  const { props, isList } = translateProps(type, given, typeof type === 'string' || (type as unknown) === Fragment);
  return reactJsxDev(type, props, key, isStatic || isList, source, self);
};
