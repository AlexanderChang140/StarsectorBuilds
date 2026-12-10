import type { ShipVersionFull } from '@starsector-builds/shared/ships/schema';
import { clsx } from 'clsx';
import { Fragment } from 'react/jsx-runtime';
import { Link, useParams } from 'react-router';

import {
    RowSpace,
    SectionHeader,
    StatList,
    StatRow,
} from '@/components/Info/Info';
import { InlineField } from '@/components/InlineField/InlineField';
import { isVisibleSlotType } from '@/modules/builds/utils/slot';
import { imageUrl } from '@/utils/assets';
import { joinNodes } from '@/utils/joinNodes';
import { parseIntOrNull } from '@/utils/parse.ts';
import { capitalize } from '@/utils/string';

import styles from './ShipCodex.module.css';
import { useShipData } from '../hooks/useShipData';
import { getSensorStrength } from '../utils/sensor';
import { Builds } from '@/modules/builds/components/Builds';

export function ShipCodex() {
    const { shipId: rawShipId, versionId: rawShipVid } = useParams();
    const shipId = parseIntOrNull(rawShipId);
    const shipVid = parseIntOrNull(rawShipVid);

    const { ship, system, slots, weapons, wings, hullmods } = useShipData({
        shipVid,
        shipId,
    });

    if (ship.isError) return <div>Error: {ship.error?.message}</div>;
    if (ship.isPending) return <div>Loading...</div>;
    if (!ship.data) return <div>No data found</div>;

    const mountNodes = countByWeaponSizeAndType(slots.data ?? [])
        .filter(({ weapon_type }) => isVisibleSlotType(weapon_type))
        .map(({ weapon_size, weapon_type, count }) => (
            <Fragment key={`${weapon_size}:${weapon_type}`}>
                <span className={styles.text2}>{count}x </span>
                <span>{capitalize(weapon_size)} </span>
                <span>{capitalize(weapon_type)}</span>
            </Fragment>
        ));
    const mountsDisplay = joinNodes(mountNodes, ', ');

    const hullmodNodes =
        hullmods.data?.map(
            ({ hullmod_id, hullmod_version_id, display_name }) => (
                <Link
                    key={hullmod_version_id}
                    to={`/hullmods/${hullmod_id}/${hullmod_version_id}`}
                >
                    {display_name}
                </Link>
            ),
        ) ?? [];
    const hullmodsDisplay = joinNodes(hullmodNodes, ', ');

    const weaponNodes = Object.entries(
        countWeaponsById(ship.data.built_in_weapons, weapons.data ?? []),
    ).map(([id, { display_name, count }]) => (
        <Fragment key={id}>
            <span className={styles.text2}>{count}x </span>
            <Link to={`/weapons/${id}`}>{capitalize(display_name)}</Link>
        </Fragment>
    ));
    const weaponsDisplay = joinNodes(weaponNodes, ', ');

    return (
        <div className={styles.pageCodex}>
            <div className={styles.codex}>
                <div className={styles.title}>
                    <h2 className={styles.displayName}>
                        {ship.data.display_name}
                    </h2>

                    <Link to={`/builds/new/${shipId}/${shipVid}`}>
                        Create Build
                    </Link>
                </div>
                <hr />
                <div className={styles.display}>
                    <div className={styles.stats}>
                        <LogisticStats ship={ship.data} />
                        <CombatStats ship={ship.data} />
                    </div>
                    <div className={styles.components}>
                        <StatList className={styles.componentList}>
                            <StatRow
                                classNames={{ value: styles.componentValue }}
                                label="System:"
                                value={
                                    <>
                                        <div>
                                            {system.data?.display_name ?? '-'}
                                        </div>
                                        <div className={styles.text}>
                                            {system.data?.text3 ??
                                                'No description found'}
                                        </div>
                                    </>
                                }
                            />
                            <StatRow
                                classNames={{
                                    value: clsx(
                                        styles.componentValue,
                                        styles.text,
                                    ),
                                }}
                                label="Mounts:"
                                value={mountsDisplay}
                                enabled={mountsDisplay.length > 0}
                            />
                            <StatRow
                                classNames={{
                                    value: clsx(
                                        styles.componentValue,
                                        styles.text,
                                    ),
                                }}
                                label={'Armaments:'}
                                value={weaponsDisplay}
                                enabled={weaponsDisplay.length > 0}
                            />
                            <StatRow
                                classNames={{
                                    value: clsx(
                                        styles.componentValue,
                                        styles.text,
                                    ),
                                }}
                                label="Hull mods:"
                                value={hullmodsDisplay}
                                enabled={hullmodsDisplay.length > 0}
                            />
                        </StatList>
                    </div>
                    <div className={styles.desc}>
                        <InlineField
                            classNames={{
                                value: clsx(styles.designValue, styles.text1),
                            }}
                            label="Design type"
                            value={ship.data.manufacturer}
                        />
                        <InlineField
                            classNames={{
                                value: clsx(styles.modValue, styles.text1),
                            }}
                            label="Mod"
                            value={ship.data.mod_name}
                        />
                        {ship.data.text1 && <p>{ship.data.text1}</p>}
                        {ship.data.text2 && <p>{ship.data.text2}</p>}
                    </div>
                    <div className={styles.sidebar}>
                        <div className={styles.imageWrapper}>
                            <img
                                className={styles.img}
                                src={imageUrl(ship.data.ship_image_file_path)}
                            />
                        </div>
                        <SectionHeader title="Related entries" />
                    </div>
                </div>
            </div>
            <Builds />
        </div>
    );
}

