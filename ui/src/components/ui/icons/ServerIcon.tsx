import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ServerIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v9a2.25 2.25 0 01-2.25 2.25h-13.5A2.25 2.25 0 013 16.5zM9.75 16.5V7.5m6 9V7.5m3-6v6m-3-6h.008v.008H12V7.5z"
        />
    </OutlineIcon>
); }
