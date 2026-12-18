import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function CubeTransparentIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9.75l-9-5.25M12 7.5l9 5.25"
        />
    </OutlineIcon>
); }
