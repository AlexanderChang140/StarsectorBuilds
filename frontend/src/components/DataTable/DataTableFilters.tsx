import {
    Button,
    Label,
    Popover,
    Select,
    SelectValue,
    type Key,
} from 'react-aria-components';
import { useSearchParams } from 'react-router';

import type { Item } from '@/types/component';
import { sortSubset } from '@/utils/sort';

import styles from './DataTableFilters.module.css';
import { ListBox, ListBoxItem } from '../ListBox/ListBox';

export type TableFilter<TData> = {
    field: keyof TData & string;
    label: string;
    items: readonly Item[];
    isMultiSelect: boolean;
};

interface DataTableFiltersProps<TData> {
    tableFilters: readonly TableFilter<TData>[];
}

export default function DataTableFilters<TData>({
    tableFilters,
}: DataTableFiltersProps<TData>) {
    const [searchParams, setSearchParams] = useSearchParams();

    const handleSelectionChange = (
        field: string,
        selection: Key | Key[] | null,
    ) => {
        const values =
            selection == null
                ? []
                : Array.isArray(selection)
                  ? selection
                  : [selection];
        const selected = [...values].map(String);

        setSearchParams((prev) => {
            const params = new URLSearchParams(prev);
            params.delete(field);
            selected.forEach((value) => {
                params.append(field, value);
            });
            return params;
        });
    };

    return tableFilters.map((filter) => {
        const selectedForField = searchParams.getAll(filter.field);
        const sortedSelected = sortSubset(
            filter.items.map((item) => item.value),
            selectedForField,
        );

        return (
            <Select
                key={filter.field}
                className={styles.select}
                selectionMode={filter.isMultiSelect ? 'multiple' : 'single'}
                value={
                    filter.isMultiSelect
                        ? sortedSelected
                        : (sortedSelected[0] ?? null)
                }
                onChange={(value) => handleSelectionChange(filter.field, value)}
            >
                <Label className={styles.label}>{filter.label}</Label>
                <Button className={styles.button}>
                    <SelectValue />
                </Button>
                <Popover className={styles.content}>
                    <ListBox>
                        {filter.items.map(({ value, label }) => (
                            <ListBoxItem key={value} id={value}>
                                {label}
                            </ListBoxItem>
                        ))}
                    </ListBox>
                </Popover>
            </Select>
        );
    });
}
