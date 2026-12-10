import { clsx } from 'clsx';
import type { FormEvent } from 'react';

import styles from './BuildForm.module.css';

interface BuildFormProps {
    onSubmit: (e: FormEvent<HTMLFormElement>) => void;
    onCommitTitle: (title: string) => void;
    onCommitDescription: (content: string) => void;
    className?: string;
}

export function BuildForm({
    onSubmit,
    onCommitTitle,
    onCommitDescription,
    className,
}: BuildFormProps) {
    return (
        <form className={clsx(styles.form, className)} onSubmit={onSubmit}>
            <div className={styles.title}>
                <label htmlFor="title">Title</label>
                <input
                    id="title"
                    type="text"
                    onBlur={(e) => onCommitTitle(e.target.value)}
                />
            </div>
            <div className={styles.description}>
                <label htmlFor="description">Description</label>
                <textarea
                    id="description"
                    rows={4}
                    onBlur={(e) => onCommitDescription(e.target.value)}
                />
            </div>
            <button className={styles.save} type="submit">
                Save
            </button>
        </form>
    );
}
