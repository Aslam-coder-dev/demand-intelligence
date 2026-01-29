"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useRouter } from "next/navigation";

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const router = useRouter();

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <nav className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center">
                            <span className="text-xl font-bold tracking-tighter text-accent">FORTIFY</span>
                        </Link>

                        {user && (
                            <div className="hidden md:flex items-center gap-6">
                                <Link href="/demand/new" className="text-sm font-medium text-muted hover:text-foreground transition-colors">Submit Signal</Link>
                                {user.role === 'company' && (
                                    <>
                                        <Link href="/clusters" className="text-sm font-medium text-muted hover:text-foreground transition-colors">Clusters</Link>
                                        <Link href="/company" className="text-sm font-medium text-muted hover:text-foreground transition-colors">Dashboard</Link>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-lg border border-border hover:bg-surface transition-all text-muted hover:text-foreground"
                            title="Toggle Theme"
                        >
                            {theme === 'light' ? '🌙' : '☀️'}
                        </button>

                        {user ? (
                            <div className="flex items-center gap-4 border-l border-border pl-4 ml-2">
                                <div className="hidden sm:flex flex-col items-end">
                                    <span className="text-xs font-medium text-foreground">{user.email}</span>
                                    <span className="text-[10px] font-mono uppercase text-muted tracking-widest">{user.role}</span>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="text-xs font-medium px-3 py-1.5 rounded-md bg-accent text-background hover:opacity-80 transition-opacity"
                                >
                                    Sign Out
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link href="/login" className="text-sm font-medium text-muted hover:text-foreground px-3 py-2">Sign In</Link>
                                <Link href="/register" className="text-sm font-medium px-4 py-2 rounded-lg bg-accent text-background hover:opacity-90 transition-opacity">Get Started</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
