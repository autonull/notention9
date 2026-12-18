import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function MaximizeIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 12h18M12 3v18"
        />
    </OutlineIcon>
); }
