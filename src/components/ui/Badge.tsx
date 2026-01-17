'use client';

import { HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: 'cyan' | 'violet' | 'emerald' | 'rose' | 'amber' | 'community' | 'pro';
    size?: 'sm' | 'md';
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
    ({ className, variant = 'cyan', size = 'md', children, ...props }, ref) => {
        const variants = {
            cyan: 'badge-cyan',
            violet: 'badge-violet',
            emerald: 'badge-emerald',
            rose: 'bg-neon-rose/15 text-neon-rose border border-neon-rose/30',
            amber: 'bg-neon-amber/15 text-neon-amber border border-neon-amber/30',
            community: 'badge-community',
            pro: 'bg-gradient-to-r from-neon-amber/20 to-neon-rose/20 text-neon-amber border border-neon-amber/30',
        };

        const sizes = {
            sm: 'px-2 py-0.5 text-[10px]',
            md: 'px-3 py-1 text-xs',
        };

        return (
            <span
                ref={ref}
                className={clsx('badge font-medium', variants[variant], sizes[size], className)}
                {...props}
            >
                {children}
            </span>
        );
    }
);

Badge.displayName = 'Badge';

// Specialized tier badge
const TierBadge = ({ tier }: { tier: 'community' | 'pro' }) => {
    if (tier === 'pro') {
        return (
            <Badge variant="pro" size="sm">
                ✨ PRO
            </Badge>
        );
    }
    return (
        <Badge variant="community" size="sm">
            Community
        </Badge>
    );
};

export { Badge, TierBadge };
