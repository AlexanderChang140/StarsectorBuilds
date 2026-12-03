import type { Order } from '@/api/types';
import styles from '@/components/Table/Table.module.css';
import TableBody from '@/components/Table/TableBody';
import TableHead from '@/components/Table/TableHead';

type TableProps<T> = {
    columns: {
        label: string;
        accessor: keyof T;
    }[];
    initialData: T[];
    links?: Partial<Record<keyof T, (row: T) => string>>;
    sort?: { field: keyof T; order: Order };
    onSortChange: (accessor: keyof T, sortOrder: Order) => void;
};

export default function Table<T>({
    columns,
    initialData,
    links,
    sort,
    onSortChange,
}: TableProps<T>) {
    return (
        <div className={styles.tableContainer}>
            <table>
                <TableHead
                    columns={columns}
                    sort={sort}
                    onSortChange={onSortChange}
                />
                <TableBody columns={columns} data={initialData} links={links} />
            </table>
        </div>
    );
}
