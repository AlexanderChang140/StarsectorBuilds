import { useState } from 'react';

import { clamp } from '@/utils/math';

import { getMaxFluxItems } from '../../ships/utils/flux';

export type BuildStats = {
    vents: number;
    capacitors: number;
};

export type BuildState = {
    ship_version_id: number;
    stats: BuildStats;
    modVersions: Set<number>;
    weapons: Record<number, number>;
    wings: Record<number, number>;
    hullmods: Record<number, boolean>;
    title: string;
    description: string;
};

export type BuildDraft = BuildState & {
    title: string;
    description: string;
};

interface UseBuildStateProps {
    modVid: number;
    shipVid: number;
    shipSize: string;
}

export function useBuildState({
    modVid,
    shipVid,
    shipSize = '',
}: UseBuildStateProps) {
    const [modVersions, setModVersions] = useState<Set<number>>(
        () => new Set([modVid]),
    );
    const [stats, setStats] = useState<BuildStats>({
        vents: 0,
        capacitors: 0,
    });
    const [weapons, setWeapons] = useState<Record<number, number>>({});
    const [wings, setWings] = useState<Record<number, number>>({});
    const [hullmods, setHullmods] = useState<Record<number, boolean>>({});
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const maxFluxItems = getMaxFluxItems(shipSize);

    const addModVersion = (id: number) => {
        setModVersions((prev) => {
            if (prev.has(id)) return prev;
            const next = new Set(prev);
            next.add(id);
            return next;
        });
    };

    const removeModVersion = (id: number) => {
        setModVersions((prev) => {
            if (!prev.has(id)) return prev;
            const next = new Set(prev);
            next.delete(id);
            return next;
        });
    };

    const setVents = (f: (prevVents: number) => number) => {
        setStats((prev) => ({
            ...prev,
            vents: clamp(f(prev.vents), 0, maxFluxItems),
        }));
    };

    const setCapacitors = (f: (prevCapacitors: number) => number) => {
        setStats((prev) => ({
            ...prev,
            capacitors: clamp(f(prev.capacitors), 0, maxFluxItems),
        }));
    };

    const addWeapon = (slotId: number, weaponVid: number) => {
        setWeapons((prev) => ({ ...prev, [slotId]: weaponVid }));
    };

    const removeWeapon = (slotId: number) => {
        setWeapons((prev) => {
            if (!(slotId in prev)) return prev;
            const next = { ...prev };
            delete next[slotId];
            return next;
        });
    };

    const addWing = (slotId: number, wingVid: number) => {
        setWings((prev) => ({ ...prev, [slotId]: wingVid }));
    };

    const removeWing = (shipWeaponSlotId: number) => {
        setWings((prev) => {
            if (!(shipWeaponSlotId in prev)) return prev;
            const next = { ...prev };
            delete next[shipWeaponSlotId];
            return next;
        });
    };

    const addHullmod = (hullmodVid: number) => {
        setHullmods((prev) => ({ ...prev, [hullmodVid]: false }));
    };

    const removeHullmod = (hullmodVid: number) => {
        setHullmods((prev) => {
            if (!(hullmodVid in prev)) return prev;
            const next = { ...prev };
            delete next[hullmodVid];
            return next;
        });
    };

    const toggleBuiltInHullmod = (hullmodVid: number) => {
        setHullmods((prev) => {
            if (!(hullmodVid in prev)) return prev;
            return {
                ...prev,
                [hullmodVid]: !prev[hullmodVid],
            };
        });
    };

    const build: BuildState = {
        ship_version_id: shipVid,
        stats,
        modVersions,
        weapons,
        wings,
        hullmods,
        title,
        description,
    };

    return {
        build,
        modVersions,
        addModVersion,
        removeModVersion,
        stats,
        setVents,
        setCapacitors,
        weapons,
        addWeapon,
        removeWeapon,
        wings,
        addWing,
        removeWing,
        hullmods,
        addHullmod,
        removeHullmod,
        toggleBuiltInHullmod,
        title,
        setTitle,
        description,
        setDescription,
    };
}
