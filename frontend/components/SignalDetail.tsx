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

                // Aggregate sentiments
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-neutral-900 border border-neutral-800 rounded-lg w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-neutral-800 flex justify-between items-start">
                    <div>
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest block mb-1">Pattern Analysis</span>
                        <h3 className="text-xl font-medium text-neutral-100">&quot;{clusterSummary}&quot;</h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-neutral-500 hover:text-neutral-100 transition-colors p-2 hover:bg-neutral-800 rounded"
                    >
                        ✕
                    </button>
                </div>

                {/* Content */}
                <div className="flex-grow overflow-y-auto p-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <div className="w-6 h-6 border-2 border-neutral-800 border-t-neutral-100 rounded-full animate-spin mb-4"></div>
                            <span className="text-neutral-500 text-xs font-mono tracking-widest uppercase">Fetching raw signals...</span>
                        </div>
                    ) : signals.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-neutral-500">No raw signals found for this cluster.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <SentimentBar data={sentimentStats} />

                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-[10px] font-mono text-neutral-600 uppercase tracking-widest">Signal Records</h4>
                            </div>

                            {signals.map((signal) => (
                                <div key={signal.id} className="bg-neutral-950/50 border border-neutral-800/50 p-6 rounded relative group hover:border-neutral-700 transition-colors">
                                    <span className="absolute top-4 right-6 text-[10px] font-mono text-neutral-700 group-hover:text-neutral-500">
                                        ID: {signal.id} • {new Date(signal.created_at).toLocaleDateString()}
                                    </span>

                                    <div className="grid md:grid-cols-3 gap-8">
                                        <div>
                                            <h4 className="text-[10px] font-mono text-neutral-600 uppercase tracking-wider mb-2">Context</h4>
                                            <p className="text-sm text-neutral-400 leading-relaxed italic">&quot;{signal.context}&quot;</p>
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-mono text-neutral-600 uppercase tracking-wider mb-2">Problem</h4>
                                            <p className="text-sm text-neutral-200 leading-relaxed">{signal.problem}</p>
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-mono text-neutral-600 uppercase tracking-wider mb-2">Impact</h4>
                                            <p className="text-sm text-neutral-400 leading-relaxed">{signal.impact}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-neutral-800 bg-neutral-900/50 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-neutral-100 text-neutral-950 text-sm font-medium rounded hover:bg-neutral-300 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
