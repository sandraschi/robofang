import { useRef, useState } from 'react';
import LivLivAvatar, { type LivLivAvatarHandle } from '../components/LivLivAvatar';

// Spike page: proves @livliv-dev/player runs inside this dashboard.
// Route: /avatar-demo. No changes to /chat - copy the pattern from here.
export default function AvatarDemo() {
    const handleRef = useRef<LivLivAvatarHandle | null>(null);
    const [log, setLog] = useState<string[]>([]);
    const [iframeId, setIframeId] = useState('k01');

    const say = (line: string) => setLog((p) => [...p.slice(-8), `${new Date().toLocaleTimeString()} ${line}`]);

    // Example Chat.tsx wiring: call handle.nod() + pulseMouth() when an
    // assistant message lands, smile on useCouncil synthesis.
    const simulateAssistantReply = () => {
        say('assistant: synthesis done -> nod + mouth pulse');
        handleRef.current?.nod();
        handleRef.current?.pulseMouth();
    };

    const testMicLipSync = async () => {
        try {
            const mod = await import('@livliv-dev/player/voice');
            say('voice submodule loaded - wire createSpeech(player) to TTS mp3 next');
            void mod;
        } catch (e) {
            say(`voice submodule failed: ${e instanceof Error ? e.message : String(e)}`);
        }
    };

    return (
        <div className="max-w-6xl mx-auto flex flex-col gap-6">
            <header>
                <h1 className="text-3xl font-bold text-white">Avatar Demo (LivLiv player spike)</h1>
                <p className="text-slate-400 text-sm mt-1">
                    Local WebGL2 player on the left, zero-code iframe / OBS source on the right. No character
                    binaries committed - load your own .livliv or folder.
                </p>
            </header>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-[#16162a] border border-white/10 rounded-2xl p-4">
                    <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">
                        1. Local player (@livliv-dev/player@0.3.0)
                    </h2>
                    <LivLivAvatar
                        onReady={(h) => {
                            handleRef.current = h;
                            say('player ready');
                        }}
                    />
                    <div className="flex gap-2 mt-3">
                        <button
                            type="button"
                            onClick={simulateAssistantReply}
                            className="text-xs px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase tracking-wider rounded-xl"
                        >
                            Simulate assistant reply
                        </button>
                        <button
                            type="button"
                            onClick={() => void testMicLipSync()}
                            className="text-xs px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-200 rounded-xl"
                        >
                            Test voice submodule
                        </button>
                    </div>
                    <div className="mt-3 font-mono text-[11px] text-slate-500 space-y-1">
                        {log.map((l, i) => (
                            <div key={i}>{l}</div>
                        ))}
                    </div>
                </div>

                <div className="bg-[#16162a] border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
                    <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                        2. Zero-code embed (OBS Browser Source)
                    </h2>
                    <div className="flex items-center gap-2">
                        <label className="text-xs text-slate-400">character id</label>
                        <input
                            value={iframeId}
                            onChange={(e) => setIframeId(e.target.value)}
                            className="w-24 bg-[#0d0d16] border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-200 font-mono"
                        />
                    </div>
                    <iframe
                        title="livliv-embed"
                        src={`https://livliv.ai/live/${iframeId}`}
                        width="100%"
                        height="480"
                        allow="camera; microphone"
                        style={{ border: 0, background: 'transparent', borderRadius: 12 }}
                    />
                    <pre className="text-[11px] font-mono text-slate-400 bg-black/30 border border-white/10 rounded-xl p-3 overflow-x-auto">
                        {`<iframe src="https://livliv.ai/live/${iframeId}"\n  width="480" height="640"\n  allow="camera; microphone"\n  style="border:0;background:transparent"></iframe>`}
                    </pre>
                    <div className="text-xs text-slate-500">
                        Chat wiring snippet: in Chat.tsx after askQuestion resolves, call avatarRef.nod() +
                        pulseMouth(), map persona -&gt; setExpression (e.g. sovereign=neutral, council=smile).
                    </div>
                </div>
            </div>
        </div>
    );
}
