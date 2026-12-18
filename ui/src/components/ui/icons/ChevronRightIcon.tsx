import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ChevronRightIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 4.5l7.5 7.5-7.5 7.5"
        />
    </OutlineIcon>
); }
