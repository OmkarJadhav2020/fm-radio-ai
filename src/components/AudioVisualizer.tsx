
'use client';

import { motion } from 'framer-motion';

interface AudioVisualizerProps {
    isPlaying: boolean;
}

export function AudioVisualizer({ isPlaying }: AudioVisualizerProps) {
    const bars = [1, 2, 3, 4, 5, 6, 7];

    return (
        <div className="flex items-end justify-center gap-2 h-16 p-4 bg-[#f8f1e0] border-2 border-retro-dark rounded-lg shadow-[2px_2px_0px_0px_rgba(44,44,44,1)]">
            {bars.map((bar) => (
                <motion.div
                    key={bar}
                    className="w-3 bg-retro-accent rounded-sm border border-retro-dark"
                    animate={
                        isPlaying
                            ? {
                                height: [10, 40, 20, 50, 20, 40, 10],
                                backgroundColor: ["#e07a5f", "#f2cc8f", "#e07a5f"]
                            }
                            : { height: 8, backgroundColor: "#e07a5f" }
                    }
                    transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        delay: bar * 0.1,
                        ease: 'easeInOut',
                    }}
                />
            ))}
        </div>
    );
}
