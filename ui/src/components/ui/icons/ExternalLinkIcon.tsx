import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function ExternalLinkIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 3h5.25a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75a2.25 2.25 0 012.25-2.25" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </OutlineIcon>
); }
