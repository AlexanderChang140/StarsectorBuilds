import type {
    Projection,
} from '@starsector-builds/shared/types';
import type { WingVersionFull } from '@starsector-builds/shared/wings/schema';

import { buildFields } from '@/api/apiRequestBuilder';
import { usePaginatedQuery } from '@/api/hooks/usePaginatedQuery';
import type { Sort } from '@/api/types';

import { WING_KEYS } from '../../constants/keys';
import { QUERY_LIMIT } from '../../constants/query';

const MOD_VERSION_ID: keyof WingVersionFull = 'mod_version_id';

export default function useWingsQuery(
    modVersionIds: number[],
    pageIndex: number,
) {
    const limit = QUERY_LIMIT;

    const sort: Sort<(typeof WING_KEYS)[number]>[] = [['op_cost', 'DESC']];

    return usePaginatedQuery<Projection<WingVersionFull, typeof WING_KEYS>>({
        endpoint: '/api/wing-versions',
        params: {
            fields: buildFields(WING_KEYS),
            filter: {
                [MOD_VERSION_ID]: {
                    values: modVersionIds,
                },
            },
            sort,
            limit,
            offset: pageIndex * limit,
        },
        resourceKey: 'wing-versions',
        scope: 'list',
        isEnabled: modVersionIds.length > 0,
        placeholderData: (prev) =>
            modVersionIds.length > 0 ? prev : undefined,
    });
}
