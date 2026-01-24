import { useState } from 'react';

interface TransactionFormProps {
    missing: string[];
    currentState: Record<string, any>;
    onSubmit: (data: Record<string, any>) => void;
}

export const TransactionForm = ({ missing, currentState, onSubmit }: TransactionFormProps) => {
    const [formData, setFormData] = useState<Record<string, any>>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-4 shadow-xl">
            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Complete Transaction</h3>

            {currentState && Object.keys(currentState).length > 0 && (
                <div className="text-xs text-zinc-500 bg-zinc-950 p-2 rounded border border-zinc-800">
                    {Object.entries(currentState).map(([k, v]) => (
                        <div key={k}><span className="font-bold">{k}:</span> {v}</div>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-1 gap-3">
                {missing.map((field) => (
                    <div key={field} className="space-y-1">
                        <label className="text-[10px] text-zinc-500 uppercase font-bold ml-1">{field}</label>
                        <input
                            type={field === 'qty' || field === 'price' ? 'number' : 'text'}
                            required
                            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                            placeholder={`Enter ${field}...`}
                            onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                        />
                    </div>
                ))}
            </div>

            <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold py-2 rounded-lg transition-all active:scale-95 shadow-lg shadow-blue-500/20"
            >
                Confirm Logic
            </button>
        </form>
    );
};
