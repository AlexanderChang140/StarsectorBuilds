import type { Projection } from '@starsector-builds/shared/types';
import {
    WING_VERSION_FULL_KEYS,
    WingVersionFullSchema,
} from '@starsector-builds/shared/wings/schema';

import { ROW_LIMIT } from '../../config/database.ts';
import { pool } from '../../db/client.ts';
import { createLimitClause } from '../../db/fragments/limit.ts';
import { createSelectClause } from '../../db/fragments/select.ts';
import { makeInsertReturn } from '../../db/helpers/insert.ts';
import {
    makeSelectCodeIdRecord,
    select,
    selectWithCount,
} from '../../db/helpers/select.ts';
import type { WingVersionsFullRow } from '../../db/tables.ts';
import type { Options, Selection } from '../../db/types.ts';
import { NotFoundError } from '../../server/error.ts';
import {
    sanitizeFilter,
    sanitizeOrder,
    sanitizeLimit,
    sanitizeOffset,
} from '../../server/sanitize.ts';
import { parseProjectionArray } from '../../utils/zod.ts';

export async function fetchWingVersionsFull(
    selection: Selection<WingVersionsFullRow>,
    options?: Options<WingVersionsFullRow>,
) {
    const safeOptions: Options<WingVersionsFullRow> = {
        filter: sanitizeFilter(options?.filter, WING_VERSION_FULL_KEYS),
        order: sanitizeOrder(options?.order),
        limit: sanitizeLimit(options?.limit, ROW_LIMIT),
        offset: sanitizeOffset(options?.offset),
        client: options?.client,
    };

    const result = await selectWithCount(
        'wing_versions_full',
        selection,
        safeOptions,
    );
    const rows = parseProjectionArray(
        result.rows,
        selection,
        WingVersionFullSchema,
    );

    return { rows, total: result.total };
}

export async function fetchWingVersionFull(
    selection: Selection<WingVersionsFullRow>,
    options?: Options<WingVersionsFullRow>,
) {
    const safeOptions: Options<WingVersionsFullRow> = {
        filter: sanitizeFilter(options?.filter, WING_VERSION_FULL_KEYS),
        limit: 1,
        client: options?.client,
    };

    const result = await select('wing_versions_full', selection, safeOptions);
    const parsed = parseProjectionArray(
        result,
        selection,
        WingVersionFullSchema,
    );
    const data = parsed[0];

    if (data == null) {
        throw new NotFoundError('No wing version found');
    }

    return data;
}

export async function fetchResolvedWingVersionsFull<
    TSelection extends Selection<WingVersionsFullRow>,
>({
    selection,
    wingIds,
    modVersionIds = [],
    options,
}: {
    selection: TSelection;
    wingIds: number[];
    modVersionIds?: number[];
    options?: Options<WingVersionsFullRow>;
}) {
    const uniqueWingIds = Array.from(new Set(wingIds));
    const uniqueModVersionIds = Array.from(new Set(modVersionIds));

    if (uniqueWingIds.length === 0) {
        return [];
    }

    const selectClause = createSelectClause(selection);
    const limitClause = createLimitClause(ROW_LIMIT);
    const query = `
        WITH target_wings AS (
            SELECT DISTINCT unnest($1::int[]) AS wing_id
        ),
        preferred_mods AS (
            SELECT DISTINCT unnest($2::int[]) AS mod_version_id
        ),
        ranked_versions AS (
            SELECT
                wvf.*,
                ROW_NUMBER() OVER (
                    PARTITION BY wvf.fighter_ship_id
                    ORDER BY
                        CASE WHEN pm.mod_version_id IS NOT NULL THEN 0 ELSE 1 END,
                        wvf.major DESC,
                        wvf.minor DESC,
                        wvf.patch DESC,
                        wvf.wing_version_id DESC
                ) AS rn
            FROM wing_versions_full wvf
            JOIN target_wings tw ON tw.wing_id = wvf.fighter_ship_id
            LEFT JOIN preferred_mods pm ON pm.mod_version_id = wvf.mod_version_id
        )
        SELECT ${selectClause}
        FROM ranked_versions
        WHERE rn = 1
        ${limitClause};`;

    const executor = options?.client ?? pool;
    const result = await executor.query<
        Projection<WingVersionsFullRow, TSelection>
    >(query, [uniqueWingIds, uniqueModVersionIds]);

    const parsed = parseProjectionArray(
        result.rows,
        selection,
        WingVersionFullSchema,
    );

    return parsed;
}

export const getWingFormations = makeSelectCodeIdRecord('wing_formations');

export const getWingRoles = makeSelectCodeIdRecord('wing_roles');

export const insertWingInstance = makeInsertReturn('wing_instances', [
    'data_hash',
]);

export const insertWingVersion = makeInsertReturn('wing_versions', [
    'mod_version_id',
    'ship_id',
]);

export const insertWingData = makeInsertReturn('wing_data', [
    'wing_instance_id',
]);

export const insertWingHullmod = makeInsertReturn('wing_hullmods', [
    'wing_instance_id',
    'hullmod_id',
]);

export const insertWingWeaponGroup = makeInsertReturn('wing_weapon_groups');

export const insertWingWeapon = makeInsertReturn('wing_weapons', [
    'wing_weapon_group_id',
    'weapon_slot_code',
]);

export const insertWingTag = makeInsertReturn('wing_tags', ['code']);

export const insertWingTagJunction = makeInsertReturn('wing_tag_junction', [
    'wing_instance_id',
    'tag_id',
]);
