import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ResponseIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 12.75L12 4.5l8.25 8.25m-8.25 0h16.5"
        />
    </OutlineIcon>
); }
