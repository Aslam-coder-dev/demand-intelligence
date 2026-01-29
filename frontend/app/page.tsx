"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { motion, Variants } from "framer-motion";
import { ArrowRight, BarChart3, Database, Layers } from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.3
      }
    }
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  return (
    <div className="relative isolate overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,var(--color-surface),var(--color-background))]" />
      <div className="absolute inset-y-0 right-1/2 -z-10 mr-16 w-[200%] origin-bottom-left skew-x-[-30deg] bg-background shadow-xl shadow-accent/5 ring-1 ring-border sm:mr-28 lg:mr-32" />

      <div className="mx-auto max-w-7xl px-6 pb-24 pt-10 sm:pb-32 lg:flex lg:px-8 lg:py-40">
        <motion.div
          className="mx-auto max-w-2xl flex-shrink-0 lg:mx-0 lg:max-w-xl lg:pt-8"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={item} className="mt-24 sm:mt-32 lg:mt-16">
            <a href="#" className="inline-flex space-x-6">
              <span className="rounded-full bg-accent/10 px-3 py-1 text-sm font-semibold leading-6 text-accent ring-1 ring-inset ring-accent/20">
                What's new
              </span>
              <span className="inline-flex items-center space-x-2 text-sm font-medium leading-6 text-muted">
                <span>Just shipped v0.1</span>
                <ArrowRight className="h-4 w-4 text-muted" />
              </span>
            </a>
          </motion.div>

          <motion.h1 variants={item} className="mt-10 text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
            Structured demand. <br />
            <span className="text-accent">Zero noise.</span>
          </motion.h1>

          <motion.p variants={item} className="mt-6 text-lg leading-8 text-muted">
            Transform raw customer feedback into quantifiable engineering signals.
            Fortify uses semantic intelligence to cluster demand, so you can stop guessing and start building what matters.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex items-center gap-x-6">
            {(!user || user.role === "user") ? (
              <>
                <Link href="/demand/new" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-background shadow-sm hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-all">
                  Submit Signal
                </Link>
                <Link href="/register" className="text-sm font-semibold leading-6 text-foreground flex items-center gap-1 group">
                  Create Account <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </>
            ) : user.role === "company" ? (
              <>
                <Link href="/company" className="rounded-md bg-accent px-5 py-3 text-sm font-semibold text-background shadow-sm hover:opacity-90 transition-all">
                  Go to Dashboard
                </Link>
                <Link href="/clusters" className="text-sm font-semibold leading-6 text-foreground">
                  View Global Patterns
                </Link>
              </>
            ) : null}
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-16 flex max-w-2xl sm:mt-24 lg:ml-10 lg:mr-0 lg:mt-0 lg:max-w-none lg:flex-none xl:ml-32"
        >
          <div className="max-w-3xl flex-none sm:max-w-5xl lg:max-w-none">
            <div className="-m-2 rounded-xl bg-surface/50 p-2 ring-1 ring-inset ring-border lg:-m-4 lg:rounded-2xl lg:p-4 backdrop-blur-sm">
              <div className="rounded-md bg-background shadow-2xl ring-1 ring-border p-8 min-w-[320px] md:min-w-[480px]">
                <div className="flex items-center gap-2 mb-8">
                  <div className="w-3 h-3 rounded-full bg-red-500/50" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                </div>

                <div className="space-y-6">
                  <div className="h-4 bg-surface rounded w-3/4 animate-pulse" />
                  <div className="grid grid-cols-3 gap-4">
                    <div className="h-24 bg-surface rounded-lg border border-border" />
                    <div className="h-24 bg-surface rounded-lg border border-border" />
                    <div className="h-24 bg-accent/5 rounded-lg border border-accent/20" />
                  </div>
                  <div className="h-4 bg-surface rounded w-1/2 animate-pulse" />
                  <div className="h-32 bg-surface rounded-lg border border-border" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Feature Grid */}
      <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8 bg-surface/30">
        <div className="mx-auto max-w-2xl lg:text-center">
          <h2 className="text-base font-semibold leading-7 text-accent">Intelligent Infrastructure</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything you need to quantify demand
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3 text-center md:text-left">
            <div className="flex flex-col items-center md:items-start">
              <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
                <Database className="h-6 w-6 text-background" />
              </div>
              <dt className="text-base font-semibold leading-7 text-foreground">
                01 — Ingest
              </dt>
              <dd className="mt-1 flex flex-auto flex-col text-base leading-7 text-muted">
                <p className="flex-auto">Capture raw signals from any source without manual triage or bias. One source of truth for all feedback.</p>
              </dd>
            </div>
            <div className="flex flex-col items-center md:items-start">
              <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
                <Layers className="h-6 w-6 text-background" />
              </div>
              <dt className="text-base font-semibold leading-7 text-foreground">
                02 — Analyze
              </dt>
              <dd className="mt-1 flex flex-auto flex-col text-base leading-7 text-muted">
                <p className="flex-auto">Automatically cluster signals by semantic similarity and intent using state-of-the-art embedding models.</p>
              </dd>
            </div>
            <div className="flex flex-col items-center md:items-start">
              <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
                <BarChart3 className="h-6 w-6 text-background" />
              </div>
              <dt className="text-base font-semibold leading-7 text-foreground">
                03 — Prioritize
              </dt>
              <dd className="mt-1 flex flex-auto flex-col text-base leading-7 text-muted">
                <p className="flex-auto">Quantify unmet demand to allocate engineering resources effectively based on actual business impact.</p>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
