import { types, Pool } from 'pg';

import { config } from '../config/env.ts';

types.setTypeParser(types.builtins.NUMERIC, (val: string) => parseFloat(val));
export const pool = new Pool({
    host: config.db.host,
    port: config.db.port,
    password: config.db.password,
    user: config.db.user,
    database: config.db.name,
});
