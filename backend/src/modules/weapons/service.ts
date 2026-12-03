import type { Projection } from '@starsector-builds/shared/types';
import type { WeaponVersionFull } from '@starsector-builds/shared/weapons/schema';
import {
    WEAPON_VERSION_FULL_KEYS,
    WeaponVersionFullSchema,
} from '@starsector-builds/shared/weapons/schema';

import { ROW_LIMIT } from '../../config/database.ts';
import { pool } from '../../db/client.ts';
import { createLimitClause } from '../../db/fragments/limit.ts';
import { createSelectClause } from '../../db/fragments/select.ts';
import { makeInsertReturn } from '../../db/helpers/insert.ts';
import {
    makeSelectCodeIdRecord,
    makeSelectOne,
    select,
    selectWithCount,
    type PaginatedResult,
} from '../../db/helpers/select.ts';
import type { WeaponVersionsFullRow } from '../../db/tables.ts';
import type { Options, Selection } from '../../db/types.ts';
import { NotFoundError } from '../../server/error.ts';
import {
    sanitizeFilter,
    sanitizeOrder,
    sanitizeLimit,
    sanitizeOffset,
} from '../../server/sanitize.ts';
import { parseProjectionArray } from '../../utils/zod.ts';

export async function fetchWeaponVersions<
    TSelection extends Selection<WeaponVersionsFullRow>,
>(
    selection: TSelection,
    options: Options<WeaponVersionsFullRow>,
): Promise<PaginatedResult<Projection<WeaponVersionFull, TSelection>>> {
    const safeOptions: Options<WeaponVersionsFullRow> = {
        filter: sanitizeFilter(options.filter, WEAPON_VERSION_FULL_KEYS),
        order: sanitizeOrder(options.order),
        limit: sanitizeLimit(options.limit, ROW_LIMIT),
        offset: sanitizeOffset(options.offset),
        client: options.client,
    };

    const result = await selectWithCount(
        'weapon_versions_full',
        selection,
        safeOptions,
    );
    const parsed = parseProjectionArray(
        result.rows,
        selection,
        WeaponVersionFullSchema,
    );

    return { rows: parsed, total: result.total };
}

export async function fetchWeaponVersion<
    TSelection extends Selection<WeaponVersionsFullRow>,
>(selection: TSelection, options?: Options<WeaponVersionsFullRow>) {
    const safeOptions: Options<WeaponVersionsFullRow> = {
        filter: sanitizeFilter(options?.filter, WEAPON_VERSION_FULL_KEYS),
        order: sanitizeOrder(options?.order),
        limit: 1,
        client: options?.client,
    };

    const result = await select('weapon_versions_full', selection, safeOptions);
    const parsed = parseProjectionArray(
        result,
        selection,
        WeaponVersionFullSchema,
    );
    const data = parsed[0];

    if (data == null) {
        throw new NotFoundError('No weapon version found');
    }

    return data;
}

export async function fetchResolvedWeaponVersionsFull<
    TSelection extends Selection<WeaponVersionsFullRow>,
>({
    selection,
    weaponIds,
    modVersionIds = [],
    options,
}: {
    selection: TSelection;
    weaponIds: number[];
    modVersionIds?: number[];
    options?: Options<WeaponVersionsFullRow>;
}) {
    const uniqueWeaponIds = Array.from(new Set(weaponIds));
    const uniqueModVersionIds = Array.from(new Set(modVersionIds));

    if (uniqueWeaponIds.length === 0) {
        return [];
    }

    const selectClause = createSelectClause(selection);
    const limitClause = createLimitClause(ROW_LIMIT);
    const query = `
        WITH target_weapons AS (
            SELECT DISTINCT unnest($1::int[]) AS weapon_id
        ),
        preferred_mods AS (
            SELECT DISTINCT unnest($2::int[]) AS mod_version_id
        ),
        ranked_versions AS (
            SELECT
                wvf.*,
                ROW_NUMBER() OVER (
                    PARTITION BY wvf.weapon_id
                    ORDER BY
                        CASE WHEN pm.mod_version_id IS NOT NULL THEN 0 ELSE 1 END,
                        wvf.major DESC,
                        wvf.minor DESC,
                        wvf.patch DESC,
                        wvf.weapon_version_id DESC
                ) AS rn
            FROM weapon_versions_full wvf
            JOIN target_weapons tw ON tw.weapon_id = wvf.weapon_id
            LEFT JOIN preferred_mods pm ON pm.mod_version_id = wvf.mod_version_id
        )
        ${selectClause}
        FROM ranked_versions
        WHERE rn = 1
        ${limitClause};`;

    const executor = options?.client ?? pool;
    const result = await executor.query<
        Projection<WeaponVersionsFullRow, TSelection>
    >(query, [uniqueWeaponIds, uniqueModVersionIds]);

    const parsed = parseProjectionArray(
        result.rows,
        selection,
        WeaponVersionFullSchema,
    );

    return parsed;
}

export const selectWeaponId = makeSelectOne('weapons', ['id']);

export const selectWeaponTypes = makeSelectCodeIdRecord('weapon_types');

export const selectWeaponSizes = makeSelectCodeIdRecord('weapon_sizes');

export const selectDamageTypes = makeSelectCodeIdRecord('damage_types');

export const insertWeapon = makeInsertReturn('weapons', ['mod_id', 'code']);

export const insertWeaponInstance = makeInsertReturn('weapon_instances', [
    'data_hash',
]);

export const insertWeaponVersion = makeInsertReturn('weapon_versions', [
    'mod_version_id',
    'weapon_id',
]);

export const insertWeaponSpecs = makeInsertReturn('weapon_specs', [
    'weapon_instance_id',
]);

export const insertWeaponStats = makeInsertReturn('weapon_stats', [
    'weapon_instance_id',
]);

export const insertWeaponText = makeInsertReturn('weapon_texts', [
    'weapon_instance_id',
]);

export const insertWeaponDesc = makeInsertReturn('weapon_descs', [
    'weapon_instance_id',
]);

export const insertProjWeapon = makeInsertReturn('proj_weapons', [
    'weapon_instance_id',
]);

export const insertAmmoWeapon = makeInsertReturn('ammo_weapons', [
    'weapon_instance_id',
]);

export const insertBeamWeapon = makeInsertReturn('beam_weapons', [
    'weapon_instance_id',
]);

export const insertWeaponHint = makeInsertReturn('weapon_hints', ['code']);

export const insertWeaponHintJunction = makeInsertReturn(
    'weapon_hint_junction',
    ['weapon_instance_id', 'hint_id'],
);

export const insertWeaponTag = makeInsertReturn('weapon_tags', ['code']);

export const insertWeaponTagJunction = makeInsertReturn('weapon_tag_junction', [
    'weapon_instance_id',
    'tag_id',
]);

export const insertWeaponGroup = makeInsertReturn('weapon_groups', ['code']);

export const insertWeaponGroupJunction = makeInsertReturn(
    'weapon_group_junction',
    ['weapon_instance_id', 'group_id'],
);
