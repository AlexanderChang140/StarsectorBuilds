import type { Request, Response, NextFunction } from 'express';

import { InvalidSelectionError } from '../../db/error.ts';
import { logger } from '../../utils/logger.ts';
import { Status } from '../constants/http.ts';
import { AppError } from '../error.ts';

export function errorHandler(
    err: Error,
    _req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction,
) {
    if (err instanceof AppError || err instanceof InvalidSelectionError) {
        const statusCode =
            err instanceof AppError ? err.statusCode : Status.BAD_REQUEST;

        logger.warn(err.message);

        return res.status(statusCode).json({
            error: {
                message: err.message,
                status: statusCode,
            },
        });
    }

    logger.error('Unhandled exception', { error: err });

    return res.status(Status.INTERNAL_SERVER_ERROR).json({
        error: {
            message: 'Internal server error',
            status: Status.INTERNAL_SERVER_ERROR,
        },
    });
}
