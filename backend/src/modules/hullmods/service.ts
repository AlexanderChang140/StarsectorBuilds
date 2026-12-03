import {
    HULLMOD_VERSION_FULL_KEYS,
    HullmodVersionFullSchema,
    type HullmodVersionFull,
} from '@starsector-builds/shared/hullmods/types';
import type { Projection } from '@starsector-builds/shared/types';

import { ROW_LIMIT } from '../../config/database.ts';
import { pool } from '../../db/client.ts';
import { createLimitClause } from '../../db/fragments/limit.ts';
import { createSelectClause } from '../../db/fragments/select.ts';
import { makeInsertReturn } from '../../db/helpers/insert.ts';
import {
    makeSelectOne,
    selectWithCount,
    type PaginatedResult,
} from '../../db/helpers/select.ts';
import type { HullmodVersionsFullRow } from '../../db/tables.ts';
import type { Options, Selection } from '../../db/types.ts';
import {
    sanitizeFilter,
    sanitizeLimit,
    sanitizeOffset,
    sanitizeOrder,
} from '../../server/sanitize.ts';
import { parseProjectionArray } from '../../utils/zod.ts';

export async function fetchHullmodVersions<
    TSelection extends readonly (keyof HullmodVersionsFullRow)[],
>(
    selection: TSelection,
    options: Options<HullmodVersionsFullRow>,
): Promise<PaginatedResult<Projection<HullmodVersionFull, TSelection>>> {
    const safeOptions = {
        filter: {
            ...sanitizeFilter(options.filter, HULLMOD_VERSION_FULL_KEYS),
            hide_everywhere: { values: [false] },
        },
        order: sanitizeOrder(options.order),
        limit: sanitizeLimit(options.limit, ROW_LIMIT),
        offset: sanitizeOffset(options.offset),
        client: options.client,
    };

    const result = await selectWithCount(
        'hullmod_versions_full',
        selection,
        safeOptions,
    );

    const data = parseProjectionArray(
        result.rows,
        selection,
        HullmodVersionFullSchema,
    );
    return {
        rows: data,
        total: result.total,
    };
}

export async function fetchResolvedHullmodVersionsFull<
    TSelection extends Selection<HullmodVersionsFullRow>,
>({
    selection,
    hullmodIds,
    modVersionIds = [],
    options,
}: {
    selection: TSelection;
    hullmodIds: number[];
    modVersionIds?: number[];
    options?: Options<HullmodVersionsFullRow>;
}) {
    const uniqueHullmodIds = Array.from(new Set(hullmodIds));
    const uniqueModVersionIds = Array.from(new Set(modVersionIds));

    if (uniqueHullmodIds.length === 0) {
        return [];
    }

    const selectClause = createSelectClause(selection);
    const limitClause = createLimitClause(ROW_LIMIT);
    const query = `
        WITH target_hullmods AS (
            SELECT DISTINCT unnest($1::int[]) AS hullmod_id
        ),
        preferred_mods AS (
            SELECT DISTINCT unnest($2::int[]) AS mod_version_id
        ),
        ranked_versions AS (
            SELECT
                hvf.*,
                ROW_NUMBER() OVER (
                    PARTITION BY hvf.hullmod_id
                    ORDER BY
                        CASE WHEN pm.mod_version_id IS NOT NULL THEN 0 ELSE 1 END,
                        hvf.major DESC,
                        hvf.minor DESC,
                        hvf.patch DESC,
                        hvf.hullmod_version_id DESC
                ) AS rn
            FROM hullmod_versions_full hvf
            JOIN target_hullmods th ON th.hullmod_id = hvf.hullmod_id
            LEFT JOIN preferred_mods pm ON pm.mod_version_id = hvf.mod_version_id
        )
        ${selectClause}
        FROM ranked_versions
        WHERE rn = 1
        ${limitClause};`;

    const executor = options?.client ?? pool;
    const result = await executor.query<
        Projection<HullmodVersionsFullRow, TSelection>
    >(query, [uniqueHullmodIds, uniqueModVersionIds]);

    const parsed = parseProjectionArray(
        result.rows,
        selection,
        HullmodVersionFullSchema,
    );

    return parsed;
}

export const getHullmodId = makeSelectOne('hullmods', ['id']);

export const insertHullmod = makeInsertReturn('hullmods', ['mod_id', 'code']);

export const insertHullmodInstance = makeInsertReturn('hullmod_instances', [
    'data_hash',
]);

export const insertHullmodVersion = makeInsertReturn('hullmod_versions', [
    'mod_version_id',
    'hullmod_id',
]);

export const insertHullmodData = makeInsertReturn('hullmod_data', [
    'hullmod_instance_id',
]);

export const insertHullmodTag = makeInsertReturn('hullmod_tags', ['code']);

export const insertHullmodTagJunction = makeInsertReturn(
    'hullmod_tag_junction',
    ['hullmod_instance_id', 'tag_id'],
);

export const insertHullmodUiTag = makeInsertReturn('hullmod_ui_tags', ['code']);

export const insertHullmodUiTagJunction = makeInsertReturn(
    'hullmod_ui_tag_junction',
    ['hullmod_instance_id', 'tag_id'],
);
