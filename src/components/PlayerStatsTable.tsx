import React, { useState, useRef } from "react";
import { PlayerStats } from "../types";
import { 
  Zap, AlertTriangle, User, RefreshCw, Edit2, Save, Plus, Trash2, X, 
  Upload, FileDown, Clipboard, Check, Database, Eye, Info
} from "lucide-react";

interface PlayerStatsTableProps {
  players: PlayerStats[];
  highlightIds?: number[];
  onUpdatePlayers?: (updated: PlayerStats[]) => Promise<void> | void;
}

// Fixed example data matching both teams (Japan & Opponent)
const EXAMPLE_JSON_DATA = [
  {
    "player_id": 4,
    "name": "板倉滉 (Ko Itakura)",
    "position": "CB",
    "stamina": 55,
    "sprint_count_last_10min": 15,
    "top_speed": "30.8 km/h",
    "yellow_card": false,
    "injury_risk": "Medium",
    "recommended_minutes_left": 15,
    "bench_replacement": "谷口彰悟",
    "team": "日本"
  },
  {
    "player_id": 6,
    "name": "遠藤航 (Wataru Endo)",
    "position": "DM",
    "stamina": 62,
    "sprint_count_last_10min": 24,
    "top_speed": "29.5 km/h",
    "yellow_card": true,
    "injury_risk": "Low",
    "recommended_minutes_left": 20,
    "bench_replacement": "田中碧",
    "team": "日本"
  },
  {
    "player_id": 2,
    "name": "菅原由勢 (Yukinari Sugawara)",
    "position": "RB",
    "stamina": 45,
    "sprint_count_last_10min": 29,
    "top_speed": "32.1 km/h",
    "yellow_card": false,
    "injury_risk": "High",
    "recommended_minutes_left": 10,
    "bench_replacement": "毎熊晟矢",
    "team": "日本"
  },
  {
    "player_id": 7,
    "name": "三笘薫 (Kaoru Mitoma)",
    "position": "LW",
    "stamina": 78,
    "sprint_count_last_10min": 36,
    "top_speed": "34.2 km/h",
    "yellow_card": false,
    "injury_risk": "Low",
    "recommended_minutes_left": 40,
    "bench_replacement": "前田大然",
    "team": "日本"
  },
  {
    "player_id": 11,
    "name": "アル・ドサリ (Salem Al-Dawsari)",
    "position": "LW",
    "stamina": 82,
    "sprint_count_last_10min": 28,
    "top_speed": "33.8 km/h",
    "yellow_card": false,
    "injury_risk": "Low",
    "recommended_minutes_left": 75,
    "bench_replacement": "アル・ハルビ",
    "team": "対戦相手"
  },
  {
    "player_id": 9,
    "name": "アル・ビラカン (Firas Al-Buraikan)",
    "position": "CF",
    "stamina": 68,
    "sprint_count_last_10min": 21,
    "top_speed": "31.5 km/h",
    "yellow_card": false,
    "injury_risk": "Medium",
    "recommended_minutes_left": 60,
    "bench_replacement": "ラディフ",
    "team": "対戦相手"
  },
  {
    "player_id": 12,
    "name": "アブドゥルハミド (Saud Abdulhamid)",
    "position": "RB",
    "stamina": 85,
    "sprint_count_last_10min": 31,
    "top_speed": "34.5 km/h",
    "yellow_card": false,
    "injury_risk": "Low",
    "recommended_minutes_left": 90,
    "bench_replacement": "-",
    "team": "対戦相手"
  }
];

