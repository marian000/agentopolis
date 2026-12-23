import type { ElementType, Key } from 'react';
import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime';
import { translateProps } from './jsx';

/** The compiler calls this for every element in a .tsx file, instead of React's own version. */
export type { JSX } from 'react/jsx-runtime';
export { Fragment };

type Props = Record<string, unknown>;
const isPage = (type: ElementType) => typeof type === 'string' || (type as unknown) === Fragment;

export function jsx(type: ElementType, given: Props, key?: Key) {
  const { props, isList } = translateProps(type, given, isPage(type));
  return (isList ? reactJsxs : reactJsx)(type, props, key);
}

export const jsxs = (type: ElementType, given: Props, key?: Key) => reactJsxs(type, translateProps(type, given, isPage(type)).props, key);
