import type { HullmodVersionFull } from '@starsector-builds/shared/hullmods/types';
import type { Projection } from '@starsector-builds/shared/types';

import { buildFields } from '@/api/apiRequestBuilder';
import { usePaginatedQuery } from '@/api/hooks/usePaginatedQuery';

import { HULLMOD_KEYS } from '../../constants/keys';
import { QUERY_LIMIT } from '../../constants/query';

export default function useInstalledHullmodsQuery(hullmodVersionIds: number[]) {
    const limit = QUERY_LIMIT;

    return usePaginatedQuery<
        Projection<HullmodVersionFull, typeof HULLMOD_KEYS>
    >({
        endpoint: `/api/hullmod-versions`,
        params: {
            fields: buildFields(HULLMOD_KEYS),
            filter: {
                hullmod_version_id: {
                    values: hullmodVersionIds,
                },
                hide: { values: [false] },
            },
            limit,
        },
        resourceKey: 'hullmod-versions',
        isEnabled: hullmodVersionIds.length > 0,
        placeholderData: (prev) =>
            hullmodVersionIds.length > 0 ? prev : undefined,
    });
}
