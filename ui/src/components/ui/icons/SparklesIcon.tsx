import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function SparklesIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 3v4M3 5h4M6.343 6.343l2.829 2.829m11.313-2.829l-2.829 2.829M5 21v-4M3 19h4m11.313 2.829l-2.829-2.829M19 3l-2.829 2.829M12 2v2m0 16v2M4.5 12H2m18 0h-2.5m-5 0a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
        />
    </OutlineIcon>
); }
