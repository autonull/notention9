import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ChevronDownIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 8.25l-7.5 7.5-7.5-7.5"
        />
    </OutlineIcon>
); }
