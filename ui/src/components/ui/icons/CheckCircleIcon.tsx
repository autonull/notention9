import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function CheckCircleIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
    </OutlineIcon>
); }
