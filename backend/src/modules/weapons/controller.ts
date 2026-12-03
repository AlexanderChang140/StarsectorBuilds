import {
    WEAPON_VERSION_FULL_KEYS,
    WeaponVersionFullSchema,
} from '@starsector-builds/shared/weapons/schema';
import type { Request, Response } from 'express';

import { WEAPON_VERSION_FULL_FILTER_KEYS } from './constants.ts';
import {
    fetchResolvedWeaponVersionsFull,
    fetchWeaponVersion,
    fetchWeaponVersions,
} from './service.ts';
import { createFilterCondition, createFilterOption } from '../../db/helpers/filter.ts';
import { BadRequestError } from '../../server/error.ts';
import { asyncHandler } from '../../server/middleware/asyncHandler.ts';
import { parseFilter } from '../../server/parser/filterParser.ts';
import { parseQuery } from '../../server/parser/queryParser.ts';
import type { ReqQuery } from '../../types/generic.ts';
import { numberOrNull } from '../../utils/parse.ts';

export const getWeaponVersionsByWeaponId = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;
        const weaponId = numberOrNull(req.params.weaponId);

        if (weaponId == null) {
            throw new BadRequestError('Invalid weapon ID');
        }

        const { selection, options } = parseWeaponQuery(query);
        const { rows, total } = await fetchWeaponVersions(selection, {
            ...options,
            filter: {
                ...options.filter,
                weapon_id: createFilterCondition(weaponId),
            },
        });

        return res.json({ data: rows, meta: { total } });
    },
);

export const getLatestWeaponVersion = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;
        const weaponId = numberOrNull(req.params.weaponId);

        if (weaponId == null) {
            throw new BadRequestError('Invalid weapon ID');
        }

        const {
            selection,
            options: { filter },
        } = parseWeaponQuery(query);

        const result = await fetchWeaponVersions(selection, {
            filter: {
                ...filter,
                weapon_id: createFilterCondition(weaponId),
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

export const getWeaponVersions = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;

        const {selection, options} = parseWeaponQuery(query)
        const { rows, total } = await fetchWeaponVersions(selection, options);

        return res.json({ data: rows, meta: { total } });
    },
);

export const getWeaponVersion = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;
        const weaponVersionId = numberOrNull(req.params.weaponVersionId);

        if (weaponVersionId == null) {
            throw new BadRequestError('Invalid weapon version ID');
        }

        const { selection } = parseWeaponQuery(query);
        const result = await fetchWeaponVersion(
            selection,
            createFilterOption('weapon_version_id', weaponVersionId),
        );

        return res.json({ data: result });
    },
);

export const getResolvedWeaponVersions = asyncHandler(
    async (req: Request, res: Response) => {
        const query = req.query;

        const { selection } = parseWeaponQuery(query);
        const filter = parseFilter(
            query,
            ['weapon_id', 'mod_version_id'],
            WeaponVersionFullSchema,
        );

        const result = await fetchResolvedWeaponVersionsFull({
            selection,
            weaponIds: filter.weapon_id?.values ?? [],
            modVersionIds: filter.mod_version_id?.values ?? [],
        });

        return res.json({ data: result });
    },
);

function parseWeaponQuery(query: ReqQuery) {
    return parseQuery(
        query,
        WEAPON_VERSION_FULL_KEYS,
        WEAPON_VERSION_FULL_FILTER_KEYS,
        WeaponVersionFullSchema,
        WEAPON_VERSION_FULL_FILTER_KEYS,
    );
}
