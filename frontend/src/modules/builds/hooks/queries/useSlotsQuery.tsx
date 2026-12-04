import {
    SHIP_WEAPON_SLOT_FULL_KEYS,
    type ShipWeaponSlotFull,
} from '@starsector-builds/shared/ships/schema';
import type { Projection } from '@starsector-builds/shared/types';

import { buildFields } from '@/api/apiRequestBuilder';
import { useApiQuery } from '@/api/hooks/useApiQuery';

import { SHIP_WEAPON_SLOT_KEYS } from '../../constants/keys';

export default function useSlotsQuery(shipVid: number | null) {
    return useApiQuery<
        Projection<ShipWeaponSlotFull, typeof SHIP_WEAPON_SLOT_KEYS>[]
    >({
        endpoint:
            shipVid != null ? `/api/ship-versions/${shipVid}/slots` : null,
        params: {
            fields: buildFields(SHIP_WEAPON_SLOT_FULL_KEYS),
        },
        resourceKey: 'slots',
        scope: 'list',
        isEnabled: shipVid != null,
    });
}
