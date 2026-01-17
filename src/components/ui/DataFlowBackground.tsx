'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';

interface Particle {
    id: number;
    x: number;
    y: number;
    size: number;
    color: string;
    duration: number;
    delay: number;
}

export function DataFlowBackground() {
    const [particles, setParticles] = useState<Particle[]>([]);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    const colors = ['#22d3ee', '#a78bfa', '#34d399'];

    const generateParticles = useCallback((width: number, height: number) => {
        const newParticles: Particle[] = [];
        const particleCount = Math.floor((width * height) / 50000); // Responsive particle count

        for (let i = 0; i < particleCount; i++) {
            newParticles.push({
                id: i,
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 3 + 1,
                color: colors[Math.floor(Math.random() * colors.length)],
                duration: Math.random() * 10 + 10,
                delay: Math.random() * 5,
            });
        }
        return newParticles;
    }, []);

    useEffect(() => {
        const updateDimensions = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            setDimensions({ width, height });
            setParticles(generateParticles(width, height));
        };

        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => window.removeEventListener('resize', updateDimensions);
    }, [generateParticles]);

    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
            {/* Grid pattern */}
            <div className="absolute inset-0 bg-grid-pattern opacity-30" />

            {/* Radial glow at top */}
            <div className="absolute inset-0 bg-radial-glow" />

            {/* Flowing lines */}
            <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="transparent" />
                        <stop offset="30%" stopColor="#22d3ee" stopOpacity="0.6" />
                        <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.8" />
                        <stop offset="70%" stopColor="#34d399" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="transparent" />
                    </linearGradient>
                </defs>

                {/* Horizontal flowing lines */}
                {[0.2, 0.4, 0.6, 0.8].map((yPos, i) => (
                    <motion.line
                        key={`h-${i}`}
                        x1="-100%"
                        y1={`${yPos * 100}%`}
                        x2="200%"
                        y2={`${yPos * 100}%`}
                        stroke="url(#flowGradient)"
                        strokeWidth="1"
                        opacity="0.3"
                        initial={{ x1: '-100%', x2: '0%' }}
                        animate={{ x1: '0%', x2: '200%' }}
                        transition={{
                            duration: 8 + i * 2,
                            repeat: Infinity,
                            ease: 'linear',
                            delay: i * 1.5,
                        }}
                    />
                ))}
            </svg>

            {/* Floating particles */}
            {particles.map((particle) => (
                <motion.div
                    key={particle.id}
                    className="absolute rounded-full"
                    style={{
                        left: particle.x,
                        top: particle.y,
                        width: particle.size,
                        height: particle.size,
                        backgroundColor: particle.color,
                        boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
                    }}
                    initial={{ opacity: 0, y: 0 }}
                    animate={{
                        opacity: [0, 0.8, 0],
                        y: [-20, -dimensions.height - 100],
                    }}
                    transition={{
                        duration: particle.duration,
                        repeat: Infinity,
                        delay: particle.delay,
                        ease: 'linear',
                    }}
                />
            ))}

            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-neon-cyan/5 to-transparent" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-gradient-to-tl from-neon-violet/5 to-transparent" />
        </div>
    );
}
