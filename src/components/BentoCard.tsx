
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface BentoCardProps {
    children: ReactNode;
    className?: string;
    title?: string;
}

export function BentoCard({ children, className, title }: BentoCardProps) {
    return (
        <div
            className={cn(
                'bg-white border border-gray-200 rounded-3xl shadow-sm p-6 flex flex-col',
                className
            )}
        >
            {title && <h3 className="text-gray-500 font-semibold mb-3 uppercase text-xs tracking-wider">{title}</h3>}
            {children}
        </div>
    );
}
