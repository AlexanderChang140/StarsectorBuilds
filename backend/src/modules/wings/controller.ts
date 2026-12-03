import {
    WING_VERSION_FULL_KEYS,
    WingVersionFullSchema,
} from '@starsector-builds/shared/wings/schema';
import type { Request, Response } from 'express';

import {
    fetchResolvedWingVersionsFull,
    fetchWingVersionsFull,
} from './service.ts';
import { asyncHandler } from '../../server/middleware/asyncHandler.ts';
import { parseFields } from '../../server/parser/fieldParser.ts';
import { parseFilter } from '../../server/parser/filterParser.ts';
import { parseLimit } from '../../server/parser/limitParser.ts';
import { parseOffset } from '../../server/parser/offsetParser.ts';
import { parseSort } from '../../server/parser/sortParser.ts';
import { removeArrayKeys } from '../../utils/helpers.ts';

export const getWingVersions = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;

        const selection = parseFields(query, WING_VERSION_FULL_KEYS);
        const filter = parseFilter(
            query,
            removeArrayKeys(WING_VERSION_FULL_KEYS, ['tags']),
            WingVersionFullSchema,
        );
        const order = parseSort(query, WING_VERSION_FULL_KEYS);
        const limit = parseLimit(query);
        const offset = parseOffset(query);

        const options = { filter, order, limit, offset };
        const { rows, total } = await fetchWingVersionsFull(selection, options);
        res.json({ data: rows, meta: { total } });
    },
);

export const getResolvedWingVersions = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;

        const selection = parseFields(query, WING_VERSION_FULL_KEYS);
        const filter = parseFilter(
            query,
            ['fighter_ship_id', 'mod_version_id'],
            WingVersionFullSchema,
        );

        const result = await fetchResolvedWingVersionsFull({
            selection,
            wingIds: filter.fighter_ship_id?.values ?? [],
            modVersionIds: filter.mod_version_id?.values ?? [],
        });

        return res.json({ data: result });
    },
);
