import type { ApiResponse } from '@starsector-builds/shared/types';
import { useQuery } from '@tanstack/react-query';

import { buildApiRequest, normalizeQueryParams } from '../apiRequestBuilder';
import fetchSafe from '../fetchSafe';
import type { ApiEndpoint, ControlParams } from '../types';

interface UseApiQueryProps {
    endpoint: ApiEndpoint | null;
    params: Partial<ControlParams>;
    resourceKey: string;
    scope?: string;
    isEnabled?: boolean;
}

export function useApiQuery<T>({
    endpoint,
    params,
    resourceKey,
    scope = 'item',
    isEnabled = true,
}: UseApiQueryProps) {
    const request = buildApiRequest({
        endpoint,
        params,
    });
    const key = normalizeQueryParams(params) ?? null;
    const query = useQuery({
        queryKey: [resourceKey, scope, endpoint, key],
        queryFn: () => fetchSafe<ApiResponse<T>>(request),
        enabled: isEnabled && endpoint != null,
    });

    return {
        data: query.data?.data,
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
    };
}
