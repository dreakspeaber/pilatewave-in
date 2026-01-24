import { TableProperties } from 'lucide-react';

interface Transaction {
    id: number;
    timestamp: string;
    item: string;
    qty: number;
    price: number;
    customer: string;
}

interface LedgerTableProps {
    transactions: Transaction[];
}

export function LedgerTable({ transactions }: LedgerTableProps) {
    if (!transactions || transactions.length === 0) {
        return (
            <div className="p-8 text-center text-zinc-500 bg-zinc-900/50 rounded-xl border border-zinc-800">
                <p className="text-sm font-medium">The ledger is empty.</p>
                <p className="text-xs mt-1">Start by recording a sale.</p>
            </div>
        );
    }

    return (
        <div className="w-full bg-zinc-900/50 rounded-xl border border-zinc-800 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-800/30">
                <div className="flex items-center space-x-2">
                    <TableProperties className="w-4 h-4 text-blue-400" />
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Transaction Ledger</h3>
                </div>
                <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-bold">
                    {transactions.length} Entries
                </span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-[10px] text-zinc-500 uppercase tracking-tighter border-b border-zinc-800/50">
                            <th className="px-4 py-3 font-semibold">Date</th>
                            <th className="px-4 py-3 font-semibold">Item</th>
                            <th className="px-4 py-3 font-semibold text-right">Qty</th>
                            <th className="px-4 py-3 font-semibold text-right">Price</th>
                            <th className="px-4 py-3 font-semibold">Customer</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/30 text-xs text-zinc-300">
                        {transactions.map((tx) => (
                            <tr key={tx.id} className="hover:bg-zinc-800/20 transition-colors">
                                <td className="px-4 py-3 whitespace-nowrap text-zinc-500">
                                    {new Date(tx.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                </td>
                                <td className="px-4 py-3 font-medium text-blue-400">{tx.item}</td>
                                <td className="px-4 py-3 text-right">{tx.qty}</td>
                                <td className="px-4 py-3 text-right font-mono text-emerald-400">${tx.price.toFixed(2)}</td>
                                <td className="px-4 py-3 text-zinc-400">{tx.customer}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
