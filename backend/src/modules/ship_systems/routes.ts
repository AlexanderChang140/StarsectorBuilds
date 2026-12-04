import express from 'express';

import {
    getLatestShipSystemVersion,
    getShipSystemVersionsById,
} from './controller.ts';

const router = express.Router();

router.get('/ship-systems/:shipSystemId', getShipSystemVersionsById);

router.get('/ship-systems/:shipSystemId/latest', getLatestShipSystemVersion);

export default router;
