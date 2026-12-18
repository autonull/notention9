import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function HorizontalRuleIcon(props: IconProps) { return (
<SolidIcon {...props}>
        <path d="M3 11h18v2H3v-2z"/>
    </SolidIcon>
); }
