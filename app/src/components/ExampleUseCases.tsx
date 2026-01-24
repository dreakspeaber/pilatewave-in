// React import removed due to being unused

const icons = {
    design: (
        <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    ),
    qa: (
        <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
    ),
    monitor: (
        <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
        </svg>
    ),
    automation: (
        <svg className="w-5 h-5 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
    ),
};

const useCases = [
    { id: 'design', label: 'Iterating on website designs and implementations', icon: icons.design, text: 'I want to iterate on my website design' },
    { id: 'qa', label: 'Quality assurance testing', icon: icons.qa, text: 'Help me with QA testing' },
    { id: 'monitor', label: 'Monitoring dashboards', icon: icons.monitor, text: 'Show me my monitoring dashboard' },
    { id: 'automation', label: 'Automating routine tasks like rerunning CI', icon: icons.automation, text: 'rerun ci' },
];

export const ExampleUseCases = ({ onSubmit }: { onSubmit: (data: { text: string }) => void }) => {
    return (
        <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-4 shadow-2xl backdrop-blur-sm max-w-sm mx-auto">
            <h3 className="text-center text-zinc-100 font-medium mb-6">Example Use Cases</h3>
            <div className="space-y-3">
                {useCases.map((uc) => (
                    <button
                        key={uc.id}
                        onClick={() => onSubmit({ text: uc.text })}
                        className="w-full flex items-center space-x-4 p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50 hover:bg-zinc-700/50 hover:border-zinc-600 transition-all text-left group active:scale-[0.98]"
                    >
                        <div className="flex-shrink-0">{uc.icon}</div>
                        <span className="text-sm text-zinc-300 group-hover:text-white transition-colors">
                            {uc.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};
