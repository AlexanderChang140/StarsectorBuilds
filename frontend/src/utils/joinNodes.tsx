import { Fragment, type ReactNode } from 'react';

export function joinNodes(
    nodes: readonly ReactNode[],
    separator: ReactNode,
): ReactNode[] {
    return nodes.flatMap((node, index) =>
        index < nodes.length - 1
            ? [node, <Fragment key={`sep-${index}`}>{separator}</Fragment>]
            : [node],
    );
}
