import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ArrowRightIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
        />
    </OutlineIcon>
); }
