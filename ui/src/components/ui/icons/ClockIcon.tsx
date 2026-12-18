import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ClockIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
        />
    </OutlineIcon>
); }
