
import React from 'react';
import { TrafficStrategy } from '../types';

interface HistorySidebarProps {
    history: TrafficStrategy[];
    currentId?: string;
    onSelect: (strategy: TrafficStrategy) => void;
    onDelete: (id: string) => void;
    isOpen: boolean;
    onClose: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({
    history,
    currentId,
    onSelect,
    onDelete,
    isOpen,
    onClose
}) => {
    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
                    onClick={onClose}
                />
            )}

            <aside className={`
                fixed top-0 left-0 h-full bg-white border-r border-slate-100 shadow-2xl z-[70] transition-transform duration-300 ease-in-out
                w-80 flex flex-col
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                print:hidden
            `}>
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
                        <span className="text-indigo-600">📜</span> Seus Planos
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-all group/close">
                        <svg className="w-5 h-5 text-slate-400 group-hover/close:text-indigo-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {history.length === 0 ? (
                        <div className="text-center py-10 opacity-30 grayscale">
                            <div className="text-4xl mb-4">🏜️</div>
                            <p className="text-xs font-black uppercase tracking-widest">Nenhum plano ainda</p>
                        </div>
                    ) : (
                        history.map((item) => (
                            <div
                                key={item.id}
                                className={`
                                    group relative p-4 rounded-2xl border-2 transition-all cursor-pointer shadow-sm
                                    ${item.mode === 'organic'
                                        ? (currentId === item.id ? 'border-emerald-600 bg-emerald-50' : 'border-slate-100 hover:border-emerald-200 bg-white')
                                        : (currentId === item.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 hover:border-indigo-200 bg-white')
                                    }
                                `}
                                onClick={() => onSelect(item)}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">
                                        {item.createdAt ? `${new Date(item.createdAt).toLocaleDateString()} • ${new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Recente'}
                                    </span>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (item.id) onDelete(item.id);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 text-red-400 rounded-md transition-all"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                                <h4 className="font-bold text-slate-800 text-sm line-clamp-2 leading-tight">
                                    {item.overview.substring(0, 60)}...
                                </h4>
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <span className={`flex-shrink-0 px-2 py-0.5 text-[9px] font-black rounded uppercase tracking-wider whitespace-nowrap ${item.mode === 'organic'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-indigo-100 text-indigo-700'
                                        }`}>
                                        {item.mode === 'organic' ? '🌿 Orgânico' : '💰 Pago'}
                                    </span>
                                    <span className="px-2 py-0.5 bg-slate-100 text-[9px] font-bold text-slate-500 rounded uppercase tracking-wider truncate max-w-[150px]" title={item.recommendedPlatform}>
                                        {item.recommendedPlatform}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                    <button
                        onClick={() => {
                            onSelect({ id: 'new' } as any); // Special signal for new plan
                            onClose();
                        }}
                        className="w-full bg-indigo-600 text-white py-3 rounded-xl font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                    >
                        + Novo Plano
                    </button>
                </div>
            </aside>
        </>
    );
};

export default HistorySidebar;
