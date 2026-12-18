import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ArrowLeftIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
        />
    </OutlineIcon>
); }
