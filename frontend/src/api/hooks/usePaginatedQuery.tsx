import type { PaginatedResponse } from '@starsector-builds/shared/types';
import { useQuery } from '@tanstack/react-query';

import { buildApiRequest, normalizeQueryParams } from '../apiRequestBuilder';
import fetchSafe from '../fetchSafe';
import type { ApiEndpoint, ControlParams } from '../types';

type PlaceholderDataOption<TData> =
    | TData
    | ((
          previousData: TData | undefined,
          previousQuery: unknown,
      ) => TData | undefined);

interface UsePaginatedQueryProps<T> {
    endpoint: ApiEndpoint;
    params: Partial<ControlParams>;
    resourceKey: string;
    scope?: string;
    isEnabled?: boolean;
    placeholderData?: PlaceholderDataOption<PaginatedResponse<T>>;
}

export function usePaginatedQuery<T>({
    endpoint,
    params,
    resourceKey,
    scope = 'paginated',
    isEnabled = true,
    placeholderData,
}: UsePaginatedQueryProps<T>) {
    const request = buildApiRequest({
        endpoint,
        params,
    });
    const key = normalizeQueryParams(params) ?? null;
    const query = useQuery({
        queryKey: [resourceKey, scope, key],
        queryFn: () => fetchSafe<PaginatedResponse<T>>(request),
        enabled: isEnabled,
        placeholderData,
    });

    return {
        data: query.data?.data ?? [],
        total: query.data?.meta.total ?? 0,
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
    };
}
