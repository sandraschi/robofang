import { useEffect, useRef, useState } from 'react';

// Lightweight wrapper around @livliv-dev/player (WebGL2, ~30KB core).
// No character binaries are committed - user points at a folder/.livliv File,
// or uses the zero-code iframe fallback (livliv.ai/live/<id>) for the demo.

type PlayerInstance = {
    load: (src: string | File | FileList | unknown) => Promise<void>;
    setExpression: (id: string) => void;
    act: (id: string) => void;
    params: Record<string, number>;
    expressions?: string[];
    dispose?: () => void;
};

export type LivLivAvatarHandle = {
    smile: () => void;
    nod: () => void;
    pulseMouth: () => void;
};

type Props = {
    onReady?: (h: LivLivAvatarHandle) => void;
    modelUrl?: string;
};

export default function LivLivAvatar({ onReady, modelUrl = '' }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const playerRef = useRef<PlayerInstance | null>(null);
    const [status, setStatus] = useState<string>('idle - pick a model folder/.livliv or use iframe below');
    const [expressions, setExpressions] = useState<string[]>([]);
    const [mouth, setMouth] = useState(0);

    useEffect(() => {
        let dead = false;
        (async () => {
            try {
                const mod = await import('@livliv-dev/player');
                if (dead || !canvasRef.current) return;
                const player = new mod.Player(canvasRef.current) as unknown as PlayerInstance;
                playerRef.current = player;
                if (modelUrl) {
                    setStatus(`loading ${modelUrl} ...`);
                    await player.load(modelUrl);
                    if (dead) return;
                    setExpressions(player.expressions ?? []);
                    setStatus(`loaded ${modelUrl}`);
                } else {
                    setStatus('player ready - no model loaded yet');
                }
                onReady?.({
                    smile: () => player.setExpression('smile'),
                    nod: () => player.act('nod'),
                    pulseMouth: () => {
                        player.params.mouthOpen = 0.8;
                        window.setTimeout(() => {
                            player.params.mouthOpen = 0;
                        }, 350);
                    },
                });
            } catch (e) {
                if (!dead) setStatus(`player init failed: ${e instanceof Error ? e.message : String(e)}`);
            }
        })();
        return () => {
            dead = true;
            try {
                playerRef.current?.dispose?.();
            } catch {
                /* noop */
            }
            playerRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [modelUrl]);

    const onFiles = async (files: FileList | null) => {
        if (!files || files.length === 0 || !playerRef.current) return;
        try {
            setStatus(`loading ${files.length} file(s) ...`);
            // Player accepts a File / FileList for .livliv or a folder dump.
            const src = files.length === 1 ? files[0] : files;
            await playerRef.current.load(src);
            setExpressions(playerRef.current.expressions ?? []);
            setStatus(`loaded ${files.length} file(s)`);
        } catch (e) {
            setStatus(`load failed: ${e instanceof Error ? e.message : String(e)}`);
        }
    };

    const setMouthOpen = (v: number) => {
        setMouth(v);
        if (playerRef.current) playerRef.current.params.mouthOpen = v;
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="relative bg-black/40 border border-white/10 rounded-2xl overflow-hidden">
                <canvas ref={canvasRef} width={480} height={640} className="w-full h-auto block" />
            </div>
            <div className="text-xs text-slate-400 font-mono">{status}</div>
            <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs px-3 py-2 bg-white/5 border border-white/10 rounded-lg cursor-pointer hover:bg-white/10 text-slate-200">
                    Load .livliv / folder
                    <input
                        type="file"
                        className="hidden"
                        multiple
                        onChange={(e) => void onFiles(e.target.files)}
                    />
                </label>
                <button
                    type="button"
                    onClick={() => playerRef.current?.setExpression('smile')}
                    className="text-xs px-3 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 text-slate-200"
                >
                    smile
                </button>
                <button
                    type="button"
                    onClick={() => playerRef.current?.act('nod')}
                    className="text-xs px-3 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 text-slate-200"
                >
                    nod
                </button>
                {expressions.slice(0, 6).map((ex) => (
                    <button
                        key={ex}
                        type="button"
                        onClick={() => playerRef.current?.setExpression(ex)}
                        className="text-xs px-2 py-1 bg-indigo-600/20 border border-indigo-500/30 rounded-lg text-indigo-200"
                    >
                        {ex}
                    </button>
                ))}
            </div>
            <label className="flex items-center gap-3 text-xs text-slate-300">
                mouthOpen
                <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={mouth}
                    onChange={(e) => setMouthOpen(Number(e.target.value))}
                    className="flex-1"
                />
                <span className="font-mono w-10 text-right">{mouth.toFixed(2)}</span>
            </label>
        </div>
    );
}
