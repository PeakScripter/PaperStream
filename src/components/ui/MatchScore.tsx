'use client';

import { motion } from 'framer-motion';
import { clsx } from 'clsx';

interface MatchScoreProps {
    score: number; // 0-100
    size?: 'sm' | 'md' | 'lg';
    showLabel?: boolean;
    className?: string;
}

export function MatchScore({ score, size = 'md', showLabel = true, className }: MatchScoreProps) {
    const sizes = {
        sm: { width: 40, strokeWidth: 3, fontSize: 'text-[10px]' },
        md: { width: 56, strokeWidth: 4, fontSize: 'text-xs' },
        lg: { width: 80, strokeWidth: 5, fontSize: 'text-sm' },
    };

    const { width, strokeWidth, fontSize } = sizes[size];
    const radius = (width - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    // Color based on score
    const getColor = () => {
        if (score >= 80) return { stroke: '#34d399', glow: 'rgba(52, 211, 153, 0.4)' }; // emerald
        if (score >= 60) return { stroke: '#22d3ee', glow: 'rgba(34, 211, 238, 0.4)' }; // cyan
        if (score >= 40) return { stroke: '#a78bfa', glow: 'rgba(167, 139, 250, 0.4)' }; // violet
        return { stroke: '#6b7280', glow: 'rgba(107, 114, 128, 0.3)' }; // gray
    };

    const color = getColor();

    return (
        <div className={clsx('relative inline-flex flex-col items-center', className)}>
            <svg width={width} height={width} className="transform -rotate-90">
                {/* Background circle */}
                <circle
                    cx={width / 2}
                    cy={width / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth={strokeWidth}
                />
                {/* Animated score circle */}
                <motion.circle
                    cx={width / 2}
                    cy={width / 2}
                    r={radius}
                    fill="none"
                    stroke={color.stroke}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    style={{
                        filter: `drop-shadow(0 0 6px ${color.glow})`,
                    }}
                />
            </svg>
            {/* Score text */}
            <div className="absolute inset-0 flex items-center justify-center">
                <span
                    className={clsx('font-bold font-mono', fontSize)}
                    style={{ color: color.stroke }}
                >
                    {score}%
                </span>
            </div>
            {showLabel && (
                <span className="text-[10px] text-foreground-subtle mt-1 font-medium">Match</span>
            )}
        </div>
    );
}
