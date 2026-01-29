"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getApiBaseUrl } from "@/utils/api";

import { motion } from "framer-motion";
import { UserPlus, Mail, Lock, UserCircle, Briefcase, ArrowRight } from "lucide-react";

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("user");
    const [error, setError] = useState("");
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        try {
            const res = await fetch(`${getApiBaseUrl()}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, role }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Registration failed");
            }

            router.push("/login");
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center p-6 bg-background">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md"
            >
                <div className="bg-surface border border-border rounded-3xl p-8 md:p-10 shadow-2xl shadow-black/20">
                    <div className="flex flex-col items-center mb-10">
                        <div className="w-12 h-12 bg-accent/10 border border-accent/20 rounded-2xl flex items-center justify-center mb-4">
                            <UserPlus className="w-6 h-6 text-accent" />
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">Create your account</h1>
                        <p className="text-muted text-sm mt-2 text-center">Join Fortify to stream and analyze demand signals.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-medium text-center">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-accent transition-colors" />
                                <input
                                    type="email"
                                    placeholder="Work email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-background border border-border rounded-xl pl-11 pr-4 py-3 text-sm font-medium text-foreground focus:ring-2 focus:ring-accent/10 focus:border-accent transition-all outline-none"
                                    required
                                />
                            </div>

                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-accent transition-colors" />
                                <input
                                    type="password"
                                    placeholder="Strong password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-background border border-border rounded-xl pl-11 pr-4 py-3 text-sm font-medium text-foreground focus:ring-2 focus:ring-accent/10 focus:border-accent transition-all outline-none"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-[10px] font-bold text-muted uppercase tracking-widest ml-1">Account Role</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setRole("user")}
                                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all ${role === "user" ? "bg-accent/5 border-accent text-accent shadow-sm" : "bg-background border-border text-muted hover:border-accent/40"}`}
                                    >
                                        <UserCircle className="w-4 h-4" />
                                        User
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setRole("company")}
                                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all ${role === "company" ? "bg-accent/5 border-accent text-accent shadow-sm" : "bg-background border-border text-muted hover:border-accent/40"}`}
                                    >
                                        <Briefcase className="w-4 h-4" />
                                        Company
                                    </button>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full group relative flex items-center justify-center bg-accent text-background py-3.5 rounded-xl text-sm font-bold shadow-xl shadow-accent/10 hover:opacity-95 transition-all mt-4"
                        >
                            Complete Registration
                            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                        </button>

                        <div className="text-center pt-2">
                            <p className="text-xs text-muted">
                                Already member? <Link href="/login" className="text-foreground font-bold hover:underline decoration-accent decoration-2 underline-offset-4">Authenticate</Link>
                            </p>
                        </div>
                    </form>
                </div>

                <p className="text-[10px] text-muted/40 text-center mt-8 uppercase tracking-widest font-mono">
                    Secured by Enterprise Grade Infrastructure
                </p>
            </motion.div>
        </main>
    );
}
