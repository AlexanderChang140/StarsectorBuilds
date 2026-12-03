import { useRef } from 'react';

import WeaponSlots, {
    type ShipBuilderSlotsProps,
} from '@/modules/builds/components/canvas/WeaponSlots';
import { imageUrl } from '@/utils/assets';

import styles from './ShipIcon.module.css';
import { useImageSize } from '../../hooks/useImageSize';

interface ShipIconProps {
    src: string;
    slotsProps: ShipBuilderSlotsProps;
}

export function ShipIcon({ src, slotsProps }: ShipIconProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    const { imgRef, imgSize } = useImageSize();

    return (
        <div
            className={styles.wrapper}
            ref={containerRef}
        >
            <img
                className={styles.img}
                ref={imgRef}
                src={imageUrl(src)}
                alt="Ship"
                draggable="false"
            />
            <WeaponSlots
                imgSize={imgSize}
                containerRef={containerRef}
                props={slotsProps}
            />
        </div>
    );
}
