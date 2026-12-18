import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function MinimizeIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 12H3"
        />
    </OutlineIcon>
); }
