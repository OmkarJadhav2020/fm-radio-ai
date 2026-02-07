
import { NextRequest, NextResponse } from 'next/server';
import { fetchNews } from '@/lib/rss';
import { summarizeHeadlines, translateText, textToSpeech } from '@/lib/sarvam';

const RSS_CHANNELS: Record<string, string> = {
    Tech: 'https://news.google.com/rss/search?q=technology+india&ceid=IN:en&hl=en-IN&gl=IN',
    Sports: 'https://news.google.com/rss/search?q=cricket+india&ceid=IN:en&hl=en-IN&gl=IN',
    Bollywood: 'https://news.google.com/rss/search?q=bollywood&ceid=IN:en&hl=en-IN&gl=IN',
    Finance: 'https://news.google.com/rss/search?q=finance+india&ceid=IN:en&hl=en-IN&gl=IN',
};

export async function POST(req: NextRequest) {
    try {


        const { channelUrl, desiMeter, userName, timeOfDay, voiceId } = await req.json();

        // 1. Fetch News
        const newsItems = await fetchNews(channelUrl);

        if (newsItems.length === 0) {
            return NextResponse.json({ error: 'Failed to fetch news' }, { status: 500 });
        }

        const headlines = newsItems.map((n) => n.title);

        // 2. Determine Logic based on DesiMeter (0, 50, 100)
        let languageCode = 'hi-IN'; // Default target
        let transMode: 'code-mixed' | 'formal' = 'code-mixed';
        let personaPrompt = '';

        // "Desi-Meter" Logic
        if (desiMeter === 0) {
            // English
            languageCode = 'en-IN'; // No translation needed really, but we treat it as source=target or just skip
            personaPrompt = "You are a professional international news anchor. Summarize these headlines in clear, professional English.";
        } else if (desiMeter === 50) {
            // Hinglish
            languageCode = 'hi-IN';
            transMode = 'code-mixed';
            personaPrompt = "You are an energetic Indian radio jockey. Summarize these headlines with high energy, using some Indian pop-culture flair!";
        } else {
            // Hindi (Formal) - 100
            languageCode = 'hi-IN';
            transMode = 'formal';
            personaPrompt = "You are a formal Doordarshan-style Hindi news anchor. Summarize these with gravity and respect.";
        }

        // 3. Generate Intro
        const intro = `Good ${timeOfDay} ${userName}! Here’s what’s trending now.`;

        // 4. Summarize (with Intro injected into prompt instructions)
        // We append the intro requirement to the prompt so the LLM generates a cohesive script starting with it.
        const fullPrompt = `${personaPrompt} Start the broadcast exactly with this phrase: "${intro}". Then provide the summary.`;

        let script = await summarizeHeadlines(headlines, fullPrompt);

        // 5. Translate (If needed)
        // If DesiMeter is 0 (English), we might skip translation IF source is already English.
        // However, Sarvam Translate can also just 'refine' English or we just skip.
        // Let's skip translation call if DesiMeter == 0 to save latency/cost and ensure pure English.
        if (desiMeter !== 0) {
            script = await translateText(script, transMode, languageCode);
        }

        // 6. Speak
        // Clean up script
        const cleanScript = script.replace(/[*_#]/g, '');
        const audioChunks = await textToSpeech(cleanScript, voiceId || 'aditya', languageCode);

        return NextResponse.json({
            script: cleanScript,
            audios: audioChunks, // Return (ordered) array of base64 chunks
            headlines: newsItems,
        });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
