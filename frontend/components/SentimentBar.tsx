"use client";

interface SentimentData {
    blocked: number;
    frustrated: number;
    suggestion: number;
    neutral: number;
}

export default function SentimentBar({ data }: { data: SentimentData }) {
    const total = data.blocked + data.frustrated + data.suggestion + data.neutral;

    if (total === 0) return null;

    const getWidth = (count: number) => (count / total) * 100;

    return (
        <div className="w-full mb-8">
            <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Sentiment Distribution</span>
                <span className="text-[10px] font-mono text-neutral-600 uppercase tracking-wider">{total} total signals</span>
            </div>

            <div className="h-1.5 w-full flex bg-neutral-900 rounded-full overflow-hidden border border-neutral-800/50">
                {data.blocked > 0 && (
                    <div
                        style={{ width: `${getWidth(data.blocked)}%` }}
                        className="h-full bg-neutral-100 transition-all duration-500 ease-out"
                        title={`Blocked: ${data.blocked}`}
                    />
                )}
                {data.frustrated > 0 && (
                    <div
                        style={{ width: `${getWidth(data.frustrated)}%` }}
                        className="h-full bg-neutral-500 transition-all duration-500 ease-out"
                        title={`Frustrated: ${data.frustrated}`}
                    />
                )}
                {data.suggestion > 0 && (
                    <div
                        style={{ width: `${getWidth(data.suggestion)}%` }}
                        className="h-full bg-neutral-700 transition-all duration-500 ease-out"
                        title={`Suggestion: ${data.suggestion}`}
                    />
                )}
                {data.neutral > 0 && (
                    <div
                        style={{ width: `${getWidth(data.neutral)}%` }}
                        className="h-full bg-neutral-800 transition-all duration-500 ease-out"
                        title={`Neutral: ${data.neutral}`}
                    />
                )}
            </div>

            <div className="mt-3 flex gap-6">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-neutral-100" />
                    <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight">Blocked</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-neutral-500" />
                    <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight">Frustrated</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-neutral-800" />
                    <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight">Suggestions</span>
                </div>
            </div>
        </div>
    );
}
