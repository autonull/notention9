import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function MicrophoneIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 19.5a2.5 2.5 0 01-2.5-2.5V11a2.5 2.5 0 015 0v6A2.5 2.5 0 0112 19.5zM19 12c0 3.866-3.134 7-7 7s-7-3.134-7-7M12 5v-.5a2.5 2.5 0 015 0V5"
        />
    </OutlineIcon>
); }
