import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ArrowDownIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3"
        />
    </OutlineIcon>
); }
