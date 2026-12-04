import {
    SHIP_SYSTEM_VERSION_FULL_KEYS,
    ShipSystemVersionFullSchema,
} from '@starsector-builds/shared/ship_systems/schema';
import type { Request, Response } from 'express';

import { fetchShipSystemVersion, fetchShipSystemVersions } from './service.ts';
import { createFilterCondition } from '../../db/helpers/filter.ts';
import { BadRequestError } from '../../server/error.ts';
import { asyncHandler } from '../../server/middleware/asyncHandler.ts';
import { parseQuery } from '../../server/parser/queryParser.ts';
import type { ReqQuery } from '../../types/generic.ts';
import { numberOrNull } from '../../utils/parse.ts';

export const getShipSystemVersionsById = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;
        const shipSystemId = numberOrNull(req.params.shipSystemId);

        if (shipSystemId == null) {
            throw new BadRequestError('Invalid ship system ID');
        }

        const { selection, options } = parseShipSystemVersionQuery(query);

        const { rows, total } = await fetchShipSystemVersions(selection, {
            ...options,
            filter: {
                ...options.filter,
                ship_system_id: createFilterCondition(shipSystemId),
            },
        });

        return res.json({ data: rows, meta: { total } });
    },
);

export const getLatestShipSystemVersion = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;
        const shipSystemId = numberOrNull(req.params.shipSystemId);

        if (shipSystemId == null) {
            throw new BadRequestError('Invalid ship system ID');
        }

        const {
            selection,
            options: { filter },
        } = parseShipSystemVersionQuery(query);

        const result = await fetchShipSystemVersion(selection, {
            filter: {
                ...filter,
                ship_system_id: createFilterCondition(shipSystemId),
            },
            order: [
                { field: 'major', order: 'ASC' },
                { field: 'minor', order: 'ASC' },
                { field: 'patch', order: 'ASC' },
            ],
        });

        return res.json({ data: result });
    },
);

function parseShipSystemVersionQuery(query: ReqQuery) {
    return parseQuery(
        query,
        SHIP_SYSTEM_VERSION_FULL_KEYS,
        SHIP_SYSTEM_VERSION_FULL_KEYS,
        ShipSystemVersionFullSchema,
        SHIP_SYSTEM_VERSION_FULL_KEYS,
    );
}