export default function PlayerStatsTable({ players, highlightIds = [], onUpdatePlayers }: PlayerStatsTableProps) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editPlayers, setEditPlayers] = useState<PlayerStats[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Tabs for displaying players by team
  const [activeTab, setActiveTab] = useState<"all" | "home" | "away">("all");

  // JSON Import UI state
  const [isImportOpen, setIsImportOpen] = useState<boolean>(false);
  const [pastedJson, setPastedJson] = useState<string>("");
  const [importMode, setImportMode] = useState<"overwrite" | "merge">("overwrite");
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to colorize stamina values
  const getStaminaColorClass = (stamina: number) => {
    if (stamina >= 75) return "bg-emerald-500 text-emerald-100";
    if (stamina >= 55) return "bg-amber-500 text-amber-100";
    return "bg-rose-500 text-rose-100";
  };

  const getStaminaBarColor = (stamina: number) => {
    if (stamina >= 75) return "bg-emerald-500";
    if (stamina >= 55) return "bg-amber-500";
    return "bg-rose-500";
  };

  // Helper to colorize injury risk
  const getInjuryRiskBadge = (risk: string) => {
    switch (risk) {
      case "High":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full">
            <AlertTriangle className="w-3 h-3 text-rose-400" />
            極めて高い (High)
          </span>
        );
      case "Medium":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            中程度 (Medium)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
            低リスク (Low)
          </span>
        );
    }
  };

  const handleStartEdit = () => {
    setEditPlayers(JSON.parse(JSON.stringify(players))); // Deep copy
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleFieldChange = (index: number, key: keyof PlayerStats, value: any) => {
    const updated = [...editPlayers];
    updated[index] = {
      ...updated[index],
      [key]: value
    };
    setEditPlayers(updated);
  };

  const handleAddPlayer = () => {
    const nextId = editPlayers.length > 0 ? Math.max(...editPlayers.map(p => p.player_id)) + 1 : 1;
    const newPlayer: PlayerStats = {
      player_id: nextId,
      name: "新規選手 (New Player)",
      position: "CB",
      stamina: 90,
      sprint_count_last_10min: 0,
      top_speed: "31.0 km/h",
      yellow_card: false,
      injury_risk: "Low",
      recommended_minutes_left: 90,
      bench_replacement: "-",
      team: activeTab === "away" ? "対戦相手" : "日本"
    };
    setEditPlayers([...editPlayers, newPlayer]);
  };

  const handleDeletePlayer = (index: number) => {
    const updated = [...editPlayers];
    updated.splice(index, 1);
    setEditPlayers(updated);
  };

  const handleSaveEdit = async () => {
    if (!onUpdatePlayers) return;
    setIsSaving(true);
    try {
      await onUpdatePlayers(editPlayers);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      alert("選手の更新に失敗しました。");
    } finally {
      setIsSaving(false);
    }
  };

  // Filter players dynamically
  const isHomeTeam = (teamName?: string) => {
    if (!teamName) return true; // Default
    const normalized = teamName.toLowerCase();
    return normalized.includes("日本") || normalized.includes("japan") || normalized.includes("home") || normalized.includes("主") || normalized.includes("自");
  };

  const filteredPlayers = players.filter(p => {
    if (activeTab === "all") return true;
    if (activeTab === "home") return isHomeTeam(p.team);
    if (activeTab === "away") return !isHomeTeam(p.team);
    return true;
  });

  // JSON Import Handlers
  const handleCopyExample = () => {
    navigator.clipboard.writeText(JSON.stringify(EXAMPLE_JSON_DATA, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadExample = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(EXAMPLE_JSON_DATA, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "player_import_example.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const validateAndParseJSON = (text: string): PlayerStats[] => {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) {
      throw new Error("JSONのルートは配列形式（[ ... ]）でなければなりません。");
    }
    
    return parsed.map((item: any, idx: number) => {
      if (typeof item !== "object" || item === null) {
        throw new Error(`インデックス ${idx} の要素がオブジェクトではありません。`);
      }
      if (typeof item.player_id !== "number") {
        throw new Error(`インデックス ${idx} (選手名: ${item.name || '名前なし'}) の "player_id"（背番号）は数値で指定してください。`);
      }
      if (!item.name || typeof item.name !== "string") {
        throw new Error(`背番号 ${item.player_id} の "name"（選手名）が入力されていないか、文字列ではありません。`);
      }

      // Populate default fallback values cleanly
      return {
        player_id: item.player_id,
        name: item.name,
        position: typeof item.position === "string" ? item.position : "SUB",
        stamina: typeof item.stamina === "number" ? Math.min(100, Math.max(0, item.stamina)) : 90,
        sprint_count_last_10min: typeof item.sprint_count_last_10min === "number" ? item.sprint_count_last_10min : 0,
        top_speed: typeof item.top_speed === "string" ? item.top_speed : "30.0 km/h",
        yellow_card: typeof item.yellow_card === "boolean" ? item.yellow_card : false,
        injury_risk: ["Low", "Medium", "High"].includes(item.injury_risk) ? item.injury_risk : "Low",
        recommended_minutes_left: typeof item.recommended_minutes_left === "number" ? item.recommended_minutes_left : 90,
        bench_replacement: typeof item.bench_replacement === "string" ? item.bench_replacement : "-",
        team: typeof item.team === "string" ? item.team : "日本"
      };
    });
  };

  const handleImportSubmit = async () => {
    setImportError(null);
    setImportSuccessMsg(null);
    
    if (!pastedJson.trim()) {
      setImportError("JSONテキストを入力するか、ファイルをアップロードしてください。");
      return;
    }

    try {
      const parsedPlayers = validateAndParseJSON(pastedJson);
      if (parsedPlayers.length === 0) {
        setImportError("インポート可能な選手データが含まれていません。");
        return;
      }

      let finalPlayersList: PlayerStats[] = [];

      if (importMode === "overwrite") {
        finalPlayersList = parsedPlayers;
      } else {
        // Merge mode: replace matching player_id, append new ones
        const currentList = [...players];
        parsedPlayers.forEach(newP => {
          const matchIdx = currentList.findIndex(p => p.player_id === newP.player_id);
          if (matchIdx !== -1) {
            currentList[matchIdx] = newP; // Overwrite matching
          } else {
            currentList.push(newP); // Append new
          }
        });
        finalPlayersList = currentList;
      }

      if (onUpdatePlayers) {
        await onUpdatePlayers(finalPlayersList);
        setImportSuccessMsg(`🎉 正常に ${parsedPlayers.length} 名の選手データを${importMode === "overwrite" ? "上書き登録" : "統合更新"}しました！`);
        setPastedJson("");
        setTimeout(() => {
          setIsImportOpen(false);
          setImportSuccessMsg(null);
        }, 2000);
      }
    } catch (err: any) {
      setImportError(err.message || "JSONの解析に失敗しました。フォーマットを確認してください。");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === "string") {
        setPastedJson(result);
        setImportError(null);
        setImportSuccessMsg(`ファイルを読み込みました (${file.name})`);
      }
    };
    reader.onerror = () => {
      setImportError("ファイルの読み込みに失敗しました。");
    };
    reader.readAsText(file);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg overflow-hidden flex flex-col gap-4">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
          <h3 className="text-sm font-semibold text-slate-200">
            出場選手登録＆リアルタイム指標 (Match Lineup & Metrics)
          </h3>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            type="button"
            onClick={() => setIsImportOpen(!isImportOpen)}
            className="text-[11px] bg-slate-850 hover:bg-slate-800 text-sky-400 font-semibold px-2.5 py-1.5 rounded border border-sky-500/30 flex items-center gap-1.5 transition-colors"
          >
            <Database className="w-3.5 h-3.5" />
            JSONインポート
          </button>

          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleAddPlayer}
                className="text-[11px] bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold px-2.5 py-1.5 rounded border border-slate-700 flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                選手を追加
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isSaving}
                className="text-[11px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-2.5 py-1.5 rounded flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {isSaving ? "保存中..." : "保存して反映"}
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-[11px] bg-slate-800 hover:bg-slate-750 text-slate-400 font-semibold px-2.5 py-1.5 rounded border border-slate-705 flex items-center gap-1 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                キャンセル
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleStartEdit}
                className="text-[11px] bg-slate-850 hover:bg-slate-800 text-emerald-400 font-semibold px-3 py-1.5 rounded border border-emerald-500/30 flex items-center gap-1.5 transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                メンバー編集
              </button>
              <span className="text-[11px] text-slate-400 bg-slate-950 px-2 py-1 rounded">
                意思決定補助（監督確認推奨）
              </span>
            </>
          )}
        </div>
      </div>

      {/* JSON IMPORT / EXPORT PANEL (Collapsible) */}
      {isImportOpen && (
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-3.5">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-semibold text-sky-400 flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              JSONインポート・選手登録
            </h4>
            <button 
              onClick={() => setIsImportOpen(false)}
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left side: Instructions & actions */}
            <div className="space-y-3 text-xs text-slate-300">
              <p className="leading-relaxed text-[11px]">
                双方向チーム（自チームおよび相手チーム）のすべての選手データを、JSONファイル、または下記フォームに直接貼り付けて一度に一括インポートできます。
              </p>
              
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded space-y-2">
                <span className="font-semibold text-slate-200 text-[11px] flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-sky-400" />
                  サンプルテンプレート
                </span>
                <p className="text-[10px] text-slate-400">
                  インポート用JSONスキーマ。両チーム分のデータ構成が含まれています。
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopyExample}
                    className="flex-1 py-1 px-2 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded border border-slate-700 flex items-center justify-center gap-1 transition-colors text-[11px]"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Clipboard className="w-3 h-3 text-sky-400" />}
                    {copied ? "コピー完了" : "JSONをコピー"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadExample}
                    className="flex-1 py-1 px-2 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded border border-slate-700 flex items-center justify-center gap-1 transition-colors text-[11px]"
                  >
                    <FileDown className="w-3 h-3 text-sky-400" />
                    例をダウンロード
                  </button>
                </div>
              </div>

              {/* Import Mode Selection */}
              <div className="space-y-2">
                <span className="font-semibold text-slate-200 text-[11px]">登録モード:</span>
                <div className="flex items-center gap-4 text-[11px]">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === "overwrite"}
                      onChange={() => setImportMode("overwrite")}
                      className="accent-sky-500"
                    />
                    <span>既存の選手をすべて上書き</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === "merge"}
                      onChange={() => setImportMode("merge")}
                      className="accent-sky-500"
                    />
                    <span>既存の選手と統合 (背番号基準)</span>
                  </label>
                </div>
              </div>

              {/* Native File Upload button */}
              <div className="space-y-1.5">
                <span className="font-semibold text-slate-200 text-[11px]">ファイルをアップロード:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".json"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="py-1.5 px-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold rounded flex items-center gap-1.5 transition-colors text-[11px]"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    JSONファイルを選択 (.json)
                  </button>
                </div>
              </div>
            </div>

            {/* Right side: Paste text area & submission */}
            <div className="flex flex-col gap-2">
              <span className="font-semibold text-slate-200 text-[11px] flex justify-between items-center">
                <span>JSONコードを入力 / 編集:</span>
                <button
                  type="button"
                  onClick={() => setPastedJson("")}
                  className="text-[10px] text-slate-500 hover:text-slate-300"
                >
                  クリア
                </button>
              </span>
              <textarea
                value={pastedJson}
                onChange={(e) => setPastedJson(e.target.value)}
                placeholder='[&#10;  {&#10;    "player_id": 4,&#10;    "name": "選手名",&#10;    "team": "日本",&#10;    "position": "CB",&#10;    "stamina": 90&#10;  }&#10;]'
                className="w-full flex-1 h-[140px] bg-slate-900 border border-slate-800 rounded p-2 text-[11px] font-mono text-emerald-400 focus:outline-none focus:border-sky-500 leading-normal resize-none"
              />

              {importError && (
                <div className="text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2 rounded">
                  ⚠️ {importError}
                </div>
              )}

              {importSuccessMsg && (
                <div className="text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2 rounded">
                  {importSuccessMsg}
                </div>
              )}

              <button
                type="button"
                onClick={handleImportSubmit}
                className="py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded flex items-center justify-center gap-1.5 transition-colors text-xs"
              >
                <Database className="w-4 h-4" />
                登録を実行して反映する
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FILTER TABS */}
      <div className="flex justify-between items-center gap-2 flex-wrap">
        <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-850">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
              activeTab === "all"
                ? "bg-slate-800 text-slate-100 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            全員 ({players.length} 名)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === "home"
                ? "bg-blue-500/20 text-blue-300 shadow border border-blue-500/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            日本 ({players.filter(p => isHomeTeam(p.team)).length} 名)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("away")}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === "away"
                ? "bg-amber-500/20 text-amber-300 shadow border border-amber-500/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            対戦相手 ({players.filter(p => !isHomeTeam(p.team)).length} 名)
          </button>
        </div>

        {isEditing && (
          <div className="text-[11px] text-emerald-400 bg-slate-950 px-2 py-1 rounded border border-emerald-500/10">
            ⚠️ 編集中のため、タブの表示切替は制限されています
          </div>
        )}
      </div>

      {isEditing && (
        <div className="p-2.5 bg-emerald-500/5 border border-emerald-500/10 rounded-lg text-[11px] text-emerald-300 leading-normal">
          💡 <strong>出場メンバーの編集：</strong>背番号、名前、チーム所属、ポジション、スタミナ等の実際のデータを登録・編集してください。保存するとバックエンドと同期され、<strong>Gemini AIの分析時にこの選手リストを元にツール呼び出し・戦術決定が正しく実行されます。</strong>
        </div>
      )}

      {/* PLAYERS TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300 min-w-[850px]">
          <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-850">
            <tr>
              <th className="py-2.5 px-3 w-[70px]">背番号</th>
              <th className="py-2.5 px-3">選手名</th>
              <th className="py-2.5 px-3 w-[120px]">チーム</th>
              <th className="py-2.5 px-3 w-[130px]">ポジション</th>
              <th className="py-2.5 px-3 w-[150px]">スタミナ状況</th>
              <th className="py-2.5 px-3 w-[110px]">スプリント(10分)</th>
              <th className="py-2.5 px-3 w-[110px]">最高速度</th>
              <th className="py-2.5 px-3 w-[120px]">怪我リスク</th>
              <th className="py-2.5 px-3 w-[70px] text-center">黄牌</th>
              <th className="py-2.5 px-3">交代相手</th>
              {isEditing && <th className="py-2.5 px-3 w-[60px] text-center">操作</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {isEditing ? (
              editPlayers.map((p, idx) => (
                <tr key={p.player_id || idx} className="hover:bg-slate-850/20">
                  <td className="py-2 px-1 text-center">
                    <input
                      type="number"
                      value={p.player_id}
                      onChange={(e) => handleFieldChange(idx, "player_id", Number(e.target.value))}
                      className="w-14 bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center font-mono text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) => handleFieldChange(idx, "name", e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="例: 三笘薫"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <input
                      type="text"
                      value={p.team || ""}
                      onChange={(e) => handleFieldChange(idx, "team", e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="例: 日本"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <input
                      type="text"
                      value={p.position}
                      onChange={(e) => handleFieldChange(idx, "position", e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="例: LW"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={p.stamina}
                        onChange={(e) => handleFieldChange(idx, "stamina", Math.min(100, Math.max(0, Number(e.target.value))))}
                        className="w-14 bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center font-mono text-slate-100 focus:border-emerald-500 focus:outline-none"
                      />
                      <span className="text-[10px] text-slate-400">%</span>
                    </div>
                  </td>
                  <td className="py-2 px-1">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        value={p.sprint_count_last_10min}
                        onChange={(e) => handleFieldChange(idx, "sprint_count_last_10min", Number(e.target.value))}
                        className="w-16 bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center font-mono text-slate-100 focus:border-emerald-500 focus:outline-none"
                      />
                      <span className="text-[10px] text-slate-400">回</span>
                    </div>
                  </td>
                  <td className="py-2 px-1">
                    <input
                      type="text"
                      value={p.top_speed}
                      onChange={(e) => handleFieldChange(idx, "top_speed", e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="例: 32.5 km/h"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <select
                      value={p.injury_risk}
                      onChange={(e) => handleFieldChange(idx, "injury_risk", e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-slate-100 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="Low">Low (低)</option>
                      <option value="Medium">Medium (中)</option>
                      <option value="High">High (高)</option>
                    </select>
                  </td>
                  <td className="py-2 px-1 text-center">
                    <input
                      type="checkbox"
                      checked={p.yellow_card}
                      onChange={(e) => handleFieldChange(idx, "yellow_card", e.target.checked)}
                      className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-emerald-500 accent-emerald-500 focus:ring-0 cursor-pointer"
                    />
                  </td>
                  <td className="py-2 px-1">
                    <input
                      type="text"
                      value={p.bench_replacement}
                      onChange={(e) => handleFieldChange(idx, "bench_replacement", e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="例: 田中碧"
                    />
                  </td>
                  <td className="py-2 px-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeletePlayer(idx)}
                      className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded transition-colors"
                      title="選手を削除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              filteredPlayers.map((p) => {
                const isHighlighted = highlightIds.includes(p.player_id);
                return (
                  <tr
                    key={p.player_id}
                    className={`transition-colors duration-200 hover:bg-slate-850/40 ${
                      isHighlighted ? "bg-red-500/10 border-l-4 border-red-500" : ""
                    }`}
                  >
                    <td className="py-2.5 px-3">
                      <div className="w-6 h-6 rounded-full bg-slate-850 flex items-center justify-center text-slate-300 font-mono text-[10px] font-bold border border-slate-700">
                        {p.player_id}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div>
                        <div className="font-semibold text-slate-200 flex items-center gap-1">
                          {p.name}
                          {isHighlighted && (
                            <span className="text-[9px] bg-red-500/20 text-red-400 px-1.5 rounded uppercase font-bold">
                              分析対象
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      {p.team ? (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          isHomeTeam(p.team)
                            ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                            : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        }`}>
                          {p.team}
                        </span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-[11px] text-slate-400 font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">
                        {p.position}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2 min-w-[100px]">
                        <span className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold ${getStaminaColorClass(p.stamina)}`}>
                          {p.stamina}%
                        </span>
                        <div className="flex-1 bg-slate-850 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${getStaminaBarColor(p.stamina)}`}
                            style={{ width: `${p.stamina}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono">{p.sprint_count_last_10min} 回</td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">{p.top_speed}</td>
                    <td className="py-2.5 px-3">{getInjuryRiskBadge(p.injury_risk)}</td>
                    <td className="py-2.5 px-3 text-center">
                      {p.yellow_card ? (
                        <span className="w-3.5 h-5 bg-yellow-400 border border-yellow-500 rounded shadow-sm inline-block" title="身背黄牌" />
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      {p.bench_replacement !== "-" ? (
                        <div className="flex items-center gap-1 text-[11px] text-sky-400 bg-sky-500/5 px-2 py-0.5 rounded border border-sky-500/10 w-fit">
                          <RefreshCw className="w-3 h-3" />
                          {p.bench_replacement}
                        </div>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      
      {!isEditing && filteredPlayers.length === 0 && (
        <div className="text-center py-8 text-xs text-slate-500 italic bg-slate-950/30 border border-slate-850 rounded-lg">
          このチームに該当する選手が登録されていません。「JSONインポート」または「メンバー編集」より追加してください。
        </div>
      )}
    </div>
  );
}
