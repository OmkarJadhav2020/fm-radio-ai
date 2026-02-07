
'use client';

interface DesiMeterProps {
    value: number;
    onChange: (val: number) => void;
}

export function DesiMeter({ value, onChange }: DesiMeterProps) {
    // Snap logic: 0, 50, 100
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = Number(e.target.value);
        // Snap to nearest 50
        let snapped = 0;
        if (val < 25) snapped = 0;
        else if (val < 75) snapped = 50;
        else snapped = 100;
        onChange(snapped);
    };

    return (
        <div className="w-full space-y-4">
            <div className="flex justify-between font-mono text-sm tracking-tighter text-retro-dark">
                <span className={value === 0 ? 'font-bold underline decoration-wavy decoration-retro-accent' : 'opacity-50'}>ENGLISH</span>
                <span className={value === 50 ? 'font-bold underline decoration-wavy decoration-retro-accent' : 'opacity-50'}>HINGLISH</span>
                <span className={value === 100 ? 'font-bold underline decoration-wavy decoration-retro-accent' : 'opacity-50'}>HINDI</span>
            </div>

            <div className="relative h-8 flex items-center">
                {/* Track */}
                <div className="absolute w-full h-4 bg-[#e8dac0] border-2 border-retro-dark rounded-full overflow-hidden">
                    <div
                        className="h-full bg-retro-accent transition-all duration-300 ease-out"
                        style={{ width: `${value}%` }}
                    />
                </div>

                {/* Thumb (Fake generic range input) */}
                <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={value}
                    onChange={handleChange}
                    className="absolute w-full h-full opacity-0 cursor-pointer z-20"
                />

                {/* Visual Thumb Marker */}
                <div
                    className="absolute h-6 w-6 bg-retro-yellow border-2 border-retro-dark rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all duration-300 ease-out pointer-events-none z-10"
                    style={{ left: `calc(${value}% - 12px)` }}
                />
            </div>

            <p className="text-center font-mono text-xs text-retro-dark/70 border-t border-retro-dark/20 pt-2">
                {value === 0 && "Current Vibe: International Standard"}
                {value === 50 && "Current Vibe: The Local Flavor (Code-Mixed)"}
                {value === 100 && "Current Vibe: Shuddh Desi Romance"}
            </p>
        </div>
    );
}
