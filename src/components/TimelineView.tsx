import React from "react";
import { TimelineEvent } from "../types";
import { Clock, HelpCircle, ShieldAlert, Eye } from "lucide-react";

interface TimelineViewProps {
  timeline?: TimelineEvent[];
}

export default function TimelineView({ timeline }: TimelineViewProps) {
  const events = timeline || [];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2">
        <Clock className="w-5 h-5 text-indigo-400" />
        <h3 className="text-sm font-semibold text-slate-200">
          映像分析タイムライン (Tactical Chronology)
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {events.length === 0 ? (
          <div className="text-slate-500 text-xs text-center py-8">
            タイムラインデータがありません。分析を実行してください。
          </div>
        ) : (
          events.map((item, index) => (
            <div key={index} className="relative pl-6 border-l-2 border-indigo-500/30 pb-2">
              {/* Timeline marker */}
              <div className="absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-full bg-indigo-500 border-2 border-slate-900 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-100" />
              </div>

              {/* Timestamp */}
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                  {item.timestamp}
                </span>
                <span className="text-xs font-semibold text-slate-300">
                  {item.event}
                </span>
              </div>

              {/* Issues and evidence cards */}
              <div className="bg-slate-950/50 rounded-lg p-2.5 mt-2 border border-slate-850/60 text-xs space-y-1.5">
                <div className="flex items-start gap-1.5 text-rose-400">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-400">戦術的課題:</span> {item.tactical_issue}
                  </div>
                </div>
                <div className="flex items-start gap-1.5 text-sky-400">
                  <Eye className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-400">映像データ実証:</span> {item.evidence}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
