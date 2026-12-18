import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function QrCodeIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 3h7v7H3V3zm0 10h7v7H3v-7zm10 0h7v7h-7v-7zm10-10h7v7h-7V3zM14 14h1v1h-1v-1zm2 0h1v1h-1v-1zm4 0h1v1h-1v-1zm2 0h1v1h-1v-1zm-6 2h1v1h-1v-1zm0 2h1v1h-1v-1zm-2 0h1v1h-1v-1zm-2 0h1v1h-1v-1z"
        />
    </OutlineIcon>
); }
