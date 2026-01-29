import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getApiBaseUrl } from "@/utils/api";
import SentimentBar from "./SentimentBar";

interface Signal {
    id: number;
    context: string;
    problem: string;
    impact: string;
    sentiment: "blocked" | "frustrated" | "suggestion" | "neutral" | null;
    created_at: string;
}

interface SignalDetailProps {
    clusterId: number;
    clusterSummary: string;
    onClose: () => void;
}

import { motion, AnimatePresence } from "framer-motion";
import { X, History, Layers, ExternalLink, Activity, Info } from "lucide-react";

export default function SignalDetail({ clusterId, clusterSummary, onClose }: SignalDetailProps) {
    const { token } = useAuth();
    const [signals, setSignals] = useState<Signal[]>([]);
    const [loading, setLoading] = useState(true);
    const [sentimentStats, setSentimentStats] = useState({ blocked: 0, frustrated: 0, suggestion: 0, neutral: 0 });

    useEffect(() => {
        fetch(`${getApiBaseUrl()}/clusters/${clusterId}/signals`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
            .then(res => res.json())
            .then((data: Signal[]) => {
                setSignals(data);
                const stats = { blocked: 0, frustrated: 0, suggestion: 0, neutral: 0 };
                data.forEach(s => {
                    if (s.sentiment) {
                        const key = s.sentiment as keyof typeof stats;
                        if (stats.hasOwnProperty(key)) stats[key]++;
                    } else {
                        stats.neutral++;
                    }
                });
                setSentimentStats(stats);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch signals", err);
                setLoading(false);
            });
    }, [clusterId, token]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-background/60 backdrop-blur-sm shadow-[inset_0_0_100px_rgba(0,0,0,0.1)]"
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative bg-surface border border-border rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] overflow-hidden"
            >
                {/* Header */}
                <div className="px-8 py-6 border-b border-border flex justify-between items-center bg-background/50">
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 rounded-xl bg-accent/5 border border-accent/10">
                            <Layers className="w-5 h-5 text-accent" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-[10px] font-bold text-muted uppercase tracking-[0.2em]">Pattern Analysis</span>
                                <span className="text-[10px] font-bold text-accent/50 uppercase tracking-widest">•</span>
                                <span className="text-[10px] font-bold text-muted/60 uppercase tracking-widest">ID — {clusterId.toString().padStart(3, '0')}</span>
                            </div>
                            <h3 className="text-xl font-bold text-foreground transition-all">&quot;{clusterSummary}&quot;</h3>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-background border border-transparent hover:border-border transition-all text-muted hover:text-foreground group"
                    >
                        <X className="w-5 h-5 transition-transform group-hover:rotate-90" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-grow overflow-y-auto custom-scrollbar">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-32">
                            <Activity className="w-8 h-8 text-accent animate-pulse mb-4" />
                            <span className="text-muted text-xs font-mono tracking-widest uppercase">Surfacing Context Nodes...</span>
                        </div>
                    ) : (
                        <div className="p-8">
                            <div className="mb-10">
                                <div className="flex items-center gap-2 mb-6">
                                    <Info className="w-4 h-4 text-accent" />
                                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Sentiment Intelligence</h4>
                                </div>
                                <div className="p-6 bg-background border border-border rounded-xl shadow-sm">
                                    <SentimentBar data={sentimentStats} />
                                </div>
                            </div>

                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <History className="w-4 h-4 text-accent" />
                                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Raw Signal Evidence</h4>
                                </div>
                                <span className="text-[10px] font-bold text-muted uppercase tracking-widest bg-surface px-2 py-1 rounded border border-border">{signals.length} Entries</span>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {signals.map((signal, idx) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={signal.id}
                                        className="group bg-background border border-border p-6 rounded-xl hover:border-accent/30 transition-all hover:shadow-lg hover:shadow-accent/5"
                                    >
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="px-2 py-1 rounded bg-surface border border-border text-[9px] font-bold text-muted uppercase tracking-tighter">
                                                SIGNAL_{signal.id}
                                            </div>
                                            <div className="text-[10px] font-medium text-muted/60 font-mono">
                                                {new Date(signal.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </div>
                                        </div>

                                        <div className="grid md:grid-cols-3 gap-8">
                                            <div className="space-y-2">
                                                <h5 className="text-[9px] font-bold text-muted uppercase tracking-[0.15em]">Context</h5>
                                                <p className="text-sm text-foreground/70 leading-relaxed font-medium transition-colors group-hover:text-foreground">
                                                    &quot;{signal.context}&quot;
                                                </p>
                                            </div>
                                            <div className="space-y-2 lg:border-l lg:border-border lg:pl-8">
                                                <h5 className="text-[9px] font-bold text-muted uppercase tracking-[0.15em]">Problem</h5>
                                                <p className="text-sm text-foreground leading-relaxed font-semibold">
                                                    {signal.problem}
                                                </p>
                                            </div>
                                            <div className="space-y-2 lg:border-l lg:border-border lg:pl-8">
                                                <h5 className="text-[9px] font-bold text-muted uppercase tracking-[0.15em]">Impact</h5>
                                                <p className="text-sm text-muted leading-relaxed">
                                                    {signal.impact}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-8 py-4 border-t border-border bg-surface/50 flex justify-between items-center">
                    <div className="flex gap-4">
                        <button className="flex items-center gap-2 text-[10px] font-bold text-muted hover:text-accent transition-colors">
                            <ExternalLink className="w-3 h-3" />
                            <span>Export Evidence</span>
                        </button>
                    </div>
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-accent text-background text-xs font-bold rounded-lg hover:opacity-90 transition-all shadow-lg shadow-accent/10"
                    >
                        Dismiss Analysis
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
