import { HULLMOD_VERSION_FULL_KEYS } from '@starsector-builds/shared/hullmods/types';

import type { FilterableColumnKeys } from '../../db/helpers/filter.ts';
import type { HullmodVersionsFullRow } from '../../db/tables.ts';
import type { SortableColumnKeys } from '../../server/parser/sortParser.ts';
import { removeArrayKeys } from '../../utils/helpers.ts';

export const HULLMOD_VERSION_FILTER_KEYS = removeArrayKeys(
    HULLMOD_VERSION_FULL_KEYS,
    ['tags', 'ui_tags'],
) satisfies FilterableColumnKeys<HullmodVersionsFullRow>;

export const HULLMOD_VERSION_SORT_KEYS = removeArrayKeys(
    HULLMOD_VERSION_FULL_KEYS,
    ['tags', 'ui_tags', 'hide', 'hide_everywhere'],
) satisfies SortableColumnKeys<HullmodVersionsFullRow>;
