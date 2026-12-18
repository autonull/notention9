import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function GitBranchIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m-16.5 11.25a2.25 2.25 0 01-2.25 2.25H1.5a.75.75 0 01-.75-.75v-7.5A.75.75 0 011.5 3h1.5m16.5 14.25H18a2.25 2.25 0 002.25 2.25h1.5a.75.75 0 00.75-.75V6.75a.75.75 0 00-.75-.75h-1.5M6 16.5a6 6 0 00-1.443 2.904m-5.307 1.873A37.309 37.309 0 0012 9"
        />
    </OutlineIcon>
); }