function LogisticStats({ ship }: { ship: ShipVersionFull }) {
    const sensor = getSensorStrength(ship.ship_size);

    return (
        <div className={styles.logistic}>
            <SectionHeader title="Logistical data" />
            <div className={styles.logisticWrapper}>
                <StatList>
                    <StatRow
                        label="CR per deployment"
                        value={ship.cr_deployment_cost}
                    />
                    <StatRow
                        label="Recovery (/ day)"
                        value={ship.cr_recovery}
                    />
                    <StatRow label="Recovery (supplies)" value={'TODO'} />
                    <StatRow label="Deployment points" value={'TODO'} />
                    <StatRow
                        label="Peak performance"
                        value={ship.peak_cr_sec}
                    />
                    <RowSpace length={2} />
                    <StatRow label="Hullsize" value={ship.ship_size} />
                    <StatRow label="Ordnance points" value={ship.op} />
                </StatList>
                <StatList>
                    <StatRow label="Maintenance (sup/mo)" value={'TODO'} />
                    <StatRow label="Cargo capacity" value={ship.max_cargo} />
                    <StatRow label="Maximum crew" value={ship.max_crew} />
                    <StatRow label="Skeleton crew" value={ship.min_crew} />
                    <StatRow label="Fuel capacity" value={ship.max_fuel} />
                    <StatRow label="Maximum burn" value={'TODO'} />
                    <StatRow
                        label="Fuel / ly, jump cost"
                        value={ship.fuel_per_ly}
                    />
                    <StatRow label="Sensor profile" value={sensor} />
                    <StatRow label="Sensor strength" value={sensor} />
                </StatList>
            </div>
        </div>
    );
}

function CombatStats({ ship }: { ship: ShipVersionFull }) {
    const shieldType = ship.shield_type.toLowerCase();

    return (
        <div className={styles.combat}>
            <SectionHeader title="Combat performance" />
            <StatList>
                <StatRow label="Hull integrity" value={ship.hitpoints} />
                <StatRow label="Armor rating" value={ship.armor_rating} />
                <StatRow label="Defense" value={ship.shield_type} />
                {(shieldType === 'omni' || shieldType === 'front') && (
                    <>
                        <StatRow label="Shield arc" value={ship.shield_arc} />
                        <StatRow
                            label="Shield upkeep/sec"
                            value={ship.shield_upkeep}
                        />
                        <StatRow
                            label="Shield flux/damage"
                            value={ship.shield_efficiency}
                        />
                    </>
                )}
                {shieldType === 'phase' && (
                    <>
                        <StatRow
                            label="Cloak activation cost"
                            value={ship.phase_cost}
                        />
                        <StatRow
                            label="Cloak upkeep/sec"
                            value={ship.phase_upkeep}
                        />
                        <RowSpace />
                    </>
                )}
                {shieldType === 'none' && <RowSpace length={3} />}
                <StatRow label="Flux capacity" value={ship.max_flux} />
                <StatRow
                    label="Flux dissipation"
                    value={ship.flux_dissipation}
                />
                <StatRow label="Top speed" value={ship.max_speed} />
            </StatList>
        </div>
    );
}

type WeaponSlotGroupCount = {
    weapon_size: string;
    weapon_type: string;
    count: number;
};

function countByWeaponSizeAndType(
    slots: readonly { weapon_size: string; weapon_type: string }[],
): WeaponSlotGroupCount[] {
    const counts = new Map<string, WeaponSlotGroupCount>();

    for (const { weapon_size, weapon_type } of slots) {
        const key = JSON.stringify([weapon_size, weapon_type]);
        const existing = counts.get(key);

        if (existing) {
            existing.count += 1;
        } else {
            counts.set(key, { weapon_size, weapon_type, count: 1 });
        }
    }

    return Array.from(counts.values());
}

type WeaponCountEntry = {
    display_name: string;
    count: number;
};

function countWeaponsById(
    builtInWeapons: readonly number[][],
    weaponData: readonly { weapon_id: number; display_name: string | null }[],
): Record<number, WeaponCountEntry> {
    const weaponNames = new Map<string | number, string>();
    for (const { weapon_id, display_name } of weaponData) {
        if (display_name == null) continue;
        weaponNames.set(weapon_id, display_name);
    }

    const result: Record<string, WeaponCountEntry> = {};

    for (const [, weaponId] of builtInWeapons) {
        const existing = result[weaponId];

        if (existing) {
            existing.count += 1;
        } else {
            const display_name = weaponNames.get(weaponId);
            if (display_name == null) continue;
            result[weaponId] = { display_name, count: 1 };
        }
    }

    return result;
}
