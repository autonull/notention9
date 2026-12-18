import React from 'react';
import { type IconProps, OutlineIcon, SolidIcon } from '../Icon';

export function EyeIcon(props: IconProps) { return (
<OutlineIcon {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12c0-1.595.386-3.105 1.043-4.441a3.062 3.062 0 012.977-1.043 48.602 48.602 0 017.96 0 3.063 3.063 0 012.978 1.043c.657 1.336 1.043 2.846 1.043 4.441 0 1.595-.386 3.105-1.043 4.441a3.063 3.063 0 01-2.978 1.043 48.603 48.603 0 01-7.96 0 3.062 3.062 0 01-2.977-1.043c-.657-1.336-1.043-2.846-1.043-4.441z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </OutlineIcon>
); }
