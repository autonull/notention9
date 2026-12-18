import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function MinusIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 12h15"
        />
    </OutlineIcon>
); }
