import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ChevronUpIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 15.75l7.5-7.5 7.5 7.5"
        />
    </OutlineIcon>
); }
