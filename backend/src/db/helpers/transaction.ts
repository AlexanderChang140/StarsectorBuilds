import { AsyncLocalStorage } from 'node:async_hooks';

import type { PoolClient } from 'pg';

import { pool } from '../client.ts';

export async function startTransaction<T>(
    f: (client: PoolClient) => T,
    msg: string = 'Failed to complete transaction',
) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        const result = await runWithTransactionClient(client, () => f(client));
        await client.query('COMMIT');
        return result;
    } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(msg, {
            cause: err,
        });
    } finally {
        client.release();
    }
}

const txStorage = new AsyncLocalStorage<PoolClient>();

export function runWithTransactionClient<T>(
    client: PoolClient,
    fn: () => T,
): T {
    return txStorage.run(client, fn);
}

export function getActiveTransactionClient(): PoolClient | undefined {
    return txStorage.getStore();
}
