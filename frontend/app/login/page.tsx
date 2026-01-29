"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { getApiBaseUrl } from "@/utils/api";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        try {
            const formData = new URLSearchParams();
            formData.append("username", email);
            formData.append("password", password);

            const res = await fetch(`${getApiBaseUrl()}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: formData,
            });

            if (!res.ok) throw new Error("Invalid credentials");

            const { access_token } = await res.json();

            // Fetch user info with token
            const userRes = await fetch(`${getApiBaseUrl()}/me`, {
                headers: { "Authorization": `Bearer ${access_token}` },
            });
            const userData = await userRes.json();

            login(access_token, userData);
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-neutral-950 text-neutral-100 selection:bg-neutral-800">
            <div className="max-w-sm w-full">
                <h1 className="text-3xl font-medium tracking-tight mb-8 text-center">Welcome back.</h1>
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
                    <button type="submit" className="mt-4 p-3 bg-neutral-100 text-neutral-950 text-sm font-medium rounded hover:bg-neutral-300 transition-colors duration-200">
                        Sign In
                    </button>
                    <p className="text-xs text-neutral-500 text-center mt-4">
                        Don't have an account? <Link href="/register" className="text-neutral-300 hover:text-neutral-100">Sign Up</Link>
                    </p>
                </form>
            </div>
        </main>
    );
}
