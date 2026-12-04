import type { Projection } from '@starsector-builds/shared/types';
import type { WingVersionFull } from '@starsector-builds/shared/wings/schema';

import { buildFields } from '@/api/apiRequestBuilder';
import { usePaginatedQuery } from '@/api/hooks/usePaginatedQuery';

import { WING_KEYS } from '../../constants/keys';
import { QUERY_LIMIT } from '../../constants/query';

const WING_VERSION_ID: keyof WingVersionFull = 'wing_version_id';

export default function useInstalledWingsQuery(wingVids: number[]) {
    const limit = QUERY_LIMIT;

    return usePaginatedQuery<Projection<WingVersionFull, typeof WING_KEYS>>({
        endpoint: `/api/wing-versions`,
        params: {
            fields: buildFields(WING_KEYS),
            filter: {
                [WING_VERSION_ID]: {
                    values: wingVids,
                },
            },
            limit,
        },
        resourceKey: 'wing-versions',
        isEnabled: wingVids.length > 0,
        placeholderData: (prev) => (wingVids.length > 0 ? prev : undefined),
    });
}
