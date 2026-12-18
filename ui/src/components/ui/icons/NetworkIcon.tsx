import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function NetworkIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13 10V3L4 14h7v7l9-11h-7z"
        />
    </OutlineIcon>
); }
