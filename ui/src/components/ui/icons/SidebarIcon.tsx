import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function SidebarIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12"
        />
    </OutlineIcon>
); }
