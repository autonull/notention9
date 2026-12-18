import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function VolumeIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 15.54a9 9 0 00-12.728 0M6.75 6.75a4.5 4.5 0 00-6.364 0M12.75 12.75a4.5 4.5 0 01-6.364 0" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.894 6.166a9 9 0 010 12.732m0 0l-2.829-2.829m0 0l2.829-2.829m-5.658 0l-2.829-2.829m0 0l2.829-2.829" />
    </OutlineIcon>
); }
