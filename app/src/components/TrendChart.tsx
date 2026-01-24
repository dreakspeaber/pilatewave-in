import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TrendChartProps {
    data: { date: string; revenue: number }[];
    title?: string;
    color?: string;
}

export function TrendChart({ data, title, color = "#3b82f6" }: TrendChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="p-8 text-center text-zinc-500 bg-zinc-900/50 rounded-xl border border-zinc-800">
                <p className="text-sm font-medium">No trend data available yet.</p>
                <p className="text-xs mt-1">Log some transactions to see insights.</p>
            </div>
        );
    }

    return (
        <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-800 w-full max-w-lg animate-in fade-in zoom-in duration-500">
            {title && <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">{title}</h3>}
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                        <XAxis
                            dataKey="date"
                            stroke="#71717a"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(str) => {
                                const date = new Date(str);
                                return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                            }}
                        />
                        <YAxis
                            stroke="#71717a"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => `$${value}`}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px', fontSize: '12px' }}
                            itemStyle={{ color: color }}
                            labelStyle={{ color: '#a1a1aa' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke={color}
                            strokeWidth={3}
                            dot={{ fill: color, r: 4, strokeWidth: 2, stroke: '#18181b' }}
                            activeDot={{ r: 6, strokeWidth: 0 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
