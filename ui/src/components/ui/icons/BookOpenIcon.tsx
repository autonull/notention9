import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function BookOpenIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11 17a2 2 0 01-2-2V9a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2z"
        />
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13 13H9M13 9H9"
        />
    </OutlineIcon>
); }
