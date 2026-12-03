import { clsx } from 'clsx';
import type { ReactNode } from 'react';

import styles from './Info.module.css';

interface StatDataProps {
    children: ReactNode;
    className?: string;
}

export function StatList({ children, className }: StatDataProps) {
    return <dl className={clsx(styles.data, className)}>{children}</dl>;
}

interface StatRowProps {
    label: string;
    value: ReactNode;
    enabled?: boolean;
    classNames?: { label?: string; value?: string };
}

export function StatRow({
    label,
    value,
    enabled = true,
    classNames,
}: StatRowProps) {
    if (value == null || !enabled) {
        return null;
    }

    return (
        <>
            <dt className={clsx(styles.label, classNames?.label)}>{label}</dt>
            <dd className={clsx(styles.value, classNames?.value)}>{value}</dd>
        </>
    );
}

interface MiscStatProps {
    label: string;
    value: string | number | null;
    append?: string;
}

export function MiscStat({ label, value, append }: MiscStatProps) {
    if (value == null) {
        return null;
    }

    //TODO: Use dt/dd
    return (
        <li>
            {label}: {value}
            {append}
        </li>
    );
}

export function RowSpace({ length = 1 }: { length?: number }) {
    return Array.from({ length }).map((_, i) => (
        <div key={i} className={styles.rowSpace} aria-hidden={true} />
    ));
}

interface SectionHeaderProps {
    title: string;
    as?: 'h1' | 'h2' | 'h3' | 'h4';
    className?: string;
}

export function SectionHeader({
    title,
    as: Heading = 'h2',
    className,
}: SectionHeaderProps) {
    return (
        <Heading className={clsx(styles.sectionHeader, className)}>
            {title}
        </Heading>
    );
}
