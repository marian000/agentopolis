import { Fragment } from 'react';

/** Sentences one after another, each translated alone. */
export const Sentences = ({ list }: { list: readonly string[] }) => <>{list.map((text, i) => <Fragment key={text}>{i > 0 && ' '}<span>{text}</span></Fragment>)}</>;
