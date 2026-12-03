import express from 'express';

import {
    getHullmodVersions,
    getResolvedHullmodVersions,
} from './controller.ts';

const router = express.Router();

router.get('/hullmod-versions', getHullmodVersions);

router.get('/hullmod-versions/resolve', getResolvedHullmodVersions);

export default router;
