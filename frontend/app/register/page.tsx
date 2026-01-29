"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getApiBaseUrl } from "@/utils/api";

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
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-neutral-950 text-neutral-100 selection:bg-neutral-800">
            <div className="max-w-sm w-full">
                <h1 className="text-3xl font-medium tracking-tight mb-8 text-center">Create account.</h1>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    {error && <p className="text-red-500 text-xs text-center">{error}</p>}
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="p-3 bg-neutral-900 border border-neutral-800 rounded text-sm focus:outline-none focus:border-neutral-700 transition-colors"
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="p-3 bg-neutral-900 border border-neutral-800 rounded text-sm focus:outline-none focus:border-neutral-700 transition-colors"
                        required
                    />
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] uppercase tracking-widest text-neutral-600 font-mono">Role</label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="p-3 bg-neutral-900 border border-neutral-800 rounded text-sm focus:outline-none focus:border-neutral-700 transition-colors appearance-none cursor-pointer"
                        >
                            <option value="user">User (Log Signals)</option>
                            <option value="company">Company (View Patterns)</option>
                        </select>
                    </div>
                    <button type="submit" className="mt-4 p-3 bg-neutral-100 text-neutral-950 text-sm font-medium rounded hover:bg-neutral-300 transition-colors duration-200">
                        Sign Up
                    </button>
                    <p className="text-xs text-neutral-500 text-center mt-4">
                        Already have an account? <Link href="/login" className="text-neutral-300 hover:text-neutral-100">Sign In</Link>
                    </p>
                </form>
            </div>
        </main>
    );
}
