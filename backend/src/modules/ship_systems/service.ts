import {
    SHIP_SYSTEM_VERSION_FULL_KEYS,
    ShipSystemVersionFullSchema,
    type ShipSystemVersionFull,
} from '@starsector-builds/shared/ship_systems/schema';
import type { Projection } from '@starsector-builds/shared/types';

import { ROW_LIMIT } from '../../config/database.ts';
import { makeInsertReturn } from '../../db/helpers/insert.ts';
import {
    makeSelectOne,
    select,
    selectWithCount,
    type PaginatedResult,
} from '../../db/helpers/select.ts';
import type { ShipSystemVersionsFullRow } from '../../db/tables.ts';
import type { Options, Selection } from '../../db/types.ts';
import { NotFoundError } from '../../server/error.ts';
import {
    sanitizeFilter,
    sanitizeLimit,
    sanitizeOffset,
    sanitizeOrder,
} from '../../server/sanitize.ts';
import { parseProjectionArray } from '../../utils/zod.ts';

export async function fetchShipSystemVersions<
    TSelection extends Selection<ShipSystemVersionsFullRow>,
>(
    selection: TSelection,
    options: Options<ShipSystemVersionsFullRow>,
): Promise<PaginatedResult<Projection<ShipSystemVersionFull, TSelection>>> {
    const safeOptions: Options<ShipSystemVersionsFullRow> = {
        filter: sanitizeFilter(options.filter, SHIP_SYSTEM_VERSION_FULL_KEYS),
        order: sanitizeOrder(options.order),
        limit: sanitizeLimit(options.limit, ROW_LIMIT),
        offset: sanitizeOffset(options.offset),
        client: options.client,
    };

    const result = await selectWithCount(
        'ship_system_versions_full',
        selection,
        safeOptions,
    );
    const parsed = parseProjectionArray(
        result.rows,
        selection,
        ShipSystemVersionFullSchema,
    );

    return { rows: parsed, total: result.total };
}

export async function fetchShipSystemVersion<
    TSelection extends Selection<ShipSystemVersionsFullRow>,
>(selection: TSelection, options?: Options<ShipSystemVersionsFullRow>) {
    const safeOptions: Options<ShipSystemVersionsFullRow> = {
        filter: sanitizeFilter(options?.filter, SHIP_SYSTEM_VERSION_FULL_KEYS),
        order: sanitizeOrder(options?.order),
        limit: 1,
        client: options?.client,
    };

    const result = await select(
        'ship_system_versions_full',
        selection,
        safeOptions,
    );
    const parsed = parseProjectionArray(
        result,
        selection,
        ShipSystemVersionFullSchema,
    );
    const data = parsed[0];

    if (data == null) {
        throw new NotFoundError('No ship system version found');
    }

    return data;
}

export const getShipSystemId = makeSelectOne('ship_systems', ['id']);

export const insertShipSystem = makeInsertReturn('ship_systems', [
    'mod_id',
    'code',
]);

export const insertShipSystemInstance = makeInsertReturn(
    'ship_system_instances',
    ['data_hash'],
);

export const insertShipSystemVersion = makeInsertReturn(
    'ship_system_versions',
    ['mod_version_id', 'ship_system_id'],
);

export const insertShipSystemData = makeInsertReturn('ship_system_data', [
    'ship_system_instance_id',
]);

export const insertShipSystemDesc = makeInsertReturn('ship_system_descs', [
    'ship_system_instance_id',
]);
