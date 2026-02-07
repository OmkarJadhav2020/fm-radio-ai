
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface RetroCardProps {
    children: ReactNode;
    className?: string;
    title?: string;
    accentColor?: 'orange' | 'green' | 'blue' | 'yellow';
}

export function RetroCard({ children, className, title, accentColor = 'orange' }: RetroCardProps) {
    const borderColors = {
        orange: 'border-retro-dark',
        green: 'border-retro-dark',
        blue: 'border-retro-dark',
        yellow: 'border-retro-dark',
    };

    const shadowColors = {
        orange: 'shadow-[4px_4px_0px_0px_rgba(224,122,95,1)]',
        green: 'shadow-[4px_4px_0px_0px_rgba(129,178,154,1)]',
        blue: 'shadow-[4px_4px_0px_0px_rgba(61,64,91,1)]',
        yellow: 'shadow-[4px_4px_0px_0px_rgba(242,204,143,1)]',
    };

    return (
        <div
            className={cn(
                'bg-[#fdfbf6] border-2 border-retro-dark rounded-xl p-6 flex flex-col transition-transform hover:-translate-y-1',
                shadowColors[accentColor],
                className
            )}
        >
            {title && (
                <div className="border-b-2 border-retro-dark pb-2 mb-4">
                    <h3 className="font-bold text-lg uppercase tracking-wider text-retro-dark">{title}</h3>
                </div>
            )}
            {children}
        </div>
    );
}
