import React from 'react';
import { type IconProps, OutlineIcon } from '../Icon';

export function PanelRightIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 5.25h15a.75.75 0 0 1 .75.75v12a.75.75 0 0 1-.75.75h-15a.75.75 0 0 1-.75-.75V6a.75.75 0 0 1 .75-.75zM15 5.25v13.5"
        />
        <path fill="currentColor" stroke="none" d="M16.1 6.35h2.65a.5.5 0 0 1 .5.5v10.3a.5.5 0 0 1-.5.5H16.1z"/>
    </OutlineIcon>
); }
