"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <main className="flex min-h-screen flex-col items-center p-8 bg-neutral-950 text-neutral-100 selection:bg-neutral-800">
      {/* Navigation */}
      <nav className="w-full max-w-6xl flex justify-end items-center gap-6 py-4 mb-24">
        {user ? (
          <>
            <span className="text-xs font-mono text-neutral-500 uppercase tracking-widest">
              {user.email} ({user.role})
            </span>
            <button
              onClick={logout}
              className="text-xs font-medium text-neutral-400 hover:text-neutral-100 transition-colors"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="text-xs font-medium text-neutral-400 hover:text-neutral-100 transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="text-xs font-medium text-neutral-400 hover:text-neutral-100 transition-colors">
              Sign Up
            </Link>
          </>
        )}
      </nav>

      <div className="max-w-6xl w-full flex flex-col items-center text-center">
        {/* Headline */}
        <h1 className="text-5xl font-medium tracking-tight mb-6 text-neutral-100">
          Structured demand. No noise.
        </h1>

        {/* Subtext */}
        <p className="text-lg text-neutral-500 max-w-lg mb-16 leading-relaxed">
          Transform raw customer feedback into quantifiable engineering signals.
          <br />
          Stop guessing. Start building.
        </p>

        {/* CTA */}
        <div className="mb-24 flex gap-4">
          {(!user || user.role === "user") && (
            <Link href="/demand/new">
              <button className="px-8 py-3 bg-neutral-100 text-neutral-950 text-sm font-medium rounded hover:bg-neutral-300 transition-colors duration-200">
                Submit Signal
              </button>
            </Link>
          )}
          {user?.role === "company" && (
            <>
              <Link href="/clusters">
                <button className="px-8 py-3 bg-neutral-100 text-neutral-950 text-sm font-medium rounded hover:bg-neutral-300 transition-colors duration-200">
                  Global Clusters
                </button>
              </Link>
              <Link href="/company">
                <button className="px-8 py-3 border border-neutral-800 text-neutral-100 text-sm font-medium rounded hover:bg-neutral-900 transition-colors duration-200">
                  Dashboard
                </button>
              </Link>
            </>
          )}
        </div>

        {/* Value Props */}
        <div className="grid grid-cols-1 md:grid-cols-3 w-full border-t border-neutral-900 pt-12 gap-8 text-left">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-mono text-neutral-600 uppercase tracking-widest">
              01 — Ingest
            </span>
            <p className="text-sm text-neutral-400 leading-normal">
              Capture raw signals from any source without manual triage or bias.
            </p>
          </div>

          <div className="flex flex-col gap-2 relative md:pl-8 md:border-l border-neutral-900">
            <span className="text-xs font-mono text-neutral-600 uppercase tracking-widest">
              02 — Analyse
            </span>
            <p className="text-sm text-neutral-400 leading-normal">
              Automatically cluster signals by semantic similarity and intent.
            </p>
          </div>

          <div className="flex flex-col gap-2 relative md:pl-8 md:border-l border-neutral-900">
            <span className="text-xs font-mono text-neutral-600 uppercase tracking-widest">
              03 — Prioritize
            </span>
            <p className="text-sm text-neutral-400 leading-normal">
              Quantify unmet demand to allocate engineering resources effectively.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
