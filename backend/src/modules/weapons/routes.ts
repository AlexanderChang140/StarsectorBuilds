import express from 'express';

import {
    getWeaponVersions,
    getLatestWeaponVersion,
    getResolvedWeaponVersions,
    getWeaponVersion,
    getWeaponVersionsByWeaponId,
} from './controller.ts';

const router = express.Router();

router.get('/weapons/:weaponId/versions', getWeaponVersionsByWeaponId);

router.get('/weapons/:weaponId/versions/latest', getLatestWeaponVersion);

router.get('/weapon-versions', getWeaponVersions);

router.get('/weapon-versions/resolve', getResolvedWeaponVersions);

router.get('/weapon-versions/:weaponVersionId', getWeaponVersion);

export default router;
