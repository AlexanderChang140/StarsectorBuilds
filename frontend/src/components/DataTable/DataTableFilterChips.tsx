import { useState } from 'react';
import { useSearchParams } from 'react-router';

import type { Item } from '@/types/component';
import { typedEntries } from '@/utils/object';

import useURLChips from './hooks/useURLChips';
import CommandComboBox from '../CommandComboBox/CommandComboBox';
import useFilterChipsData, {
    type CategoryConfig,
    type ChipConfig,
} from '../filter/hooks/useFilterChipsData';
import useChipStates from '../LabeledSelectChip/hooks/useChipStates';
import LabeledSelectChip from '../LabeledSelectChip/LabeledSelectChip';

interface DataTableFilterChipsProps<
    TCategory,
    TCategoryKeys extends readonly (keyof TCategory)[],
    TChip,
    TChipKeys extends readonly (keyof TChip)[],
> {
    category: CategoryConfig<TCategory, TCategoryKeys>;
    chips: ChipConfig<TChip, TChipKeys>;
}

const COMBO_BOX_OPTIONS = {
    button: {
        label: 'Mods',
        isLabelVisible: true,
        text: 'Select a mod',
    },
    comboBox: { defaultFilter: () => true },
} as const;

export default function DataTableFilterChips<
    TCategory,
    TCategoryKeys extends readonly (keyof TCategory)[],
    TChip,
    TChipKeys extends readonly (keyof TChip)[],
>({
    category,
    chips,
}: DataTableFilterChipsProps<TCategory, TCategoryKeys, TChip, TChipKeys>) {
    const [searchParams, setSearchParams] = useSearchParams();
    const [categoryInput, setCategoryInput] = useState('');

    const {
        chipStates,
        addChipState,
        removeChipState,
        updateChipState,
        hydrateChipStates,
    } = useChipStates();

    const chipParamKey = String(chips.valueKey);

    const syncChipValuesToURL = (nextStates: typeof chipStates) => {
        setSearchParams((prevParams) => {
            const params = new URLSearchParams(prevParams);
            params.delete(chipParamKey);
            for (const [, { selected }] of typedEntries(nextStates)) {
                if (selected) {
                    params.append(chipParamKey, selected.value);
                }
            }
            return params;
        });
    };

    useURLChips({
        onURLChipsChange: hydrateChipStates,
        category,
        chips,
        searchParams,
    });

    const { categoryFilters, chipFilters } = useFilterChipsData({
        chipStates,
        categoryInput,
        category,
        chips,
    });

    const handleCategorySelect = (categoryValue: string) => {
        const nextCategory = categoryFilters.find(
            (filter) => filter.value === categoryValue,
        );
        if (!nextCategory) return;

        addChipState({
            value: categoryValue,
            label: nextCategory.label,
        });
    };

    const handleChipSelectedChange: typeof updateChipState = (...args) => {
        updateChipState(...args);
    };

    const chipList = typedEntries(chipStates).map(
        ([categoryValue, { categoryLabel, selected }]) => (
            <LabeledSelectChip
                key={categoryValue}
                categoryItem={{
                    value: categoryValue,
                    label: categoryLabel,
                }}
                items={(chipFilters[categoryValue] as Item[] | undefined) ?? []}
                selected={selected}
                onSelectedChange={handleChipSelectedChange}
                onRemoveChip={removeChipState}
            />
        ),
    );

    return (
        <CommandComboBox
            commands={categoryFilters}
            input={categoryInput}
            onInputChange={setCategoryInput}
            onSelect={handleCategorySelect}
            options={COMBO_BOX_OPTIONS}
        >
            {chipList}
        </CommandComboBox>
    );
}
