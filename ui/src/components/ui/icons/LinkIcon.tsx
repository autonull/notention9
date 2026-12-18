import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function LinkIcon(props: IconProps) { return (
<SolidIcon {...props}>
        <path
            d="M17 7h-4v2h4a2 2 0 012 2v2a2 2 0 01-2 2h-4v2h4a4 4 0 004-4v-2a4 4 0 00-4-4zM7 17h4v-2H7a2 2 0 01-2-2v-2a2 2 0 012-2h4V7H7a4 4 0 00-4 4v2a4 4 0 004 4zm-2-7h12v2H5v-2z"/>
    </SolidIcon>
); }
