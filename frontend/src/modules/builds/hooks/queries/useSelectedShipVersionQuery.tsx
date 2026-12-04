import type { ShipVersionFull } from '@starsector-builds/shared/ships/schema';

import useSelectedVersionQuery from '@/hooks/useSelectedVersionQuery';

import { SELECTED_SHIP_VERSION_KEYS } from '../../constants/keys';

export function useSelectedShipVersionQuery(
    shipId: number | null,
    selectedVersion: number | null,
) {
    return useSelectedVersionQuery<
        ShipVersionFull,
        typeof SELECTED_SHIP_VERSION_KEYS
    >({
        resourceKey: 'selectedShipVersion',
        id: selectedVersion,
        idKey: 'ship_version_id',
        keys: SELECTED_SHIP_VERSION_KEYS,
        endpoint: shipId ? `/api/ships/${shipId}/versions` : null,
    });
}
