import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function MoonIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
        />
    </OutlineIcon>
); }
