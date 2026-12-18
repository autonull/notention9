import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function SearchIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
    </OutlineIcon>
); }
