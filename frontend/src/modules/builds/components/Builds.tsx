import {
    BUILD_FULL_KEYS,
    type BuildFull,
} from '@starsector-builds/shared/builds/types';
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
import { Link } from 'react-router';

import { buildFields } from '@/api/apiRequestBuilder';
import { usePaginatedQuery } from '@/api/hooks/usePaginatedQuery';
import { ListBox, ListBoxItem } from '@/components/ListBox/ListBox';

import styles from './Builds.module.css';
import { ShipIcon } from './canvas/ShipIcon';
import { QUERY_LIMIT } from '../constants/query';

const BUILD_LIMIT = 20;

export function Builds() {
    const pageIndex = 0;

    const { data: buildsData } = usePaginatedQuery<BuildFull>({
        endpoint: '/api/builds',
        resourceKey: 'builds',
        params: {
            fields: buildFields(BUILD_FULL_KEYS),
            limit: BUILD_LIMIT,
            offset: pageIndex * BUILD_LIMIT,
        },
    });

    const shipVids = Array.from(
        new Set(buildsData.map((build) => build.ship_version_id)),
    );
    const { data: shipsData } = usePaginatedQuery<ShipVersionFull>({
        endpoint: '/api/ship-versions',
        resourceKey: 'ship-versions',
        params: {
            fields: buildFields(SHIP_VERSION_FULL_KEYS),
            filter: { ship_version_id: { values: shipVids } },
            limit: QUERY_LIMIT,
        },
        isEnabled: shipVids.length > 0,
    });

    const shipInstanceIds = Array.from(
        new Set(shipsData.map((ship) => ship.ship_instance_id)),
    );
    const { data: slotsData } = usePaginatedQuery<ShipWeaponSlotFull>({
        endpoint: '/api/weapon-slots',
        resourceKey: 'weapon-slots',
        params: {
            fields: buildFields(SHIP_WEAPON_SLOT_FULL_KEYS),
            filter: { ship_instance_id: { values: shipInstanceIds } },
            limit: QUERY_LIMIT,
        },
        isEnabled: shipInstanceIds.length > 0,
    });

    const shipByVid = Object.fromEntries(
        shipsData.map((ship) => [ship.ship_version_id, ship]),
    );

    const buildShipPairs = buildsData
        .map((build) => ({ build, ship: shipByVid[build.ship_version_id] }))
        .filter(
            (pair): pair is { build: BuildFull; ship: ShipVersionFull } =>
                pair.ship != null,
        );

    const weaponVids = Array.from(
        new Set(
            buildShipPairs.flatMap(({ build, ship }) => [
                ...build.installed_weapons.map(([, vid]) => vid),
                ...ship.built_in_weapons.map(([, vid]) => vid),
            ]),
        ),
    );

    const { data: weaponsData } = usePaginatedQuery<WeaponVersionFull>({
        endpoint: '/api/weapon-versions',
        resourceKey: 'weapon-versions',
        params: {
            fields: buildFields(WEAPON_VERSION_FULL_KEYS),
            filter: { weapon_version_id: { values: weaponVids } },
            limit: QUERY_LIMIT,
        },
        isEnabled: weaponVids.length > 0,
    });

    const slotsByShipInstanceId = new Map<number, ShipWeaponSlotFull[]>();
    for (const slot of slotsData) {
        const slots = slotsByShipInstanceId.get(slot.ship_instance_id) ?? [];
        slots.push(slot);
        slotsByShipInstanceId.set(slot.ship_instance_id, slots);
    }

    const weaponByVid = Object.fromEntries(
        weaponsData.map((weapon) => [weapon.weapon_version_id, weapon]),
    );

    const combinedItems = buildShipPairs.map(({ build, ship }) => {
        const slotData = slotsByShipInstanceId.get(ship.ship_instance_id) ?? [];
        const validSlotIds = new Set(
            slotData.map((slot) => slot.weapon_slot_id),
        );

        const installedWeapons: Record<number, WeaponVersionFull | null> = {};
        const entries = [...build.installed_weapons, ...ship.built_in_weapons];

        for (const [slotId, vid] of entries) {
            const numericSlotId = Number(slotId);
            if (validSlotIds.has(numericSlotId)) {
                installedWeapons[numericSlotId] = weaponByVid[vid] ?? null;
            }
        }

        return { build, ship, installedWeapons, slotData };
    });

    if (buildsData.length === 0) {
        return;
    }

    return (
        <div className={styles.builds}>
            <h2>Builds</h2>
            <ListBox className={styles.listbox} aria-label="build-list">
                {combinedItems.map(
                    ({ build, ship, installedWeapons, slotData }) => (
                        <ListBoxItem
                            key={build.build_id}
                            textValue={build.title}
                            className={styles.listboxItem}
                        >
                            {build.ship_image_file_path && (
                                <div className={styles.icon}>
                                    <ShipIcon
                                        src={build.ship_image_file_path}
                                        slotsProps={{
                                            shipCenter: {
                                                x: ship.x,
                                                y: ship.y,
                                            },
                                            installedWeapons,
                                            slotsData: slotData,
                                            isHoverable: false,
                                            isInteractable: false,
                                        }}
                                    />
                                </div>
                            )}
                            <h2 className={styles.title}>
                                <Link
                                    className={styles.link}
                                    to={`/builds/${build.build_id}`}
                                >
                                    {build.title}
                                </Link>
                            </h2>
                            <div className={styles.author}>
                                <Link
                                    className={styles.link}
                                    to={`/ships/${build.ship_id}/${build.ship_version_id}`}
                                >
                                    {build.ship_name}
                                </Link>
                                {` guide by ${build.username}`}
                            </div>
                        </ListBoxItem>
                    ),
                )}
            </ListBox>
        </div>
    );
}
