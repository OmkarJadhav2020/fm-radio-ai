
const SARVAM_API_KEY = process.env.SARVAM_API_KEY;

if (!SARVAM_API_KEY) {
    console.warn('SARVAM_API_KEY is not set in environment variables.');
}

const HEADERS = {
    'Content-Type': 'application/json',
    'api-subscription-key': SARVAM_API_KEY || '',
};

export async function summarizeHeadlines(headlines: string[], systemPrompt?: string): Promise<string> {
    const defaultPrompt = "You are a radio jockey. Summarize these headlines into a short, punchy 3-sentence script.";
    const prompt = systemPrompt ? `${systemPrompt}\n\n${headlines.join('\n')}` : `${defaultPrompt}\n\n${headlines.join('\n')}`;

    try {
        const response = await fetch('https://api.sarvam.ai/v1/chat/completions', {
            method: 'POST',
            headers: HEADERS,
            body: JSON.stringify({
                model: 'sarvam-m',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 300,
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Sarvam Summarize failed: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        return data.choices[0]?.message?.content || 'Failed to generate summary.';
    } catch (error) {
        console.error('Summarize Error:', error);
        return 'We are unable to process the news right now.';
    }
}

export async function translateText(text: string, mode: 'code-mixed' | 'formal', targetLanguageCode: string = 'hi-IN'): Promise<string> {
    if (mode === 'formal' && !text) return text;

    try {
        // Truncate to 990 chars to be safe (API limit 1000)
        const safeText = text.length > 990 ? text.substring(0, 990) + '...' : text;

        const response = await fetch('https://api.sarvam.ai/translate', {
            method: 'POST',
            headers: HEADERS,
            body: JSON.stringify({
                source_language_code: 'en-IN',
                target_language_code: targetLanguageCode,
                speaker_gender: 'Male',
                mode: mode,
                model: 'mayura:v1',
                input: safeText,
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Sarvam Translate failed: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        return data.translated_text || text;
    } catch (error) {
        console.error('Translate Error:', error);
        return text;
    }
}

function chunkText(text: string, maxLength: number): string[] {
    const chunks: string[] = [];
    let remaining = text;

    while (remaining.length > 0) {
        if (remaining.length <= maxLength) {
            chunks.push(remaining);
            break;
        }

        let chunk = remaining.substring(0, maxLength);
        // Try to split at sentence terminators
        let splitIndex = Math.max(
            chunk.lastIndexOf('.'),
            chunk.lastIndexOf('?'),
            chunk.lastIndexOf('!'),
            chunk.lastIndexOf('\n')
        );

        // If no sentence terminator, try space
        if (splitIndex === -1) {
            splitIndex = chunk.lastIndexOf(' ');
        }

        // If still no split point (very long word), split at maxLength
        if (splitIndex === -1) {
            splitIndex = maxLength;
        } else {
            splitIndex += 1; // Include the character
        }

        chunks.push(remaining.substring(0, splitIndex).trim());
        remaining = remaining.substring(splitIndex).trim();
    }
    return chunks;
}

export async function textToSpeech(text: string, speaker: string = 'aditya', targetLanguageCode: string = 'hi-IN'): Promise<string[]> {
    try {
        const textChunks = chunkText(text, 490);
        const audioPromises = textChunks.map(async (chunk) => {
            if (!chunk) return null;
            try {
                const response = await fetch('https://api.sarvam.ai/text-to-speech', {
                    method: 'POST',
                    headers: HEADERS,
                    body: JSON.stringify({
                        inputs: [chunk],
                        target_language_code: targetLanguageCode,
                        speaker: speaker,
                        pace: 1.05,
                        speech_sample_rate: 8000,
                        enable_preprocessing: true,
                        model: 'bulbul:v3',
                    }),
                });

                if (!response.ok) {
                    console.error('Sarvam TTS chunk failed:', await response.text());
                    return null;
                }

                const data = await response.json();
                return data.audios[0] as string;
            } catch (e) {
                console.error('TTS Chunk Error:', e);
                return null;
            }
        });

        const results = await Promise.all(audioPromises);
        return results.filter((a): a is string => !!a);
    } catch (error) {
        console.error('TTS Error:', error);
        return [];
    }
}
