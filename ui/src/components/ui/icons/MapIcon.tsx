import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function MapIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 20l-5.447-2.724A1.99 1.99 0 013 15.382V5.618a1.99 1.99 0 011.553-1.94L9 1m0 19l6-3m-6 3V1m6 16l5.447 2.724A1.99 1.99 0 0021 17.618V7.382a1.99 1.99 0 00-1.553-1.94L15 3m0 14V3m0 0l-6 2m6-2l6-2"
        />
    </OutlineIcon>
); }
