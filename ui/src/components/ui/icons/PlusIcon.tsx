import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function PlusIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
        />
    </OutlineIcon>
); }
