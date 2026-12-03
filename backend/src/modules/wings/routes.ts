import express from 'express';

import { getWingVersions } from './controller.ts';
import { getResolvedWeaponVersions } from '../weapons/controller.ts';

const router = express.Router();

router.get('/wing-versions', getWingVersions);

router.get('/wing-versions/resolve', getResolvedWeaponVersions);

export default router;
