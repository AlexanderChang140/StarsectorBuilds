import {
    HULLMOD_VERSION_FULL_KEYS,
    HullmodVersionFullSchema,
} from '@starsector-builds/shared/hullmods/types';
import type { Request, Response } from 'express';

import {
    HULLMOD_VERSION_FILTER_KEYS,
    HULLMOD_VERSION_SORT_KEYS,
} from './constants.ts';
import {
    fetchHullmodVersions,
    fetchResolvedHullmodVersionsFull,
} from './service.ts';
import { asyncHandler } from '../../server/middleware/asyncHandler.ts';
import { parseFilter } from '../../server/parser/filterParser.ts';
import { parseQuery } from '../../server/parser/queryParser.ts';
import type { ReqQuery } from '../../types/generic.ts';

export const getHullmodVersions = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;

        const { selection, options } = parseHullmodQuery(query);
        const { rows, total } = await fetchHullmodVersions(selection, options);

        return res.json({
            data: rows,
            meta: { total },
        });
    },
);

export const getResolvedHullmodVersions = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;

        const { selection } = parseHullmodQuery(query);
        const filter = parseFilter(
            query,
            ['hullmod_id', 'mod_version_id'],
            HullmodVersionFullSchema,
        );

        const result = await fetchResolvedHullmodVersionsFull({
            selection,
            hullmodIds: filter.hullmod_id?.values ?? [],
            modVersionIds: filter.mod_version_id?.values ?? [],
        });

        return res.json({ data: result });
    },
);

function parseHullmodQuery(query: ReqQuery) {
    return parseQuery(
        query,
        HULLMOD_VERSION_FULL_KEYS,
        HULLMOD_VERSION_FILTER_KEYS,
        HullmodVersionFullSchema,
        HULLMOD_VERSION_SORT_KEYS,
    );
}
