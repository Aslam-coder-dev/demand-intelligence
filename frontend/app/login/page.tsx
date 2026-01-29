"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { getApiBaseUrl } from "@/utils/api";

import { motion } from "framer-motion";
import { LogIn, Mail, Lock, CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const formData = new URLSearchParams();
            formData.append("username", email);
            formData.append("password", password);

            const res = await fetch(`${getApiBaseUrl()}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: formData,
            });

            if (!res.ok) throw new Error("Invalid credentials provided.");

            const { access_token } = await res.json();

            const userRes = await fetch(`${getApiBaseUrl()}/me`, {
                headers: { "Authorization": `Bearer ${access_token}` },
            });
            const userData = await userRes.json();

            login(access_token, userData);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center p-6 bg-background">
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-md"
            >
                <div className="bg-surface border border-border rounded-3xl p-8 md:p-10 shadow-2xl shadow-black/20 overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-accent/20">
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={loading ? { x: "100%" } : { x: "-100%" }}
                            transition={loading ? { repeat: Infinity, duration: 1, ease: "linear" } : {}}
                            className="w-full h-full bg-accent"
                        />
                    </div>

                    <div className="flex flex-col items-center mb-10">
                        <div className="w-12 h-12 bg-accent/10 border border-accent/20 rounded-2xl flex items-center justify-center mb-4">
                            <LogIn className="w-6 h-6 text-accent" />
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h1>
                        <p className="text-muted text-sm mt-2 text-center">Enter your credentials to access the platform.</p>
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
                                    placeholder="Email address"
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
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-background border border-border rounded-xl pl-11 pr-4 py-3 text-sm font-medium text-foreground focus:ring-2 focus:ring-accent/10 focus:border-accent transition-all outline-none"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !email || !password}
                            className="w-full group relative flex items-center justify-center bg-accent text-background py-3.5 rounded-xl text-sm font-bold shadow-xl shadow-accent/10 hover:opacity-95 disabled:bg-surface disabled:text-muted disabled:shadow-none disabled:cursor-not-allowed transition-all mt-4"
                        >
                            {loading ? "Authenticating..." : "Sign into workspace"}
                            {!loading && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
                        </button>

                        <div className="text-center pt-2">
                            <p className="text-xs text-muted">
                                New here? <Link href="/register" className="text-foreground font-bold hover:underline decoration-accent decoration-2 underline-offset-4">Register account</Link>
                            </p>
                        </div>
                    </form>
                </div>

                <div className="mt-8 flex items-center justify-center gap-6 opacity-40 grayscale group-hover:grayscale-0 transition-all">
                    <div className="flex items-center gap-1.5 grayscale opacity-60">
                        <ShieldCheck className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest font-mono">SOC2 Type II</span>
                    </div>
                </div>
            </motion.div>
        </main>
    );
}
