import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function XMarkIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18L18 6M6 6l12 12"
        />
    </OutlineIcon>
); }
