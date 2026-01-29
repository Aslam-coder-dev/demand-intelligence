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

import { motion } from "framer-motion";
import { Filter, Search, Zap, Loader2, AlertCircle } from "lucide-react";

function CompanyDashboardContent() {
    const { token } = useAuth();
    const [domain, setDomain] = useState("software");
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [selectedCluster, setSelectedCluster] = useState<{ id: number; summary: string } | null>(null);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 10 },
        show: { opacity: 1, y: 0 }
    };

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
            case 'feature_missing': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
            case 'poor_experience': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
            case 'performance_issue': return 'text-red-500 bg-red-500/10 border-red-500/20';
            case 'reliability_issue': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
            default: return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
        }
    };

    useEffect(() => {
        fetchClusters(domain);
    }, [domain, token]);

    return (
        <main className="min-h-full p-6 md:p-10">
            <div className="max-w-7xl mx-auto">
                <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Company Dashboard</h1>
                        <p className="text-muted text-sm">Actionable patterns derived from quantifiable signals.</p>
                    </div>

                    <div className="flex items-center gap-3 bg-surface p-1.5 rounded-lg border border-border shadow-sm">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-background border border-border rounded-md shadow-sm">
                            <Filter className="w-3.5 h-3.5 text-muted" />
                            <span className="text-xs font-semibold text-muted uppercase tracking-wider">Sector</span>
                        </div>
                        <select
                            value={domain}
                            onChange={(e) => setDomain(e.target.value)}
                            className="bg-transparent border-none focus:ring-0 text-sm font-medium text-foreground px-4 py-1.5 cursor-pointer outline-none"
                        >
                            <option value="software">Software</option>
                            <option value="hardware">Hardware</option>
                        </select>
                    </div>
                </header>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-40">
                        <Loader2 className="w-8 h-8 text-accent animate-spin mb-4" />
                        <span className="text-muted text-xs font-mono tracking-widest uppercase">Analyzing Signal Clusters...</span>
                    </div>
                ) : (
                    <>
                        {clusters.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-border rounded-2xl bg-surface/50 backdrop-blur-sm"
                            >
                                <div className="bg-background p-4 rounded-full border border-border mb-6">
                                    <Search className="w-8 h-8 text-muted" />
                                </div>
                                <h3 className="text-lg font-semibold text-foreground mb-2">
                                    {hasSearched ? "No matching patterns found" : "Ready to analyze"}
                                </h3>
                                <p className="text-sm text-muted max-w-xs text-center">
                                    {hasSearched
                                        ? "We couldn't find any demand clusters matching your specific keywords for this domain."
                                        : "Choose a sector to begin surfacing market signals."}
                                </p>
                            </motion.div>
                        ) : (
                            <motion.div
                                variants={container}
                                initial="hidden"
                                animate="show"
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                            >
                                {clusters.map((cluster) => (
                                    <motion.div
                                        key={cluster.id}
                                        variants={item}
                                        whileHover={{ y: -4, transition: { duration: 0.2 } }}
                                        className="group relative flex flex-col bg-surface border border-border rounded-xl p-6 transition-all hover:shadow-xl hover:shadow-accent/5 hover:border-accent/20"
                                    >
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="flex items-center gap-2">
                                                <div className="p-1.5 rounded-md bg-accent/5 border border-accent/10">
                                                    <Zap className="w-3.5 h-3.5 text-accent" />
                                                </div>
                                                <span className="text-[10px] font-bold text-muted uppercase tracking-[0.2em]">ID — {cluster.id.toString().padStart(3, '0')}</span>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className="text-2xl font-bold tracking-tight text-foreground leading-none">{cluster.demand_count}</span>
                                                <span className="text-[10px] font-bold text-muted uppercase tracking-widest mt-1">Signals</span>
                                            </div>
                                        </div>

                                        <div className="mb-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-sm ${getTypeColor(cluster.demand_type)}`}>
                                                {cluster.demand_type.replace('_', ' ')}
                                            </span>
                                        </div>

                                        <div className="mb-8 flex-grow">
                                            <p className="text-foreground/80 text-sm leading-relaxed font-medium">
                                                {cluster.summary ? `"${cluster.summary}"` : <span className="italic text-muted font-normal">Extracting core signal...</span>}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => setSelectedCluster({ id: cluster.id, summary: cluster.summary || "Unnamed Pattern" })}
                                                className="flex-1 py-2.5 bg-accent text-background rounded-lg text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-accent/10"
                                            >
                                                Review Evidence
                                            </button>
                                            <button className="p-2.5 rounded-lg border border-border hover:bg-background transition-colors">
                                                <AlertCircle className="w-4 h-4 text-muted" />
                                            </button>
                                        </div>

                                        <div className="mt-8 pt-4 border-t border-border/50 flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] anima-pulse" />
                                                <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Active Insight</span>
                                            </div>
                                            <span className="text-[10px] font-medium text-muted/60 lowercase italic">{cluster.domain}</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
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
