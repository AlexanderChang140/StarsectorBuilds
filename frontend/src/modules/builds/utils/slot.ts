export function isBuiltin(weaponType: string) {
    return weaponType.toLowerCase() === 'built_in';
}

export function isLaunchBay(weaponType: string) {
    return weaponType.toLowerCase() === 'launch_bay';
}

export function isSystem(weaponType: string) {
    return weaponType.toLowerCase() === 'system';
}

export function isVisibleSlotType(weaponType: string) {
    return (
        !isBuiltin(weaponType) &&
        !isLaunchBay(weaponType) &&
        !isSystem(weaponType)
    );
}
