import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function CCIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 9h6M7 15h4" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9v6M13 9v6" />
    </OutlineIcon>
); }
