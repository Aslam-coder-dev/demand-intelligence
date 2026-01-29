"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: ("user" | "company")[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading) {
            if (!user) {
                router.push("/login");
            } else if (allowedRoles && !allowedRoles.includes(user.role)) {
                router.push("/");
            }
        }
    }, [user, isLoading, router, allowedRoles]);

    if (isLoading || !user || (allowedRoles && !allowedRoles.includes(user.role))) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-neutral-100">
                <div className="animate-pulse font-mono text-sm tracking-widest text-neutral-500 uppercase">
                    Authorizing...
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
