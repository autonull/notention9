import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function StopIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L15 12.75m-6 3.75l6-3.75m-6.75-6.75h.008v.008H9.75V12.75z" />
    </OutlineIcon>
); }
