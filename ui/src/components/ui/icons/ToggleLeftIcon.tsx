import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ToggleLeftIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
        />
    </OutlineIcon>
); }
