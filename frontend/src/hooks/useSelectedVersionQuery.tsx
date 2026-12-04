import type { Projection } from '@starsector-builds/shared/types';

import { buildFields } from '@/api/apiRequestBuilder';
import { useApiQuery } from '@/api/hooks/useApiQuery';
import type { ApiEndpoint, ControlParams } from '@/api/types';

type VersionData = {
    major: number;
    minor: number;
    patch: string;
};

interface UseSelectedVersionQueryProps<
    TData extends VersionData,
    TKeys extends (keyof TData)[],
> {
    resourceKey: string;
    id: number | undefined | null;
    idKey: TKeys[number];
    keys: TKeys;
    endpoint: ApiEndpoint | null;
}

export default function useSelectedVersionQuery<
    TData extends VersionData,
    TKeys extends (keyof TData)[],
>({
    resourceKey,
    id,
    idKey,
    keys,
    endpoint,
}: UseSelectedVersionQueryProps<TData, TKeys>) {
    const options: Partial<ControlParams> =
        id != null
            ? { filter: { [idKey]: { values: [id] } } }
            : {
                  sort: [
                      ['major', 'ASC'],
                      ['minor', 'ASC'],
                      ['patch', 'ASC'],
                  ],
                  limit: 1,
              };

    const query = useApiQuery<Projection<TData, typeof keys>[]>({
        endpoint: endpoint,
        params: {
            fields: buildFields(keys),
            ...options,
        },
        resourceKey,
        isEnabled: id != null,
    });

    return { ...query, data: query.data?.[0] };
}
