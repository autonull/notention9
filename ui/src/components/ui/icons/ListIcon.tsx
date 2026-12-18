import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ListIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6h16M4 12h16M4 18h16M3 6v12a1 1 0 001 1h16a1 1 0 001-1V6a1 1 0 00-1-1H4a1 1 0 00-1 1z"
        />
    </OutlineIcon>
); }
