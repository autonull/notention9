import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function EnterIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18m-12 0l-3 3m3-3l3 3" />
    </OutlineIcon>
); }
