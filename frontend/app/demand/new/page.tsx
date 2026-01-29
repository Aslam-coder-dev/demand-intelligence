"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getApiBaseUrl } from "@/utils/api";

// Mock Data (simulating a product fetch)
const MOCK_PRODUCTS = [
    { id: 1, name: "Supersonic Widget", domain: "hardware" },
    { id: 2, name: "HyperFlow API", domain: "software" },
    { id: 3, name: "MegaBase", domain: "software" },
    { id: 4, name: "Lumina Interface", domain: "software" },
    { id: 5, name: "Quantum Analytics", domain: "software" },
    { id: 6, name: "NanoSensor X1", domain: "hardware" },
];

import { motion, AnimatePresence } from "framer-motion";
import { Send, Search, Check, ChevronDown, Package, HelpCircle, AlertCircle, X, Info, Activity } from "lucide-react";

function DemandForm() {
    const router = useRouter();
    const { token } = useAuth();
    const [formData, setFormData] = useState({
        domain: "software",
        product_id: "" as string | number,
        no_product: false,
        demand_type: "feature_missing",
        context: "",
        problem: "",
        impact: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [productSearch, setProductSearch] = useState("");
    const [isProductOpen, setIsProductOpen] = useState(false);
    const [selectedProductName, setSelectedProductName] = useState("");
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsProductOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleProductSelect = (product: { id: number; name: string } | null, isNoProduct: boolean = false) => {
        if (isNoProduct) {
            setFormData(prev => ({ ...prev, no_product: true, product_id: "" }));
            setSelectedProductName("Generic / No target");
            setProductSearch("");
        } else if (product) {
            setFormData(prev => ({ ...prev, no_product: false, product_id: product.id }));
            setSelectedProductName(product.name);
            setProductSearch("");
        }
        setIsProductOpen(false);
    };

    const clearProduct = (e: React.MouseEvent) => {
        e.stopPropagation();
        setFormData(prev => ({ ...prev, no_product: false, product_id: "" }));
        setSelectedProductName("");
        setProductSearch("");
    };

    const filteredProducts = MOCK_PRODUCTS.filter(p =>
        p.name.toLowerCase().includes(productSearch.toLowerCase()) &&
        p.domain === formData.domain
    );

    const isValid = () => {
        if (!formData.context || !formData.problem || !formData.impact) return false;
        if (!formData.no_product && !formData.product_id) return false;
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid()) return;

        setIsSubmitting(true);
        setError("");

        try {
            const payload = {
                domain: formData.domain,
                product_id: formData.no_product ? null : Number(formData.product_id),
                demand_type: formData.demand_type,
                context: formData.context,
                problem: formData.problem,
                impact: formData.impact,
            };

            const res = await fetch(`${getApiBaseUrl()}/demand`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Failed to submit");
            }

            router.push("/?submitted=true");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="min-h-full py-12 px-6 md:px-10 flex flex-col items-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl"
            >
                <div className="mb-10 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-bold uppercase tracking-widest mb-4">
                        <Send className="w-3 h-3" />
                        Signal Ingression
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Log New Demand</h2>
                    <p className="text-muted text-sm mt-2">Capture raw requirements to surface patterns.</p>
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-8 text-sm flex items-center gap-3"
                    >
                        <AlertCircle className="w-4 h-4" />
                        <span className="font-medium">{error}</span>
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Meta Section */}
                    <div className="p-6 bg-surface border border-border rounded-2xl shadow-sm space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-[10px] font-bold text-muted uppercase tracking-widest mb-2.5 ml-1">Domain Context</label>
                                <select
                                    name="domain"
                                    value={formData.domain}
                                    onChange={(e) => {
                                        handleChange(e);
                                        setFormData(prev => ({ ...prev, product_id: "", no_product: false }));
                                        setSelectedProductName("");
                                    }}
                                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm font-medium text-foreground focus:ring-2 focus:ring-accent/10 focus:border-accent transition-all outline-none"
                                >
                                    <option value="software">Software Engineering</option>
                                    <option value="hardware">Hardware Systems</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-muted uppercase tracking-widest mb-2.5 ml-1">Demand Type</label>
                                <select
                                    name="demand_type"
                                    value={formData.demand_type}
                                    onChange={handleChange}
                                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm font-medium text-foreground focus:ring-2 focus:ring-accent/10 focus:border-accent transition-all outline-none"
                                >
                                    <option value="feature_missing">Feature Missing</option>
                                    <option value="poor_experience">Poor UX Experience</option>
                                    <option value="performance_issue">Performance Deficit</option>
                                    <option value="integration_gap">Integration Gap</option>
                                    <option value="reliability_issue">Reliability Issue</option>
                                </select>
                            </div>
                        </div>

                        <div className="relative" ref={wrapperRef}>
                            <label className="block text-[10px] font-bold text-muted uppercase tracking-widest mb-2.5 ml-1">Target Infrastructure</label>

                            <div
                                className={`group w-full bg-background border rounded-xl px-4 py-2.5 text-sm flex justify-between items-center cursor-text transition-all ${isProductOpen ? 'ring-2 ring-accent/10 border-accent shadowed' : 'border-border hover:border-accent/40'}`}
                                onClick={() => setIsProductOpen(true)}
                            >
                                <div className="flex items-center gap-3 w-full overflow-hidden">
                                    <Package className={`w-4 h-4 ${selectedProductName ? 'text-accent' : 'text-muted'}`} />
                                    {selectedProductName ? (
                                        <div className="flex items-center gap-2 w-full truncate">
                                            <span className="text-foreground font-semibold truncate">{selectedProductName}</span>
                                            {!formData.no_product && (
                                                <span className="text-[9px] font-bold text-muted uppercase tracking-tighter bg-surface px-1.5 py-0.5 rounded border border-border">ID {formData.product_id}</span>
                                            )}
                                        </div>
                                    ) : (
                                        <input
                                            type="text"
                                            placeholder="Search available products..."
                                            value={productSearch}
                                            onChange={(e) => {
                                                setProductSearch(e.target.value);
                                                setIsProductOpen(true);
                                            }}
                                            className="bg-transparent border-none outline-none w-full text-foreground placeholder:text-muted/60 font-medium"
                                            onFocus={() => setIsProductOpen(true)}
                                        />
                                    )}
                                </div>

                                {selectedProductName ? (
                                    <button
                                        type="button"
                                        onClick={clearProduct}
                                        className="p-1 rounded-md hover:bg-surface text-muted hover:text-red-500 transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                ) : (
                                    <ChevronDown className={`w-4 h-4 text-muted transition-transform ${isProductOpen ? 'rotate-180' : ''}`} />
                                )}
                            </div>

                            <AnimatePresence>
                                {isProductOpen && !selectedProductName && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 5 }}
                                        className="absolute top-full left-0 w-full mt-2 bg-background border border-border rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-border/50"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => handleProductSelect(null, true)}
                                            className="w-full text-left px-4 py-3 text-sm text-foreground hover:bg-surface transition-all flex items-center justify-between group"
                                        >
                                            <div className="flex items-center gap-2">
                                                <HelpCircle className="w-3.5 h-3.5 text-muted group-hover:text-accent" />
                                                <span className="font-medium">No specific product target</span>
                                            </div>
                                            <span className="text-[9px] font-bold text-muted uppercase tracking-widest border border-border rounded px-1.5 py-0.5 group-hover:bg-background transition-colors">Generic</span>
                                        </button>

                                        <div className="max-h-48 overflow-y-auto">
                                            {filteredProducts.length > 0 ? (
                                                filteredProducts.map(product => (
                                                    <button
                                                        key={product.id}
                                                        type="button"
                                                        onClick={() => handleProductSelect(product)}
                                                        className="w-full text-left px-5 py-3 text-sm text-muted hover:text-foreground hover:bg-surface transition-all flex items-center justify-between group"
                                                    >
                                                        <span className="font-medium">{product.name}</span>
                                                        <Check className="w-3.5 h-3.5 text-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="px-5 py-4 text-xs text-muted/60 italic flex items-center gap-2">
                                                    <Info className="w-3.5 h-3.5" />
                                                    No matches for &quot;{productSearch}&quot;
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="grid grid-cols-1 gap-6">
                        <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-muted uppercase tracking-widest ml-1">Workflow Context</label>
                            <textarea
                                name="context"
                                value={formData.context}
                                onChange={handleChange}
                                required
                                className="w-full bg-surface border border-border rounded-2xl p-4 text-sm font-medium text-foreground h-28 resize-none focus:ring-2 focus:ring-accent/10 focus:border-accent transition-all outline-none placeholder:text-muted/40"
                                placeholder="Describe the current environment or specific user journey..."
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-muted uppercase tracking-widest ml-1">Observed Problem</label>
                            <textarea
                                name="problem"
                                value={formData.problem}
                                onChange={handleChange}
                                required
                                className="w-full bg-surface border border-border rounded-2xl p-4 text-sm font-medium text-foreground h-28 resize-none focus:ring-2 focus:ring-accent/10 focus:border-accent transition-all outline-none placeholder:text-muted/40"
                                placeholder="What exact failure or friction point was encountered?"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-muted uppercase tracking-widest ml-1">Business Impact</label>
                            <textarea
                                name="impact"
                                value={formData.impact}
                                onChange={handleChange}
                                required
                                className="w-full bg-surface border border-border rounded-2xl p-4 text-sm font-medium text-foreground h-28 resize-none focus:ring-2 focus:ring-accent/10 focus:border-accent transition-all outline-none placeholder:text-muted/40"
                                placeholder="Quantify the cost, risk, or friction for the customer..."
                            />
                        </div>
                    </div>

                    <div className="pt-8 mb-20 text-center">
                        <button
                            type="submit"
                            disabled={!isValid() || isSubmitting}
                            className="w-full max-w-xs mx-auto flex items-center justify-center gap-2 bg-accent text-background py-4 rounded-xl text-sm font-bold shadow-xl shadow-accent/20 hover:opacity-90 disabled:bg-surface disabled:text-muted disabled:shadow-none disabled:cursor-not-allowed transition-all"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Transmitting Signal...</span>
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4" />
                                    <span>Submit Signal for Analysis</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </motion.div>
        </main>
    );
}

const Loader2 = ({ className }: { className?: string }) => (
    <Activity className={`${className} animate-pulse`} />
);

export default function NewDemandPage() {
    return (
        <ProtectedRoute allowedRoles={["user"]}>
            <DemandForm />
        </ProtectedRoute>
    );
}
