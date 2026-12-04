import type {
    Projection,
} from '@starsector-builds/shared/types';
import type { WeaponVersionFull } from '@starsector-builds/shared/weapons/schema';

import { buildFields } from '@/api/apiRequestBuilder';
import { usePaginatedQuery } from '@/api/hooks/usePaginatedQuery';

import { WEAPON_KEYS } from '../../constants/keys';
import { QUERY_LIMIT } from '../../constants/query';

export default function useInstalledWeaponsQuery(weaponVersionIds: number[]) {
    const limit = QUERY_LIMIT;

    return usePaginatedQuery<Projection<WeaponVersionFull, typeof WEAPON_KEYS>>(
        {
            endpoint: `/api/weapon-versions`,
            params: {
                fields: buildFields(WEAPON_KEYS),
                filter: {
                    weapon_version_id: {
                        values: weaponVersionIds,
                    },
                },
                limit,
            },
            resourceKey: 'weapon-versions',
            isEnabled: weaponVersionIds.length > 0,
            placeholderData: (prev) =>
                weaponVersionIds.length > 0 ? prev : undefined,
        },
    );
}
