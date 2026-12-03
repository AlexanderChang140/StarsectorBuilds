import type { ShipSize } from '@/types/ship';

const SENSOR_STRENGTHS: Record<ShipSize, number> = {
    frigate: 30,
    destroyer: 60,
    cruiser: 90,
    capital_ship: 150,
};

export function getSensorStrength(shipSize: string) {
    return SENSOR_STRENGTHS[shipSize.toLowerCase() as ShipSize] ?? 0;
}
