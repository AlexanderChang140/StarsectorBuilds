import type { HullmodVersionFull } from '@starsector-builds/shared/hullmods/types';
import type {
    Projection,
} from '@starsector-builds/shared/types';

import { buildFields } from '@/api/apiRequestBuilder';
import { usePaginatedQuery } from '@/api/hooks/usePaginatedQuery';

import { HULLMOD_KEYS } from '../../constants/keys';
import { QUERY_LIMIT } from '../../constants/query';

const MOD_VERSION_ID: keyof HullmodVersionFull = 'mod_version_id';

export default function useHullmodsQuery(
    modVersionIds: number[],
    pageIndex: number,
) {
    const limit = QUERY_LIMIT;

    return usePaginatedQuery<
        Projection<HullmodVersionFull, typeof HULLMOD_KEYS>
    >({
        endpoint: '/api/hullmod-versions',
        params: {
            fields: buildFields(HULLMOD_KEYS),
            filter: {
                [MOD_VERSION_ID]: {
                    values: modVersionIds,
                },
                hide: { values: [false] },
            },
            limit,
            offset: pageIndex * limit,
        },
        resourceKey: 'hullmod-versions',
        isEnabled: modVersionIds.length > 0,
        placeholderData: (prev) =>
            modVersionIds.length > 0 ? prev : undefined,
    });
}
