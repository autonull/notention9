import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ChevronLeftIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17.25 4.5l-7.5 7.5 7.5 7.5"
        />
    </OutlineIcon>
); }
