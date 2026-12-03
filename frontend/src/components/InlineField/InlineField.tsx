import { clsx } from 'clsx';
import type { ReactNode } from 'react';

import styles from './InlineField.module.css';

interface InlineFieldProps {
    label: string;
    value: ReactNode;
    separator?: string;
    classNames?: {
        root?: string;
        label?: string;
        value?: string;
    };
}

export function InlineField({
    label,
    value,
    separator = ': ',
    classNames,
}: InlineFieldProps) {
    if (value == null || value === false || value === '') {
        return null;
    }

    return (
        <div className={clsx(styles.root, classNames?.root)}>
            <span className={clsx(styles.label, classNames?.label)}>
                {label}
                {separator}
            </span>
            <span className={clsx(styles.value, classNames?.value)}>
                {value}
            </span>
        </div>
    );
}
