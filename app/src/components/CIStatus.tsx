import { useEffect, useState } from 'react';

interface CIStatusProps {
    jobId: string;
    repo: string;
    trigger: string;
}

export const CIStatus = ({ jobId, repo, trigger }: CIStatusProps) => {
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState<'pending' | 'running' | 'success' | 'failed'>('pending');
    const [logs, setLogs] = useState<string[]>([]);

    useEffect(() => {
        setStatus('running');
        setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] Starting build for ${repo}...`]);

        const messages = [
            "Installing dependencies...",
            "Running lint checks...",
            "Running unit tests...",
            "Building production bundle...",
            "Starting deployment to staging...",
            "Finalizing build assets..."
        ];

        let currentStep = 0;
        const interval = setInterval(() => {
            if (currentStep < messages.length) {
                setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${messages[currentStep]}`]);
                setProgress((prev) => Math.min(prev + (100 / messages.length), 100));
                currentStep++;
            } else {
                setStatus('success');
                setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] Build success! Job #${jobId} complete.`]);
                clearInterval(interval);
            }
        }, 1500);

        return () => clearInterval(interval);
    }, [jobId, repo]);

    return (
        <div className="w-full bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-zinc-800/50 border-b border-zinc-700 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${status === 'running' ? 'bg-blue-500 animate-pulse' : 'bg-emerald-500'}`} />
                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">
                        CI JOB: {jobId}
                    </span>
                </div>
                <span className="text-[10px] text-zinc-500 font-mono">{repo} • {trigger}</span>
            </div>

            <div className="p-4 space-y-4">
                {/* Progress Bar */}
                <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] uppercase font-bold text-zinc-500">
                        <span>{status === 'success' ? 'Completed' : 'Processing'}</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-700 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Console Logs */}
                <div className="bg-black/40 rounded-lg p-3 font-mono text-[11px] text-zinc-400 h-32 overflow-y-auto border border-white/5 space-y-1 scrollbar-hide">
                    {logs.map((log, i) => (
                        <div key={i} className="animate-in fade-in slide-in-from-left-1">
                            <span className="text-zinc-600 mr-2">$</span>
                            {log}
                        </div>
                    ))}
                    {status === 'running' && <div className="animate-pulse w-2 h-4 bg-zinc-700 inline-block ml-1" />}
                </div>
            </div>
        </div>
    );
};
