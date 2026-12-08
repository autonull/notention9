import React, { useEffect, useState } from 'react';
import { cn } from '../../utils/ui';
import { componentTokens, colors } from '../../styles/tokens';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
    src?: string | undefined;
    alt?: string | undefined;
    name?: string | undefined;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | undefined;
    shape?: 'circle' | 'square' | undefined;
    status?: 'online' | 'offline' | 'busy' | 'away' | undefined;
    statusPosition?: 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left' | undefined;
    /** Nostr public key for profile linking */
    pubkey?: string | undefined;
}

export function Avatar({
    src,
    alt,
    name,
    size = 'md',
    shape = 'circle',
    status,
    statusPosition = 'bottom-right',
    className = '',
    ...props
}: AvatarProps) {
    const tokens = componentTokens.avatar;
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [src]);

    const showImage = Boolean(src) && !imageFailed;

    const statusColors = {
        online: colors.status.online,
        offline: colors.status.offline,
        busy: colors.status.busy,
        away: colors.status.away,
    };

    const positionStyles = {
        'bottom-right': 'bottom-0 right-0',
        'top-right': 'top-0 right-0',
        'bottom-left': 'bottom-0 left-0',
        'top-left': 'top-0 left-0',
    };

    const initials = name
        ?.split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <div className={cn('relative inline-flex shrink-0', className)} {...props}>
            <div
                className={cn(
                    'overflow-hidden bg-neutral-800 flex items-center justify-center text-white font-medium',
                    'border-2 border-neutral-700',
                    tokens.sizes[size],
                    shape === 'circle' ? 'rounded-full' : 'rounded-xl'
                )}
                aria-label={name || alt}
            >
                {showImage ? (
                    <img
                        src={src}
                        alt={alt || name || ''}
                        className="w-full h-full object-cover"
                        onError={() => setImageFailed(true)}
                    />
                ) : initials ? (
                    <span>{initials}</span>
                ) : (
                    <svg className="w-1/2 h-1/2 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                )}
            </div>
            {status && (
                <span
                    className={cn(
                        'absolute rounded-full border-2 border-neutral-950',
                        tokens.statusSizes[size],
                        statusColors[status],
                        positionStyles[statusPosition]
                    )}
                    aria-label={`Status: ${status}`}
                />
            )}
        </div>
    );
}