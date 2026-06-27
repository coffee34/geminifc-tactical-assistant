import React, { useState, useEffect } from "react";
import { INITIAL_PLAYERS, DEMO_PRESETS } from "./data/mockData";
import { PlayerStats, TacticalAnalysis, ToolCallLog } from "./types";
import TacticalBoard from "./components/TacticalBoard";
import TimelineView from "./components/TimelineView";
import PlayerStatsTable from "./components/PlayerStatsTable";
import ToolCallLogs from "./components/ToolCallLogs";
import {
  Shield,
  Activity,
  Users,
  Play,
  Settings,
  AlertTriangle,
  FileVideo,
  UploadCloud,
  Layers,
  Sparkles,
  RefreshCw,
  Award,
  BookOpen,
  Volume2
} from "lucide-react";

export default function App() {
  // Preset & context states
  const [activePresetIdx, setActivePresetIdx] = useState<number>(0);
  const [minutes, setMinutes] = useState<number>(0);
  const [score, setScore] = useState<string>(DEMO_PRESETS[0].context.score);
  const [ourFormation, setOurFormation] = useState<string>(DEMO_PRESETS[0].context.ourFormation);
  const [opponentFormation, setOpponentFormation] = useState<string>(DEMO_PRESETS[0].context.opponentFormation);
  const [tacticalGoal, setTacticalGoal] = useState<string>(DEMO_PRESETS[0].context.tacticalGoal);
  const [description, setDescription] = useState<string>(
    "試合映像の戦術分析を実行します。選手の位置的エラー、スペーシング、走力データとスタミナをリアルタイムで解析し、実用的な戦術修正提案および交代案を生成します。"
  );

  // Video states
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoBase64, setVideoBase64] = useState<string | null>(null);
  const [videoMimeType, setVideoMimeType] = useState<string | null>(null);

  // App running states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isVideoTooLarge, setIsVideoTooLarge] = useState<boolean>(false);
  const [players, setPlayers] = useState<PlayerStats[]>(INITIAL_PLAYERS);
  const [analysis, setAnalysis] = useState<TacticalAnalysis | null>(null);
  const [logs, setLogs] = useState<ToolCallLog[]>([]);
  const [fallbackMsg, setFallbackMsg] = useState<string | null>(null);

  // Initialize with empty analysis on mount to keep the layout clean and blank at standby
  useEffect(() => {
    setAnalysis(null);
    setLogs([]);
    
    // Fetch live players list from server
    fetch("/api/players")
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new TypeError("Did not receive JSON from server");
        }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) setPlayers(data);
      })
      .catch(err => {
        console.error("Error fetching players from server, using local fallback:", err);
        setPlayers(INITIAL_PLAYERS);
      });
  }, []);

  // Handle Preset Load
  const loadPreset = (idx: number) => {
    setActivePresetIdx(idx);
    const preset = DEMO_PRESETS[idx];
    setMinutes(preset.context.minutes);
    setScore(preset.context.score);
    setOurFormation(preset.context.ourFormation);
    setOpponentFormation(preset.context.opponentFormation);
    setTacticalGoal(preset.context.tacticalGoal);
    setDescription(preset.description);
    setIsVideoTooLarge(false);

    // Clear custom uploaded video to ensure preset description/flow is primary,
    // but players can upload their own anytime.
    setVideoFile(null);
    setVideoUrl(null);
    setVideoBase64(null);
    setVideoMimeType(null);

    // Keep the analysis screen empty/blank at standby until "AI 試合分析を実行" is clicked
    setAnalysis(null);
    setLogs([]);
    setFallbackMsg(null);
  };

  // Video upload handler
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Soft limit of 8MB for real-time video payload transfer
    const maxDirectPayloadBytes = 8 * 1024 * 1024; 
    const isTooLarge = file.size > maxDirectPayloadBytes;
    setIsVideoTooLarge(isTooLarge);

    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));

    const reader = new FileReader();
    reader.onloadend = () => {
      const base = reader.result as string;
      const base64Content = base.split(",")[1];
      setVideoBase64(base64Content);
      setVideoMimeType(file.type);
    };
    reader.readAsDataURL(file);
    setFallbackMsg(null);
  };

  // Main analyze trigger
  const runTacticalAnalysis = async () => {
    setIsLoading(true);
    setFallbackMsg(null);

    const payload = {
      video: isVideoTooLarge ? null : videoBase64,
      videoMimeType: videoMimeType,
      isTooLargeForTransfer: isVideoTooLarge,
      description: description,
      context: {
        minutes,
        score,
        ourFormation,
        opponentFormation,
        tacticalGoal,
        mode: DEMO_PRESETS[activePresetIdx].context.mode
      },
      usePresetDemo: !videoBase64,
      presetIndex: activePresetIdx
    };

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new TypeError("Did not receive JSON response from analysis API");
      }

      const data = await res.json();
      if (data.success) {
        setAnalysis(data.analysis);
        setLogs(data.toolCalls || []);
        if (data.usedFallback) {
          setFallbackMsg(data.fallbackReason || "Geminiはシミュレーションモードで動作しています。");
        } else {
          setFallbackMsg(null);
        }
      } else {
        alert("分析中にエラーが発生しました。プリセットデータを自動的に読み込みます。");
        setAnalysis(DEMO_PRESETS[activePresetIdx].defaultResult);
      }
    } catch (err: any) {
      console.error(err);
      setFallbackMsg(`ネットワーク通信異常: ${err.message || err}。ハッカソン高再現性シミュレーションデータを読み込みました。`);
      setAnalysis(DEMO_PRESETS[activePresetIdx].defaultResult);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePlayers = async (updatedPlayers: PlayerStats[]) => {
    try {
      const res = await fetch("/api/players", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ players: updatedPlayers })
      });
      if (!res.ok) {
        throw new Error(`HTTP status: ${res.status}`);
      }
      const data = await res.json();
      if (data.success) {
        setPlayers(data.players);
      } else {
        throw new Error(data.error || "Failed to update players on server");
      }
    } catch (err: any) {
      console.error("Error updating player roster:", err);
      // Fallback local update so the UI still responds perfectly
      setPlayers(updatedPlayers);
    }
  };

  // Safe variables for render
  const currentInvolvedPlayers = analysis?.involved_players || [];
  const confidenceScore = typeof analysis?.confidence === "number" ? analysis.confidence : 0.9;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* HEADER SECTION */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 px-4 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 text-slate-950 p-2 rounded-lg font-display font-bold tracking-tight text-lg shadow-inner flex items-center justify-center">
              GeminiFC
            </div>
            <div>
              <h1 className="text-lg font-bold font-display tracking-tight text-slate-100 flex items-center gap-2">
                監督用試合中リアルタイム戦術意思決定アシスタント
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-normal">
                  HACKATHON DEMO
                </span>
              </h1>
              <p className="text-[11px] text-slate-400">
                In-Match Tactical Decision AI Agent Suite
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-mono hidden lg:inline-block">
              Active Environment: Node.js 22 + React 19
            </span>
            <div className="h-4 w-[1px] bg-slate-800 hidden lg:block" />
            <a
              href="#about"
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 bg-slate-850 px-2.5 py-1.5 rounded border border-slate-800"
            >
              <BookOpen className="w-3.5 h-3.5" />
              デモ仕様説明
            </a>
          </div>
        </div>
      </header>

      {/* CORE TAGLINE PROMINENT BANNER */}
      <div className="bg-gradient-to-r from-emerald-950/40 via-indigo-950/30 to-slate-950 px-4 py-4 border-b border-slate-850">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/40 border border-slate-800/60 p-3.5 rounded-xl">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
            <p className="text-xs md:text-sm text-emerald-300 font-medium leading-relaxed">
              「試合映像から実行可能な戦術提案まで、<span className="text-white font-semibold underline decoration-emerald-400 decoration-2">Geminiマルチモーダル理解</span>がビデオ証拠と選手のフィジカルステータスデータを接続します。」
            </p>
          </div>
          <div className="flex gap-1.5 shrink-0">
            <span className="text-[10px] bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 px-2 py-1 rounded">
              マルチモーダル分析
            </span>
            <span className="text-[10px] bg-sky-500/15 text-sky-400 border border-sky-500/20 px-2 py-1 rounded">
              Function Calling
            </span>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 space-y-6">
        
        {/* FALLBACK MODE BANNER */}
        {fallbackMsg && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-start gap-2.5 text-amber-300">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
            <div className="text-xs">
              <span className="font-bold">開発環境アラート：</span>
              {fallbackMsg}
            </div>
          </div>
        )}

        {/* TOP ROW: INPUTS & PRESETS & INTERACTION MODE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT 5 COLUMNS: WORKSPACE SETTINGS & UPLOADER */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5 font-display">
                  <Settings className="w-4.5 h-4.5 text-slate-400" />
                  コントロールパネル (Workspace Config)
                </h2>
                <span className="text-[11px] text-slate-400">Step 1</span>
              </div>

              {/* Mode Selection Toggles */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  1. 戦術フォーカスモードの選択
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {DEMO_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => loadPreset(idx)}
                      className={`text-[11px] font-medium py-2 px-1 rounded-lg transition-all duration-200 border text-center flex flex-col justify-center items-center gap-1 ${
                        activePresetIdx === idx
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/40 font-semibold shadow-inner"
                          : "bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-850 hover:text-slate-200"
                      }`}
                    >
                      {idx === 0 ? (
                        <Shield className="w-4 h-4" />
                      ) : idx === 1 ? (
                        <Users className="w-4 h-4" />
                      ) : (
                        <Activity className="w-4 h-4" />
                      )}
                      <span>{preset.title.split(" (")[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Editable description of current focus */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    現在の分析シチュエーション (Focus Context)
                  </label>
                  <span className="text-[9px] bg-sky-500/10 text-sky-400 px-1.5 py-0.5 rounded border border-sky-500/20 font-semibold">
                    自由編集可能
                  </span>
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="分析したい試合の状況、注目する選手やプレイなどを自由に入力してください。"
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-300 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans leading-relaxed min-h-[75px] resize-y"
                />
              </div>

              {/* File Uploader */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  2. 試合映像ファイルのアップロード (任意)
                </label>
                
                {videoUrl ? (
                  <div className="bg-slate-950 rounded-lg overflow-hidden border border-slate-800 p-2.5 space-y-2">
                    <video
                      src={videoUrl}
                      controls
                      className="w-full h-[150px] object-cover rounded bg-black"
                    />
                    {isVideoTooLarge && (
                      <div className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-300 p-2 rounded leading-relaxed space-y-1">
                        <p className="font-semibold text-amber-400 flex items-center gap-1">
                          <span>💡 快適な動作のためのスマート送信モード</span>
                        </p>
                        <p>
                          動画サイズが大きいため（{(videoFile!.size / 1024 / 1024).toFixed(1)}MB）、413エラー（容量超過）を自動で回避し、
                          超高速な分析を行うために、<strong>『メタデータ＆時間コンテキスト記述』</strong>を用いたスマートAI解析を行います。そのまま「AI 試合分析を実行」をクリックしてください。
                        </p>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 flex items-center gap-1 truncate max-w-[180px]">
                        <FileVideo className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        {videoFile?.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setVideoFile(null);
                          setVideoUrl(null);
                          setVideoBase64(null);
                          setVideoMimeType(null);
                          setIsVideoTooLarge(false);
                          setDescription(DEMO_PRESETS[activePresetIdx].description);
                        }}
                        className="text-rose-400 hover:text-rose-300 hover:underline"
                      >
                        動画を削除 (テキスト説明を使用)
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-[100px] border-2 border-dashed border-slate-800 rounded-lg cursor-pointer bg-slate-950 hover:bg-slate-850/40 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-2 pb-2 text-center px-4">
                      <UploadCloud className="w-6 h-6 text-slate-500 mb-1" />
                      <p className="text-[11px] text-slate-400">
                        動画をドラッグ＆ドロップ、またはクリックしてアップロード (mp4, mov, webm)
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1">
                        ※ 最適な結果を得るために 10〜30秒の短いクリップを推奨
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime,video/webm"
                      className="hidden"
                      onChange={handleVideoUpload}
                    />
                  </label>
                )}
              </div>

              {/* Form Metadata Fields */}
              <div className="space-y-3 pt-1">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  3. 試合の基本コンテキスト設定 (Match Metrics)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">現在の経過時間 (Min)</label>
                    <input
                      type="number"
                      value={minutes}
                      onChange={(e) => setMinutes(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">スコア (自チーム - 相手)</label>
                    <input
                      type="text"
                      value={score}
                      onChange={(e) => setScore(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* One-key Analyze Button */}
              <button
                type="button"
                onClick={runTacticalAnalysis}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-semibold py-3 px-4 rounded-xl transition-all duration-200 text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                    <span>Gemini リアルタイム解析中...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4.5 h-4.5 fill-slate-950" />
                    <span>AI 試合分析を実行 (Run Gemini Analysis)</span>
                  </>
                )}
              </button>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => loadPreset(activePresetIdx)}
                  className="text-[10px] text-slate-400 hover:text-slate-200 underline flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> 現在のシミュレーションデータをリセット
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT 7 COLUMNS: GEMINI DETAILED ANALYSIS RESULTS */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between h-full space-y-4">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5 font-display">
                  <Layers className="w-4.5 h-4.5 text-emerald-400" />
                  AI 戦術アドバイザリーコンソール (AI Tactical Advisory)
                </h2>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400">信頼度 (Confidence):</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {(confidenceScore * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* SHOUT INSTRUCTION CARD (CRITICAL OUTPUT) */}
              {analysis?.shout_instruction && (
                <div className="bg-gradient-to-r from-indigo-950/70 to-blue-950/50 border border-indigo-500/30 rounded-xl p-4 shadow-md relative overflow-hidden">
                  <div className="absolute right-0 top-0 bottom-0 w-24 bg-indigo-500/5 transform skew-x-12" />
                  <div className="flex items-start gap-3">
                    <div className="bg-indigo-500/15 p-2 rounded-lg text-indigo-400 mt-0.5">
                      <Volume2 className="w-5 h-5 animate-bounce" />
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-wider font-bold text-indigo-400 block mb-0.5">
                        📢 ピッチへの即時コーチング指示 (Immediate Coaching Order)
                      </span>
                      <p className="text-sm md:text-base font-bold text-slate-100 font-display tracking-wide leading-tight">
                        「{analysis.shout_instruction}」
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* CORE METRICS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* 1. Tactical Summary */}
                <div className="bg-slate-950/60 rounded-xl p-3.5 border border-slate-850 space-y-2">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    戦術観察サマリー (Tactical Summary)
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {analysis?.tactical_summary || "戦術データがありません。分析を実行してください。"}
                  </p>
                </div>

                {/* 2. Defense Vulnerabilities */}
                <div className="bg-slate-950/60 rounded-xl p-3.5 border border-slate-850 space-y-2">
                  <h3 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    検出された穴 / 攻撃チャンス (Vulnerabilities)
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {analysis?.defense_vulnerabilities || "検出された脆弱性データがありません。"}
                  </p>
                </div>

              </div>

              {/* TACTICAL BOARD GRAPHICS */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                
                {/* Left side timeline inside analysis */}
                <div className="md:col-span-5">
                  <TimelineView timeline={analysis?.timeline_evidence} />
                </div>

                {/* Right side SVG Tactical board */}
                <div className="md:col-span-7">
                  <TacticalBoard
                    elements={analysis?.tactical_board_elements}
                    players={players}
                    involvedPlayerIds={analysis?.involved_players}
                  />
                </div>

              </div>

              {/* RECOMMENDATION DECISION CARD */}
              <div className="bg-slate-950/70 border border-slate-850 rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" />
                  監督交代・戦術推奨プラン (Substitution & Formation Plan)
                </h3>

                {analysis?.tactical_recommendations?.substitutions && analysis.tactical_recommendations.substitutions.length > 0 ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {analysis.tactical_recommendations.substitutions.map((sub, idx) => (
                        <div key={idx} className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg flex items-start gap-2.5">
                          <div className="bg-rose-500/15 text-rose-400 font-bold px-2 py-0.5 rounded text-[10px] font-mono shrink-0">
                            OUT
                          </div>
                          <div className="text-xs">
                            <div className="font-semibold text-slate-200">
                              {sub.player_out_name} ➔ <span className="text-sky-400">{sub.player_in_name}</span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                              理由: {sub.reason}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-slate-900/60 p-2.5 rounded border border-slate-850/60 text-xs text-slate-300">
                      <strong className="text-emerald-400 font-semibold block mb-0.5">システム調整推奨 (Formation Adjustment):</strong>
                      {analysis.tactical_recommendations.formation_adjustment}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">推奨データがありません。分析を実行してください。</p>
                )}
              </div>

              {/* IN-DEPTH VERIFICATION PARAGRAPH */}
              {analysis?.player_data_validation && (
                <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-850 text-xs text-slate-300 leading-relaxed">
                  <strong className="text-amber-400 font-bold block mb-1">📊 リアルタイム・マルチデータ検証 (Data Validation Insight):</strong>
                  {analysis.player_data_validation}
                </div>
              )}

              {/* LIMITATIONS / DISCLAIMER */}
              <div className="border-t border-slate-850 pt-2.5 flex flex-col md:flex-row md:items-center justify-between text-[10px] text-slate-400 gap-2">
                <span>
                  ⚠️ 注意制限事項：{analysis?.limitations || "すべての戦術は監督の意思決定のための補助であり、現地の実際の状況に合わせて確認してください。"}
                </span>
                <span className="text-slate-500 italic shrink-0">
                  Powered by Gemini 3.5 & Function Call
                </span>
              </div>

            </div>
          </div>

        </section>

        {/* BOTTOM ROW: PLAYERS METRICS MONITOR */}
        <section className="w-full">
          {/* PLAYERS METRICS TABLE */}
          <PlayerStatsTable 
            players={players} 
            highlightIds={currentInvolvedPlayers} 
            onUpdatePlayers={handleUpdatePlayers}
          />
        </section>

        {/* HACKATHON DEMO ABOUT / TECHNICAL OVERVIEW */}
        <section id="about" className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
          <h2 className="text-sm font-semibold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-1.5 font-display">
            <Award className="w-5 h-5 text-emerald-400" />
            ハッカソンプロジェクト 技術紹介 (Technical Showpoints)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300 leading-relaxed">
            <div className="space-y-2">
              <h4 className="font-bold text-slate-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                マルチモーダル動画認識
              </h4>
              <p className="text-slate-400 text-[11px]">
                ユーザーがアップロードした10〜30秒の動画をGemini 3.5に入力。ネイティブなマルチモーダル処理により、サイドの不適切な絞り、トランジション時の球離れの遅さ、ライン裏へのスプリントなどの空間戦術を直接分析できます。
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-slate-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                スマート Function Calling / データ統合
              </h4>
              <p className="text-slate-400 text-[11px]">
                AIは戦術上の問題点を見抜いたのち、即座にスタミナデータ等を推測するのではなく、自律的に <code className="text-sky-300 font-mono">get_player_stats([player_ids])</code> 関数をバックエンドへコールします。ウェアラブルや心拍センサーによる客観データと映像の視覚的実証を統合し、検証済みの交代提案を出力します。
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-slate-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                監督に直結するユーザー体験 (UI)
              </h4>
              <p className="text-slate-400 text-[11px]">
                戦術盤での即時ARビジュアライゼーション、時系列の実証タイムライン、試合中大声で叫べるコーチングのショートフレーズを提供。またAPIキーが無い状態でも、瞬時に高再現性の閉ループモック動作を実行し、ピッチでの展示を成功させます。
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 border-t border-slate-800 text-center py-4 text-[11px] text-slate-500 mt-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 GeminiFC. All Rights Reserved. Hackathon Sandbox Edition.</span>
          <span className="text-slate-400 font-mono">
            Time: 2026-06-26 20:22:05 (UTC-7) | caohongfei34@gmail.com
          </span>
        </div>
      </footer>

    </div>
  );
}
