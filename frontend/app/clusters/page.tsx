"use client";

import { useEffect, useState } from "react";

interface Cluster {
    id: number;
    domain: string;
    demand_type: string;
    demand_count: number;
    summary: string | null;
    confidence: "opinion" | "emerging_demand" | "validated_demand";
    is_trending: boolean;
}

import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import SignalDetail from "@/components/SignalDetail";
import { getApiBaseUrl } from "@/utils/api";

function ClustersContent() {
    const { token } = useAuth();
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCluster, setSelectedCluster] = useState<{ id: number; summary: string } | null>(null);

    useEffect(() => {
        fetch(`${getApiBaseUrl()}/clusters`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
            .then((res) => res.json())
            .then((data) => {
                setClusters(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Failed to fetch clusters", err);
                setLoading(false);
            });
    }, [token]);

    if (loading) {
        return (
            <main className="min-h-screen p-12 bg-neutral-950 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-2 border-neutral-800 border-t-neutral-100 rounded-full animate-spin"></div>
                    <span className="text-neutral-500 text-sm font-mono tracking-widest">ANALYZING SIGNAL...</span>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen p-8 bg-neutral-950 text-neutral-100">
            <div className="max-w-6xl mx-auto">
                <header className="mb-16 border-b border-neutral-900 pb-8">
                    <h1 className="text-3xl font-medium tracking-tight text-neutral-100 mb-2">Demand Patterns</h1>
                    <p className="text-neutral-500">Aggregated signal clusters across all inputs.</p>
                </header>

                {clusters.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 border border-dashed border-neutral-900 rounded-lg bg-neutral-950/50">
                        <p className="text-neutral-500 mb-2 font-medium">No signals recorded.</p>
                        <p className="text-xs text-neutral-600 font-mono">Submit a demand to initialize the dataset.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {clusters.map((cluster) => (
                            <div
                                key={cluster.id}
                                className="group relative bg-neutral-900/50 p-6 rounded border border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900 transition-all duration-300 flex flex-col h-full hover:shadow-lg hover:shadow-black/20"
                            >
                                {/* Layout Adjustments for Confidence */}
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-xs font-mono text-neutral-500 uppercase tracking-widest transition-colors group-hover:text-neutral-400">
                                            {cluster.domain}
                                        </span>
                                        <span className="text-[10px] font-mono text-neutral-600 uppercase tracking-tighter">
                                            {cluster.confidence.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] uppercase text-neutral-600 font-mono tracking-wider transition-colors group-hover:text-neutral-500">Signal Vol</span>
                                            <span className="text-xl font-medium text-neutral-200 group-hover:text-white transition-colors">{cluster.demand_count}</span>
                                        </div>
                                        {cluster.is_trending && (
                                            <span className="text-[10px] uppercase font-mono text-neutral-500 tracking-widest">Trending</span>
                                        )}
                                    </div>
                                </div>

                                {/* Type Badge (Simplified to Neutral) */}
                                <div className="mb-4">
                                    <span className="inline-block px-2 py-1 rounded text-[10px] font-medium uppercase tracking-wider border border-neutral-800 bg-neutral-900 text-neutral-400">
                                        {cluster.demand_type.replace('_', ' ')}
                                    </span>
                                </div>

                                {/* Summary */}
                                <p className="text-neutral-400 text-sm leading-relaxed flex-grow mb-6 group-hover:text-neutral-300 transition-colors">
                                    {cluster.summary ? `"${cluster.summary}"` : <span className="italic text-neutral-600">Pattern analysis pending...</span>}
                                </p>

                                {/* Action */}
                                <button
                                    onClick={() => setSelectedCluster({ id: cluster.id, summary: cluster.summary || "Unnamed Pattern" })}
                                    className="mb-8 w-full py-2.5 bg-neutral-100 text-neutral-950 rounded text-xs font-semibold hover:bg-white transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 shadow-lg shadow-black/20"
                                >
                                    Review Raw Signals
                                </button>

                                {/* Footer */}
                                <div className="pt-4 border-t border-neutral-800/50 flex justify-between items-center mt-auto group-hover:border-neutral-800 transition-colors">
                                    <span className="text-[10px] font-mono text-neutral-600 group-hover:text-neutral-500 transition-colors">PATTERN_ID: {cluster.id.toString().padStart(3, '0')}</span>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[9px] font-mono text-neutral-600 uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">Active Signal</span>
                                        <div className="w-1.5 h-1.5 rounded-full bg-neutral-800 group-hover:bg-neutral-100 transition-colors duration-500 shadow-[0_0_8px_rgba(255,255,255,0)] group-hover:shadow-[0_0_8px_rgba(255,255,255,0.4)]"></div>
                                    </div>
                                </div>
                            </div>

                        ))}
                    </div>
                )}
            </div>

            {selectedCluster && (
                <SignalDetail
                    clusterId={selectedCluster.id}
                    clusterSummary={selectedCluster.summary}
                    onClose={() => setSelectedCluster(null)}
                />
            )}
        </main>
    );
}

export default function ClustersPage() {
    return (
        <ProtectedRoute allowedRoles={["company"]}>
            <ClustersContent />
        </ProtectedRoute>
    );
}
