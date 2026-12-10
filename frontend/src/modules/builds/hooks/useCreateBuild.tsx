import type { PreparedBuild } from '@starsector-builds/shared/builds/types';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { buildApiRequest } from '@/api/apiRequestBuilder';
import fetchSafe from '@/api/fetchSafe';

import type { BuildState } from './useBuildState';

export function useCreateBuild() {
    const navigate = useNavigate();
    const request = buildApiRequest({ endpoint: '/api/builds' });

    return useMutation({
        mutationFn: (newBuild: BuildState) => {
            return fetchSafe<{ buildId: number }>(request, {
                method: 'POST',
                body: JSON.stringify(serializeBuild(newBuild)),
            });
        },
        onSuccess: (data) => navigate(`/builds/${data.buildId}`),
    });
}

function serializeBuild(build: BuildState): PreparedBuild {
    return {
        ...build,
        modVersions: Array.from(build.modVersions),
    };
}
