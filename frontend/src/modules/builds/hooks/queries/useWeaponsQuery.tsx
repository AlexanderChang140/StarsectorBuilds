import type { Projection } from '@starsector-builds/shared/types';
import type { WeaponVersionFull } from '@starsector-builds/shared/weapons/schema';

import { buildFields } from '@/api/apiRequestBuilder';
import { usePaginatedQuery } from '@/api/hooks/usePaginatedQuery';
import type { Filter, Sort } from '@/api/types';

import { WEAPON_KEYS } from '../../constants/keys';
import { QUERY_LIMIT } from '../../constants/query';
import type { ActiveSlot } from '../../types';
import { isVisibleSlotType } from '../../utils/slot';
import { expandWeaponSize, expandWeaponType } from '../../utils/weapons';

const MOD_VERSION_ID: keyof WeaponVersionFull = 'mod_version_id';
const WEAPON_SIZE: keyof WeaponVersionFull = 'weapon_size';
const WEAPON_TYPE: keyof WeaponVersionFull = 'weapon_type';

export default function useWeaponsQuery(
    modVersionIds: number[],
    activeSlot: ActiveSlot | null,
    pageIndex: number,
) {
    const limit = QUERY_LIMIT;

    const slotFilters: Record<string, Filter> =
        activeSlot && isVisibleSlotType(activeSlot.weapon_type)
            ? {
                  [WEAPON_SIZE]: {
                      values: expandWeaponSize(activeSlot.weapon_size),
                  },
                  [WEAPON_TYPE]: {
                      values: expandWeaponType(activeSlot.weapon_type),
                  },
              }
            : {};

    const sort: Sort<(typeof WEAPON_KEYS)[number]>[] = [
        ['weapon_size_id', 'DESC'],
        ['op_cost', 'DESC'],
    ];
    console.log({
        fields: buildFields(WEAPON_KEYS),
        filter: {
            [MOD_VERSION_ID]: {
                values: modVersionIds,
            },
            ...slotFilters,
        },
        sort,
        limit,
        offset: pageIndex * limit,
    });
    return usePaginatedQuery<Projection<WeaponVersionFull, typeof WEAPON_KEYS>>(
        {
            endpoint: `/api/weapon-versions`,
            params: {
                fields: buildFields(WEAPON_KEYS),
                filter: {
                    [MOD_VERSION_ID]: {
                        values: modVersionIds,
                    },
                    ...slotFilters,
                },
                sort,
                limit,
                offset: pageIndex * limit,
            },
            resourceKey: 'weapon-versions',
            scope: 'list',
            isEnabled: modVersionIds.length > 0,
            placeholderData: (prev) =>
                modVersionIds.length > 0 ? prev : undefined,
        },
    );
}
