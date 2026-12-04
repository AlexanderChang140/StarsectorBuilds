import { z } from 'zod';
import { id, requiredString, stringOrNull } from '../zod.ts';

export const ShipSystemVersionFullSchema = z.object({
    ship_system_version_id: id,
    ship_system_code: requiredString,
    ship_system_image_file_path: stringOrNull,

    mod_version_id: id,
    major: z.number(),
    minor: z.number(),
    patch: z.string(),

    mod_id: id,
    mod_name: z.string(),

    ship_system_instance_id: id,
    ship_system_id: id,
    data_hash: requiredString,

    display_name: stringOrNull,
    text1: stringOrNull,
    text2: stringOrNull,
    text3: stringOrNull,
});

export type ShipSystemVersionFull = z.infer<typeof ShipSystemVersionFullSchema>;

export const SHIP_SYSTEM_VERSION_FULL_KEYS = Object.keys(
    ShipSystemVersionFullSchema.shape,
) as readonly (keyof ShipSystemVersionFull)[];
