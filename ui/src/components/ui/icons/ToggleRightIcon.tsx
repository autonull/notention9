import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ToggleRightIcon(props: IconProps) { return (
<SolidIcon {...props}>
        <path
            fillRule="evenodd"
            d="M3.75 3.75h16.5a3 3 0 013 3v12a3 3 0 01-3 3h-16.5a3 3 0 01-3-3v-12a3 3 0 013-3zM5.25 12a.75.75 0 01.75-.75h12a.75.75 0 010 1.5H6a.75.75 0 01-.75-.75z"
            clipRule="evenodd"
        />
    </SolidIcon>
); }
