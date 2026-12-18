import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function WorldIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21a9 9 0 01-.364-17.978A9 9 0 0112 21zm0-15.75a6.75 6.75 0 100 13.5 6.75 6.75 0 000-13.5z"
        />
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 12h19.5M12 2.25c-2.98 0-5.68 1.7-6.94 4.06M18.94 16.06A7.01 7.01 0 0012 2.25"
        />
    </OutlineIcon>
); }
