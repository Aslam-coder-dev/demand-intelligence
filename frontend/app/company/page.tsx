"use client";

import { useEffect, useState } from "react";

interface Cluster {
    id: number;
    domain: string;
    demand_type: string;
    demand_count: number;
    summary: string | null;
    is_trending?: boolean;
}

import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import SignalDetail from "@/components/SignalDetail";
import { getApiBaseUrl } from "@/utils/api";

function CompanyDashboardContent() {
    const { token } = useAuth();
    const [domain, setDomain] = useState("software");
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [selectedCluster, setSelectedCluster] = useState<{ id: number; summary: string } | null>(null);

    const fetchClusters = (selectedDomain: string) => {
        setLoading(true);
        fetch(`${getApiBaseUrl()}/company/${selectedDomain}`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
            .then((res) => res.json())
            .then((data) => {
                setClusters(data);
                setLoading(false);
                setHasSearched(true);
            })
            .catch((err) => {
                console.error("Failed to fetch company clusters", err);
                setLoading(false);
            });
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'feature_missing': return 'text-emerald-400 bg-emerald-950/30 border-emerald-900/50';
            case 'poor_experience': return 'text-amber-400 bg-amber-950/30 border-amber-900/50';
            case 'performance_issue': return 'text-red-400 bg-red-950/30 border-red-900/50';
            case 'reliability_issue': return 'text-rose-400 bg-rose-950/30 border-rose-900/50';
            default: return 'text-blue-400 bg-blue-950/30 border-blue-900/50';
        }
    };

    useEffect(() => {
        fetchClusters(domain);
    }, [domain, token]);

    return (
        <main className="min-h-screen p-8 bg-neutral-950 text-neutral-100">
            <div className="max-w-6xl mx-auto">
                <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-neutral-900 pb-8">
                    <div>
                        <h1 className="text-3xl font-medium tracking-tight text-neutral-100 mb-2">Company Dashboard</h1>
                        <p className="text-neutral-500">Unmet demands matching your capabilities.</p>
                    </div>

                    <div className="flex items-center gap-3 bg-neutral-900 p-2 rounded border border-neutral-800">
                        <span className="text-xs font-mono text-neutral-500 pl-2 uppercase tracking-wider">Domain</span>
                        <select
                            value={domain}
                            onChange={(e) => setDomain(e.target.value)}
                            className="bg-neutral-950 border border-neutral-800 rounded px-3 py-1 text-sm text-neutral-200 focus:outline-none focus:border-neutral-600 cursor-pointer"
                        >
                            <option value="software">Software</option>
                            <option value="hardware">Hardware</option>
                        </select>
                    </div>
                </header>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32">
                        <div className="w-8 h-8 border-2 border-neutral-800 border-t-neutral-100 rounded-full animate-spin mb-4"></div>
                        <span className="text-neutral-500 text-sm font-mono tracking-widest">ANALYZING SIGNALS...</span>
                    </div>
                ) : (
                    <>
                        {clusters.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-32 border border-dashed border-neutral-900 rounded-lg bg-neutral-950/50">
                                <p className="text-neutral-500 mb-2 font-medium">
                                    {hasSearched ? "No matching patterns." : "Select domain to view."}
                                </p>
                                <p className="text-xs text-neutral-600 font-mono">
                                    {hasSearched ? "Waiting for signals that match company keywords." : "Choose a sector to filter demands."}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                                {clusters.map((cluster) => (
                                    <div key={cluster.id} className="group relative bg-neutral-900 p-6 rounded border border-neutral-800 hover:border-neutral-700 transition-colors duration-300 flex flex-col h-full">

                                        {/* Header */}
                                        <div className="flex justify-between items-start mb-6">
                                            <span className="text-xs font-mono text-neutral-500 uppercase tracking-widest">{cluster.domain}</span>
                                            <div className="flex flex-col items-end gap-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] uppercase text-neutral-600 font-mono tracking-wider">Count</span>
                                                    <span className="text-xl font-medium text-neutral-200">{cluster.demand_count}</span>
                                                </div>
                                                {cluster.is_trending && (
                                                    <span className="text-[10px] uppercase font-mono text-neutral-500 tracking-widest">Trending</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Type Badge */}
                                        <div className="mb-4">
                                            <span className={`inline-block px-2 py-1 rounded text-[10px] font-medium uppercase tracking-wider border ${getTypeColor(cluster.demand_type)}`}>
                                                {cluster.demand_type.replace('_', ' ')}
                                            </span>
                                        </div>

                                        {/* Summary */}
                                        <div className="mb-6 flex-grow">
                                            <p className="text-neutral-400 text-sm leading-relaxed">
                                                {cluster.summary ? `"${cluster.summary}"` : <span className="italic text-neutral-600">Analysis pending...</span>}
                                            </p>
                                        </div>

                                        {/* Action */}
                                        <button
                                            onClick={() => setSelectedCluster({ id: cluster.id, summary: cluster.summary || "Unnamed Pattern" })}
                                            className="mb-8 w-full py-2.5 bg-neutral-100 text-neutral-950 rounded text-xs font-semibold hover:bg-white transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 shadow-lg shadow-black/20"
                                        >
                                            Review Raw Signals
                                        </button>

                                        {/* Footer */}
                                        <div className="flex items-center justify-between pt-4 border-t border-neutral-800 mt-auto">
                                            <span className="text-[10px] text-neutral-600 font-mono">PATTERN_ID: {cluster.id.toString().padStart(3, '0')}</span>
                                            <div className="flex items-center gap-1.5 font-mono text-[9px] text-neutral-600 uppercase">
                                                <span>Live</span>
                                                <div className="w-1.5 h-1.5 rounded-full bg-neutral-100 shadow-[0_0_8px_rgba(255,255,255,0.4)]"></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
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

export default function CompanyDashboard() {
    return (
        <ProtectedRoute allowedRoles={["company"]}>
            <CompanyDashboardContent />
        </ProtectedRoute>
    );
}
