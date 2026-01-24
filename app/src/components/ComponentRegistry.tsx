import React from 'react';
import { TransactionForm } from './TransactionForm';
import { ExampleUseCases } from './ExampleUseCases';
import { CIStatus } from './CIStatus';
import { TrendChart } from './TrendChart';
import { LedgerTable } from './LedgerTable';

const TextComponent = ({ text }: { text: string }) => (
    <div className="p-2 text-zinc-300 whitespace-pre-wrap">{text}</div>
);

const FallbackComponent = ({ type, component }: { type: string; component?: string }) => (
    <div className="p-2 text-red-400 italic border border-red-900 bg-red-950/20 rounded">
        Unknown component: {component || type}
    </div>
);

const registry: Record<string, React.FC<any>> = {
    'display:text': TextComponent,
    'widget:transaction-form': TransactionForm,
    'display:example-use-cases': ExampleUseCases,
    'widget:ci-status': CIStatus,
    'chart:trend': TrendChart,
    'layout:ledger': LedgerTable,
};

export const getComponent = (type: string, component?: string) => {
    if (type === 'text') return TextComponent;
    const key = component || type;
    return registry[key] || FallbackComponent;
};
