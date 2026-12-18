import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function GridIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 3.75v4.5h4.5V3.75h-4.5zm7.5 0v4.5h4.5V3.75h-4.5zm7.5 0v4.5h4.5V3.75h-4.5zM3.75 15.75v4.5h4.5v-4.5h-4.5zm7.5 0v4.5h4.5v-4.5h-4.5zm7.5 0v4.5h4.5v-4.5h-4.5z"
        />
    </OutlineIcon>
); }
