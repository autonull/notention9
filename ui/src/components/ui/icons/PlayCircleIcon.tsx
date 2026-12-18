import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function PlayCircleIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m0-18a9 9 0 100 18 9 9 0 000-18z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l6-4v8l-6-4z" />
    </OutlineIcon>
); }
