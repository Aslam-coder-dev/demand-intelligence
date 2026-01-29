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

import { motion } from "framer-motion";
import { Layers, TrendingUp, BarChart3, Loader2, Info } from "lucide-react";

function ClustersContent() {
    const { token } = useAuth();
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [loading, setLoading] = useState(true);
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
            <div className="flex flex-col items-center justify-center py-40">
                <Loader2 className="w-8 h-8 text-accent animate-spin mb-4" />
                <span className="text-muted text-xs font-mono tracking-widest uppercase">Analyzing Global Signal...</span>
            </div>
        );
    }

    return (
        <main className="min-h-full p-6 md:p-10">
            <div className="max-w-7xl mx-auto">
                <header className="mb-16 border-b border-border pb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Demand Patterns</h1>
                    <p className="text-muted text-sm">Aggregated signal clusters across all inputs.</p>
                </header>

                {clusters.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-border rounded-2xl bg-surface/50"
                    >
                        <div className="bg-background p-4 rounded-full border border-border mb-6">
                            <Layers className="w-8 h-8 text-muted" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">No patterns identified yet</h3>
                        <p className="text-sm text-muted max-w-xs text-center">Submit a demand signal to initialize the semantic intelligence engine.</p>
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
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-bold text-accent uppercase tracking-[0.2em]">
                                            {cluster.domain}
                                        </span>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <div className="w-1 h-1 rounded-full bg-muted" />
                                            <span className="text-[10px] font-bold text-muted uppercase tracking-tighter">
                                                {cluster.confidence.replace('_', ' ')}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl font-bold tracking-tight text-foreground leading-none">{cluster.demand_count}</span>
                                            {cluster.is_trending && (
                                                <TrendingUp className="w-4 h-4 text-emerald-500" />
                                            )}
                                        </div>
                                        <span className="text-[10px] font-bold text-muted uppercase tracking-widest mt-1">Total Signals</span>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border border-border bg-background text-muted shadow-sm">
                                        {cluster.demand_type.replace('_', ' ')}
                                    </span>
                                </div>

                                <p className="text-foreground/80 text-sm leading-relaxed font-medium flex-grow mb-8 group-hover:text-foreground transition-colors">
                                    {cluster.summary ? `"${cluster.summary}"` : <span className="italic text-muted font-normal">Synthesizing cluster nodes...</span>}
                                </p>

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setSelectedCluster({ id: cluster.id, summary: cluster.summary || "Unnamed Pattern" })}
                                        className="flex-1 py-2.5 bg-accent text-background rounded-lg text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-accent/10"
                                    >
                                        Inspect Cluster
                                    </button>
                                    <button className="p-2.5 rounded-lg border border-border hover:bg-background transition-colors">
                                        <Info className="w-4 h-4 text-muted" />
                                    </button>
                                </div>

                                <div className="mt-8 pt-4 border-t border-border/50 flex justify-between items-center mt-auto">
                                    <span className="text-[10px] font-bold text-muted/60 tracking-wider">REF: {cluster.id.toString().padStart(3, '0')}</span>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-muted/30 group-hover:bg-accent transition-colors duration-500 shadow-[0_0_8px_rgba(255,255,255,0)] group-hover:shadow-[0_0_8px_rgba(var(--color-accent),0.4)]" />
                                        <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Semantic Match</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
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
