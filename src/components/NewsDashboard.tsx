
'use client';

import { useState, useRef, useEffect } from 'react';
import { RetroCard } from './RetroCard';
import { DesiMeter } from './DesiMeter';
import { AudioVisualizer } from './AudioVisualizer';
import { Play, Loader2, Radio, Volume2, FastForward, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const CHANNELS = [
    { id: 'Trending', name: '🔥 Trending', url: 'https://news.google.com/rss?ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'Tech', name: '💻 Tech', url: 'https://news.google.com/rss/search?q=technology+india&ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'Social', name: '❌ Social/X', url: 'https://news.google.com/rss/search?q=twitter+trends+viral+india&ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'Startups', name: '🚀 Startups', url: 'https://news.google.com/rss/search?q=startups+india&ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'Finance', name: '💰 Finance', url: 'https://news.google.com/rss/search?q=finance+india+markets&ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'Crypto', name: '🪙 Crypto', url: 'https://news.google.com/rss/search?q=cryptocurrency+india&ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'Sports', name: '🏏 Sports', url: 'https://news.google.com/rss/search?q=cricket+india&ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'Bollywood', name: '🎬 Bollywood', url: 'https://news.google.com/rss/search?q=bollywood&ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'Music', name: '🎵 Music Buzz', url: 'https://news.google.com/rss/search?q=music+industry+india&ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'Gaming', name: '🎮 Gaming', url: 'https://news.google.com/rss/search?q=gaming+india&ceid=IN:en&hl=en-IN&gl=IN' },
    { id: 'World', name: '🌍 World', url: 'https://news.google.com/rss/search?q=world+news&ceid=IN:en&hl=en-IN&gl=IN' },
];

const VOICES = [
    { id: 'aditya', name: 'Aditya (Male)' },
    { id: 'shubh', name: 'Shubh (Energetic)' },
    { id: 'priya', name: 'Priya (Female)' },
    { id: 'ritu', name: 'Ritu (Soft)' },
    { id: 'amit', name: 'Amit (Deep)' },
    { id: 'kavya', name: 'Kavya (Sweet)' },
    { id: 'neha', name: 'Neha (Professional)' }
];

export function NewsDashboard() {
    const [selectedChannel, setSelectedChannel] = useState(CHANNELS[0]);
    const [desiMeter, setDesiMeter] = useState(50);
    const [selectedVoice, setSelectedVoice] = useState(VOICES[0]);

    const [loading, setLoading] = useState(false);
    const [newsData, setNewsData] = useState<any>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    // Audio Controls
    const [playbackRate, setPlaybackRate] = useState(1.0);
    const [volume, setVolume] = useState(1.0);

    // Audio State
    const [audioQueue, setAudioQueue] = useState<string[]>([]);
    const [currentAudioIndex, setCurrentAudioIndex] = useState(0);

    const audioRef = useRef<HTMLAudioElement | null>(null);

    const handleAudioEnded = () => {
        if (currentAudioIndex < audioQueue.length - 1) {
            setCurrentAudioIndex(prev => prev + 1);
        } else {
            setIsPlaying(false);
            setCurrentAudioIndex(0);
        }
    };

    const handleGenerate = async () => {
        setLoading(true);
        setNewsData(null);
        setIsPlaying(false);

        const hour = new Date().getHours();
        let timeOfDay = 'Morning';
        if (hour >= 12 && hour < 17) timeOfDay = 'Afternoon';
        else if (hour >= 17) timeOfDay = 'Evening';

        const userName = "Omkar";

        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    channelUrl: selectedChannel.url,
                    desiMeter: desiMeter,
                    userName: userName,
                    timeOfDay: timeOfDay,
                    voiceId: selectedVoice.id
                }),
            });
            const data = await res.json();
            setNewsData(data);
            if (data.audios && data.audios.length > 0) {
                setAudioQueue(data.audios);
                setCurrentAudioIndex(0);
                setIsPlaying(true);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const togglePlay = () => {
        if (audioRef.current) {
            if (isPlaying) audioRef.current.pause();
            else audioRef.current.play();
            setIsPlaying(!isPlaying);
        }
    };

    const cycleSpeed = () => {
        // Circle: 1.0 -> 1.1 -> 1.25 -> 1.5 -> 1.0
        if (playbackRate === 1.0) setPlaybackRate(1.1);
        else if (playbackRate === 1.1) setPlaybackRate(1.25);
        else if (playbackRate === 1.25) setPlaybackRate(1.5);
        else setPlaybackRate(1.0);
    };

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.playbackRate = playbackRate;
            audioRef.current.volume = volume;
        }
    }, [playbackRate, volume]);

    return (
        <div className="min-h-screen p-4 sm:p-8 flex flex-col items-center max-w-7xl mx-auto">
            {/* Retro Header */}
            <header className="mb-12 text-center relative w-full border-b-4 border-retro-dark pb-6">
                <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-retro-dark transform -rotate-1 skew-x-6">
                    NEWSWAVE
                    <span className="text-retro-accent text-lg md:text-3xl ml-4 absolute -top-4 -right-4 rotate-12 bg-retro-yellow px-3 py-1 border-4 border-retro-dark rounded-none shadow-[4px_4px_0px_0px_rgba(44,44,44,1)]">
                        FM
                    </span>
                </h1>
            </header>

            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* Left Column: Controls (4 cols) */}
                <div className="lg:col-span-4 space-y-6">

                    {/* Channel Wrapper */}
                    <RetroCard title="1. Frequency" accentColor="blue" className="h-[380px]">
                        <div className="grid grid-cols-1 gap-2 overflow-y-auto pr-2 h-full custom-scrollbar">
                            {CHANNELS.map((c) => (
                                <button
                                    key={c.id}
                                    onClick={() => setSelectedChannel(c)}
                                    className={cn(
                                        "text-left px-4 py-3 border-2 font-bold uppercase tracking-wider transition-all active:translate-y-1 text-sm flex items-center gap-2",
                                        selectedChannel.id === c.id
                                            ? "bg-retro-blue text-white border-retro-dark shadow-none translate-x-1"
                                            : "bg-[#fdfbf6] text-retro-dark border-retro-dark hover:bg-retro-blue/10 shadow-[2px_2px_0px_0px_rgba(44,44,44,1)]"
                                    )}
                                >
                                    {c.name}
                                </button>
                            ))}
                        </div>
                    </RetroCard>

                    {/* Voice & Vibe Wrapper */}
                    <RetroCard title="2. Tuner" accentColor="yellow">
                        <div className="space-y-6">
                            <DesiMeter value={desiMeter} onChange={setDesiMeter} />

                            <div>
                                <label className="text-xs font-bold text-retro-dark uppercase mb-2 block">Voice Persona</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {VOICES.map(v => (
                                        <button
                                            key={v.id}
                                            onClick={() => setSelectedVoice(v)}
                                            className={cn(
                                                "text-xs px-2 py-2 border-2 font-bold uppercase transition-all",
                                                selectedVoice.id === v.id
                                                    ? "bg-retro-accent text-[#f3e9d2] border-retro-dark"
                                                    : "bg-transparent text-retro-dark border-retro-dark/50"
                                            )}
                                        >
                                            {v.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </RetroCard>

                    {/* Play Button */}
                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className="w-full py-5 bg-retro-dark hover:bg-black text-[#f3e9d2] border-2 border-retro-dark rounded-xl font-black text-2xl shadow-[6px_6px_0px_0px_#e07a5f] transition-all active:translate-y-1 active:shadow-none disabled:opacity-50 flex items-center justify-center gap-3 uppercase tracking-widest mt-4"
                    >
                        {loading ? <Loader2 className="animate-spin w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
                        {loading ? 'TUNING IN...' : 'BROADCAST'}
                    </button>
                </div>

                {/* Right Column: Radio Display (8 cols) */}
                <div className="lg:col-span-8 space-y-6">
                    <RetroCard className="h-full min-h-[600px] relative bg-[#f8f1e0] p-0 overflow-hidden" accentColor="green">
                        {/* Top Bar */}
                        <div className="bg-retro-dark p-4 flex justify-between items-center text-[#f3e9d2] border-b-4 border-retro-dark">
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                                <span className="font-mono text-xs tracking-widest uppercase">Live Signal</span>
                            </div>
                            <div className="flex items-center gap-4">
                                {/* Volume */}
                                <div className="flex items-center gap-2">
                                    <Volume2 className="w-4 h-4" />
                                    <input
                                        type="range"
                                        min="0"
                                        max="1"
                                        step="0.1"
                                        value={volume}
                                        onChange={(e) => setVolume(parseFloat(e.target.value))}
                                        className="w-20 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-retro-yellow"
                                    />
                                </div>
                                {/* Speed */}
                                <button
                                    onClick={cycleSpeed}
                                    className="bg-white/10 px-2 py-1 rounded text-xs font-mono border border-white/20 min-w-[3rem]"
                                >
                                    {playbackRate}x
                                </button>
                            </div>
                        </div>

                        <div className="p-6 h-full flex flex-col">
                            {/* Visualizer Area */}
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex flex-col">
                                    <div className="text-6xl text-retro-dark font-black tracking-tighter leading-none">
                                        {isPlaying ? "ON AIR" : "OFF AIR"}
                                    </div>
                                    <div className="font-mono text-sm text-retro-accent mt-2">
                                        {selectedChannel.name.toUpperCase()}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={togglePlay}
                                        disabled={!newsData}
                                        className="w-16 h-16 rounded-full border-4 border-retro-dark flex items-center justify-center hover:bg-retro-dark hover:text-white transition-colors disabled:opacity-50"
                                    >
                                        {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
                                    </button>
                                    <AudioVisualizer isPlaying={isPlaying} />
                                </div>
                            </div>

                            {/* Script Area (Paper look) */}
                            <div className="flex-1 bg-[#fffdf5] border-2 border-retro-dark p-8 shadow-[inset_0_0_20px_rgba(0,0,0,0.05)] font-mono text-sm md:text-base leading-loose overflow-y-auto custom-scrollbar relative min-h-[300px]">
                                {/* Paper Lines */}
                                <div className="absolute inset-0 pointer-events-none opacity-10"
                                    style={{ backgroundImage: 'linear-gradient(#2c2c2c 1px, transparent 1px)', backgroundSize: '100% 32px', marginTop: '31px' }}>
                                </div>

                                {!newsData && !loading && (
                                    <div className="h-full flex flex-col items-center justify-center text-retro-dark/40">
                                        <Radio className="w-24 h-24 mb-4 opacity-20" />
                                        <p className="tracking-widest uppercase">Waiting for Frequency...</p>
                                    </div>
                                )}

                                {loading && (
                                    <div className="h-full flex flex-col items-center justify-center space-y-4">
                                        <motion.div
                                            className="w-16 h-16 border-4 border-retro-dark border-t-retro-accent rounded-full"
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                        />
                                        <p className="font-mono text-retro-accent animate-pulse">DECODING SIGNAL...</p>
                                    </div>
                                )}

                                {newsData && (
                                    <div className="relative z-10 text-retro-dark max-w-2xl mx-auto">
                                        <h3 className="font-bold text-xl mb-4 text-retro-blue border-b-2 border-retro-blue inline-block">/// TRANSCRIPT ///</h3>
                                        <p className="whitespace-pre-wrap">{newsData.script}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Audio Element */}
                        {audioQueue.length > 0 && (
                            <audio
                                key={currentAudioIndex}
                                ref={audioRef}
                                src={`data:audio/wav;base64,${audioQueue[currentAudioIndex]}`}
                                autoPlay={isPlaying}
                                onEnded={handleAudioEnded}
                                onPlay={() => setIsPlaying(true)}
                                onPause={() => setIsPlaying(false)}
                                className="hidden"
                            />
                        )}
                    </RetroCard>
                </div>

            </div>
        </div>
    );
}
