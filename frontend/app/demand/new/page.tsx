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

    // Product Select State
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
            setSelectedProductName("No existing product");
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
        if (!formData.context || formData.context.length > 120) return false;
        if (!formData.problem || formData.problem.length > 120) return false;
        if (!formData.impact || formData.impact.length > 120) return false;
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

    const CharCount = ({ current, max }: { current: number; max: number }) => (
        <span className={`text-xs font-mono transition-colors ${current > max ? "text-red-500" : current >= max - 10 ? "text-amber-500" : "text-neutral-600"}`}>
            {current}/{max}
        </span>
    );

    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-neutral-950 text-neutral-100">
            <div className="w-full max-w-xl">
                <div className="mb-8">
                    <h2 className="text-xl font-medium tracking-tight text-neutral-100">Submit Signal</h2>
                    <p className="text-sm text-neutral-500 mt-1">Log a raw demand signal for analysis.</p>
                </div>

                {error && (
                    <div className="bg-red-950/30 border border-red-900/50 text-red-200 p-3 rounded mb-6 text-sm flex items-center gap-2">
                        <span className="text-red-500">!</span> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Meta Section */}
                    <div className="space-y-4 p-5 bg-neutral-900/50 border border-neutral-800 rounded-lg">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">Domain</label>
                                <select
                                    name="domain"
                                    value={formData.domain}
                                    onChange={(e) => {
                                        handleChange(e);
                                        // Clear product when domain changes as products belong to domains
                                        setFormData(prev => ({ ...prev, product_id: "", no_product: false }));
                                        setSelectedProductName("");
                                    }}
                                    className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-neutral-600 transition-colors"
                                >
                                    <option value="software">Software</option>
                                    <option value="hardware">Hardware</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">Type</label>
                                <select
                                    name="demand_type"
                                    value={formData.demand_type}
                                    onChange={handleChange}
                                    className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-neutral-600 transition-colors"
                                >
                                    <option value="feature_missing">Feature Missing</option>
                                    <option value="poor_experience">Poor Experience</option>
                                    <option value="performance_issue">Performance Issue</option>
                                    <option value="integration_gap">Integration Gap</option>
                                    <option value="reliability_issue">Reliability Issue</option>
                                </select>
                            </div>
                        </div>

                        <div className="relative" ref={wrapperRef}>
                            <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">Product Target</label>

                            {/* Selected State or Search Input */}
                            <div
                                className={`w-full bg-neutral-950 border rounded px-3 py-2 text-sm flex justify-between items-center cursor-text transition-colors ${isProductOpen ? 'border-neutral-600 ring-1 ring-neutral-800' : 'border-neutral-800 hover:border-neutral-700'}`}
                                onClick={() => setIsProductOpen(true)}
                            >
                                {selectedProductName ? (
                                    <div className="flex items-center gap-2 w-full">
                                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${formData.no_product ? 'bg-neutral-800 text-neutral-400' : 'bg-blue-900/30 text-blue-300'}`}>
                                            {formData.no_product ? 'Generic' : 'ID: ' + formData.product_id}
                                        </span>
                                        <span className="text-neutral-200 font-medium truncate flex-1">{selectedProductName}</span>
                                        <button
                                            type="button"
                                            onClick={clearProduct}
                                            className="text-neutral-500 hover:text-neutral-300 p-1 rounded-full hover:bg-neutral-800"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : (
                                    <input
                                        type="text"
                                        placeholder="Search product..."
                                        value={productSearch}
                                        onChange={(e) => {
                                            setProductSearch(e.target.value);
                                            setIsProductOpen(true);
                                        }}
                                        className="bg-transparent border-none outline-none w-full text-neutral-200 placeholder:text-neutral-600"
                                        onFocus={() => setIsProductOpen(true)}
                                    />
                                )}
                            </div>

                            {/* Dropdown */}
                            {isProductOpen && !selectedProductName && (
                                <div className="absolute top-full left-0 w-full mt-1 bg-neutral-900 border border-neutral-800 rounded shadow-xl z-50 max-h-60 overflow-y-auto divide-y divide-neutral-800/50">
                                    <button
                                        type="button"
                                        onClick={() => handleProductSelect(null, true)}
                                        className="w-full text-left px-4 py-3 text-sm text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200 transition-colors flex items-center justify-between group"
                                    >
                                        <span>No existing product</span>
                                        <span className="text-xs border border-neutral-800 rounded px-1 group-hover:border-neutral-600">Generic</span>
                                    </button>

                                    {filteredProducts.length > 0 ? (
                                        filteredProducts.map(product => (
                                            <button
                                                key={product.id}
                                                type="button"
                                                onClick={() => handleProductSelect(product)}
                                                className="w-full text-left px-4 py-3 text-sm text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
                                            >
                                                {product.name}
                                            </button>
                                        ))
                                    ) : (
                                        <div className="px-4 py-3 text-xs text-neutral-600 italic">
                                            No products found matching &quot;{productSearch}&quot;
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="space-y-6">
                        <div className="relative group">
                            <div className="flex justify-between mb-2">
                                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider">Context</label>
                                <CharCount current={formData.context.length} max={120} />
                            </div>
                            <textarea
                                name="context"
                                value={formData.context}
                                onChange={handleChange}
                                maxLength={120}
                                required
                                className="w-full bg-neutral-900 border border-neutral-800 rounded p-3 text-sm text-neutral-200 h-24 resize-none focus:outline-none focus:border-neutral-600 transition-colors placeholder:text-neutral-700"
                                placeholder="Describe the user's situation or workflow..."
                            />
                        </div>

                        <div className="relative group">
                            <div className="flex justify-between mb-2">
                                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider">Problem</label>
                                <CharCount current={formData.problem.length} max={120} />
                            </div>
                            <textarea
                                name="problem"
                                value={formData.problem}
                                onChange={handleChange}
                                maxLength={120}
                                required
                                className="w-full bg-neutral-900 border border-neutral-800 rounded p-3 text-sm text-neutral-200 h-24 resize-none focus:outline-none focus:border-neutral-600 transition-colors placeholder:text-neutral-700"
                                placeholder="What specific barrier or failure occurred?"
                            />
                        </div>

                        <div className="relative group">
                            <div className="flex justify-between mb-2">
                                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider">Impact</label>
                                <CharCount current={formData.impact.length} max={120} />
                            </div>
                            <textarea
                                name="impact"
                                value={formData.impact}
                                onChange={handleChange}
                                maxLength={120}
                                required
                                className="w-full bg-neutral-900 border border-neutral-800 rounded p-3 text-sm text-neutral-200 h-24 resize-none focus:outline-none focus:border-neutral-600 transition-colors placeholder:text-neutral-700"
                                placeholder="What is the cost or consequence to the user?"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-neutral-900">
                        <button
                            type="submit"
                            disabled={!isValid() || isSubmitting}
                            className="w-full bg-neutral-100 text-neutral-950 py-3 rounded text-sm font-medium hover:bg-white disabled:bg-neutral-800 disabled:text-neutral-500 disabled:cursor-not-allowed transition-all duration-200"
                        >
                            {isSubmitting ? "Submitting Signal..." : "Submit Signal"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default function NewDemandPage() {
    return (
        <ProtectedRoute allowedRoles={["user"]}>
            <DemandForm />
        </ProtectedRoute>
    );
}
