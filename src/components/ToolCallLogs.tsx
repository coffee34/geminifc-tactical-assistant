import React from "react";
import { ToolCallLog } from "../types";
import { Terminal, ArrowRight, CheckCircle } from "lucide-react";

interface ToolCallLogsProps {
  logs: ToolCallLog[];
}

export default function ToolCallLogs({ logs }: ToolCallLogsProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Terminal className="w-5 h-5 text-sky-400" />
          Gemini 関数呼び出し・データフローログ (AI Tool Invocation Logs)
        </h3>
        <span className="text-[10px] font-mono text-sky-400 bg-sky-950/80 px-2 py-0.5 rounded border border-sky-900/30">
          Agent Status: Connected
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 font-mono text-[11px] pr-1">
        {logs.length === 0 ? (
          <div className="text-slate-500 text-xs text-center py-10">
            関数呼び出しログがありません。ビデオをアップロードするか、プリセット分析を選択すると、Geminiの get_player_stats 呼び出しトレースがここに表示されます。
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="bg-slate-950 border border-slate-850 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                  <CheckCircle className="w-3.5 h-3.5" />
                  API Tool Dispatcher
                </span>
                <span>{log.timestamp}</span>
              </div>

              {/* Method Signature */}
              <div className="bg-slate-900 p-2 rounded border border-slate-800 flex items-center flex-wrap gap-2 text-sky-300">
                <span className="text-indigo-400 font-bold">call</span>
                <span className="text-emerald-400 font-semibold">{log.tool}</span>
                <span className="text-slate-500">(</span>
                <span className="text-amber-300">
                  {JSON.stringify(log.args)}
                </span>
                <span className="text-slate-500">)</span>
              </div>

              {/* Data Arrow Indicator */}
              <div className="flex justify-center text-slate-500">
                <ArrowRight className="w-4 h-4 transform rotate-90" />
              </div>

              {/* Response output */}
              <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800 text-slate-300 overflow-x-auto">
                <div className="text-[10px] text-slate-500 mb-1">// 返されたフィジカルテレメトリの構造化データ</div>
                <pre className="text-[11px] text-slate-300">
                  {JSON.stringify(log.result, null, 2)}
                </pre>
              </div>

              {/* Human-readable translation */}
              <div className="text-[10px] text-slate-400 bg-slate-900 px-2 py-1.5 rounded border border-slate-850">
                ℹ️ <strong className="text-indigo-400">トレース解説:</strong> Geminiは{" "}
                <span className="text-indigo-300 font-bold">
                  {log.args?.playerIds ? log.args.playerIds.join(", ") : "指定"}
                </span>{" "}
                番選手のフィジカル情報を要求しました。返されたデータは以下の通りです：
                {log.result && Array.isArray(log.result) ? (
                  log.result.map((r: any) => `${r.player_id}番 ${r.name} のスタミナは ${r.stamina}%, 怪我リスクは ${r.injury_risk}`).join("、")
                ) : (
                  "返されたデータはありません。"
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
