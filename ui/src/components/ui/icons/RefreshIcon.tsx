import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function RefreshIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12.15c0-4.393 3.177-8.167 7.5-8.876a8.598 8.598 0 014.492 1.25" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 12.15c0 4.393-3.177 8.167-7.5 8.876a8.598 8.598 0 01-4.492-1.25" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75l2.25-2.25-2.25-2.25" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 17.25l-2.25 2.25 2.25 2.25" />
    </OutlineIcon>
); }
