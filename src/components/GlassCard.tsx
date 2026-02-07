
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface GlassCardProps {
    children: ReactNode;
    className?: string;
}

export function GlassCard({ children, className }: GlassCardProps) {
    return (
        <div
            className={cn(
                'backdrop-blur-2xl bg-white/10 border border-white/20 rounded-2xl shadow-xl overflow-hidden',
                className
            )}
        >
            {children}
        </div>
    );
}
