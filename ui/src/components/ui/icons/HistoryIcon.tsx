import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function HistoryIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
    </OutlineIcon>
); }
