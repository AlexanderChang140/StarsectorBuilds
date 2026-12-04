import {
    HULLMOD_VERSION_FULL_KEYS,
    type HullmodVersionFull,
} from '@starsector-builds/shared/hullmods/types';
import {
    SHIP_SYSTEM_VERSION_FULL_KEYS,
    type ShipSystemVersionFull,
} from '@starsector-builds/shared/ship_systems/schema';
import {
    SHIP_VERSION_FULL_KEYS,
    SHIP_WEAPON_SLOT_FULL_KEYS,
    type ShipVersionFull,
    type ShipWeaponSlotFull,
} from '@starsector-builds/shared/ships/schema';
import {
    WEAPON_VERSION_FULL_KEYS,
    type WeaponVersionFull,
} from '@starsector-builds/shared/weapons/schema';
import {
    WING_VERSION_FULL_KEYS,
    type WingVersionFull,
} from '@starsector-builds/shared/wings/schema';

import { buildFields } from '@/api/apiRequestBuilder';
import { useApiQuery } from '@/api/hooks/useApiQuery';

interface UseShipDataProps {
    shipVid: number | null;
    shipId: number | null;
    externalModVids?: number[];
}

export function useShipData({
    shipVid,
    shipId,
    externalModVids = [],
}: UseShipDataProps) {
    const hasVersionId = shipVid != null;
    const fields = buildFields(SHIP_VERSION_FULL_KEYS);

    const shipVersionQuery = useApiQuery<ShipVersionFull>({
        endpoint: hasVersionId ? `/api/ship-versions/${shipVid}` : null,
        params: { fields },
        resourceKey: 'ship-versions',
        scope: 'item',
        isEnabled: hasVersionId,
    });

    const shipLatestQuery = useApiQuery<ShipVersionFull>({
        endpoint:
            shipId != null ? `/api/ships/${shipId}/versions/latest` : null,
        params: { fields },
        resourceKey: 'ship-versions',
        scope: 'item',
        isEnabled: shipId != null && !hasVersionId,
    });

    const ship = hasVersionId ? shipVersionQuery : shipLatestQuery;

    const system = useApiQuery<ShipSystemVersionFull>({
        endpoint:
            ship.data?.ship_system_id != null
                ? `/api/ship-systems/${ship.data.ship_system_id}/latest`
                : null,
        params: { fields: buildFields(SHIP_SYSTEM_VERSION_FULL_KEYS) },
        resourceKey: 'ship-systems',
        scope: 'item',
        isEnabled: ship.data?.ship_system_id != null,
    });

    const builtInWeaponIds =
        ship.data?.built_in_weapons.map(([, id]) => id) ?? [];
    const builtInWingIds = ship.data?.built_in_wings.map(([id]) => id) ?? [];
    const builtInHullmodIds = ship.data?.built_in_hullmods ?? [];
    const modVids = Array.from(
        new Set([
            ...(ship.data ? [ship.data.mod_version_id] : []),
            ...externalModVids,
        ]),
    );

    const slots = useApiQuery<ShipWeaponSlotFull[]>({
        endpoint:
            shipVid != null ? `/api/ship-versions/${shipVid}/slots` : null,
        params: { fields: buildFields(SHIP_WEAPON_SLOT_FULL_KEYS) },
        resourceKey: 'weapon-slots',
        scope: 'list',
        isEnabled: shipVid != null,
    });

    const weapons = useApiQuery<WeaponVersionFull[]>({
        endpoint: '/api/weapon-versions/resolve',
        params: {
            fields: buildFields(WEAPON_VERSION_FULL_KEYS),
            filter: {
                weapon_id: { values: builtInWeaponIds },
                mod_version_id: { values: modVids },
            },
        },
        resourceKey: 'weapon-versions',
        scope: 'resolve',
        isEnabled:
            ship.data != null &&
            builtInWeaponIds.length > 0 &&
            modVids.length > 0,
    });

    const wings = useApiQuery<WingVersionFull[]>({
        endpoint: '/api/wing-versions/resolve',
        params: {
            fields: buildFields(WING_VERSION_FULL_KEYS),
            filter: {
                wing_id: { values: builtInWingIds },
                mod_version_id: { values: modVids },
            },
        },
        resourceKey: 'wing-versions',
        scope: 'resolve',
        isEnabled:
            ship.data != null &&
            builtInWingIds.length > 0 &&
            modVids.length > 0,
    });

    const hullmods = useApiQuery<HullmodVersionFull[]>({
        endpoint: '/api/hullmod-versions/resolve',
        params: {
            fields: buildFields(HULLMOD_VERSION_FULL_KEYS),
            filter: {
                hullmod_id: { values: builtInHullmodIds },
                mod_version_id: { values: modVids },
            },
        },
        resourceKey: 'hullmod-versions',
        scope: 'resolve',
        isEnabled:
            ship.data != null &&
            builtInHullmodIds.length > 0 &&
            modVids.length > 0,
    });

    return {
        ship,
        system,
        slots,
        weapons,
        wings,
        hullmods,
    };
}
