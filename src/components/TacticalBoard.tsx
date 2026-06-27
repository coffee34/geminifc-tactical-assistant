import React from "react";
import { PlayerStats, TacticalBoardElements } from "../types";

interface TacticalBoardProps {
  elements?: TacticalBoardElements;
  players?: PlayerStats[];
  involvedPlayerIds?: number[];
}

// Short name parser for clean representation
const getShortName = (fullName: string) => {
  const cleanName = fullName.split("(")[0].trim();
  // If Japanese, return the family name
  if (cleanName.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/)) {
    return cleanName.length > 2 ? cleanName.substring(0, 2) : cleanName;
  }
  // Western names: e.g. "ヴィクトル・リンデロフ" -> "リンデロフ" -> "リンデ"
  const parts = cleanName.split("・");
  const lastName = parts[parts.length - 1];
  return lastName.length > 4 ? lastName.substring(0, 3) : lastName;
};

// Player coordinates on a 540 x 320 field
// Field is shifted by +35, so left line is at x=35, right line is at x=505. Width = 470.
const getPlayerCoords = (id: number): { x: number; y: number } => {
  const coords: Record<number, { x: number; y: number }> = {
    // --- Japan Starting 11 (Left Side, defending left attacking right) ---
    1: { x: 75, y: 160 },    // Suzuki GK
    2: { x: 145, y: 225 },   // Seko CB (RCB)
    3: { x: 125, y: 160 },   // Itakura CB (CCB)
    4: { x: 145, y: 95 },    // Ito CB (LCB)
    5: { x: 195, y: 275 },   // Sugawara RWB
    6: { x: 215, y: 195 },   // Tanaka CM
    7: { x: 215, y: 125 },   // Kamada CM
    8: { x: 195, y: 45 },    // Nakamura LWB
    9: { x: 285, y: 215 },   // Doan AM (RAM)
    10: { x: 285, y: 105 },  // Maeda AM (LAM)
    11: { x: 360, y: 160 },  // Ueda CF

    // --- Sweden Starting 11 (Right Side, defending right attacking left) ---
    17: { x: 465, y: 160 },  // Zetterstrom GK
    18: { x: 395, y: 95 },   // Lagerbielke CB (LCB)
    19: { x: 415, y: 160 },  // Hien CB (CCB)
    20: { x: 395, y: 225 },  // Lindelof CB (RCB)
    21: { x: 345, y: 275 },  // Bernhardsson RWB
    22: { x: 345, y: 45 },   // Stroud LWB
    23: { x: 325, y: 125 },  // Ayari CM
    24: { x: 325, y: 195 },  // Gudmundsson CB/LWB
    25: { x: 255, y: 215 },  // Elanga RW
    27: { x: 255, y: 105 },  // Isak CF/LW
    26: { x: 180, y: 160 },  // Gyokeres CF

    // --- Japan Bench (Left Sideline Margin) ---
    12: { x: 18, y: 55 },    // Taniguchi CB
    13: { x: 18, y: 105 },   // Ito AM
    14: { x: 18, y: 155 },   // Ogawa CF
    15: { x: 18, y: 205 },   // Nagatomo LWB
    16: { x: 18, y: 255 },   // Watanabe CB

    // --- Sweden Bench (Right Sideline Margin) ---
    28: { x: 522, y: 55 },   // Bergvall CM
    29: { x: 522, y: 105 },  // Sema RWB/LWB
    30: { x: 522, y: 155 },  // Svensson LWB
    31: { x: 522, y: 205 },  // Starfelt CB
    32: { x: 522, y: 255 }   // Nygren AM
  };

  return coords[id] || { x: 270, y: 160 };
};

export default function TacticalBoard({ elements, players = [], involvedPlayerIds = [] }: TacticalBoardProps) {
  const isStandby = !elements;

  const activeElements = elements || {
    vulnerability_zone: "未検出 (待機中)",
    involved_positions: [] as string[],
    arrows: [] as { from_pos: string; to_pos: string; label: string }[]
  };

  // Safe coordinate lookup with fuzzy search across player names/positions/static zones
  const getCoords = (pos: string) => {
    // Clean search text
    const cleanPos = pos.trim().replace(/^(Bench|Bench\s*\(|\()/, "").replace(/\)$/, "").trim();

    // 1. Match by player name/short name
    const foundPlayer = players.find(p => {
      const short = getShortName(p.name);
      return (
        cleanPos.includes(p.name) ||
        p.name.includes(cleanPos) ||
        cleanPos.includes(short) ||
        short.includes(cleanPos)
      );
    });

    if (foundPlayer) {
      return getPlayerCoords(foundPlayer.player_id);
    }

    // 2. Fallback to basic position matching
    const posUpper = cleanPos.toUpperCase();
    if (posUpper === "CB") {
      return getPlayerCoords(3); // Center Back (Itakura)
    } else if (posUpper === "LWB") {
      return getPlayerCoords(8); // Nakamura
    } else if (posUpper === "RWB") {
      return getPlayerCoords(5); // Sugawara
    } else if (posUpper === "AM") {
      return getPlayerCoords(9); // Doan
    } else if (posUpper === "CF") {
      return getPlayerCoords(11); // Ueda

    // 3. Static zones
    } else {
      const staticZones: Record<string, { x: number; y: number }> = {
        "Right Flank": { x: 295, y: 280 },
        "右サイド": { x: 295, y: 280 },
        "Opponent Box": { x: 485, y: 160 },
        "相手エリア": { x: 485, y: 160 },
        "Opponent Left Flank Behind Line": { x: 455, y: 270 },
        "相手左サイド裏": { x: 455, y: 270 },
        "Left Flank Counter Lane": { x: 230, y: 45 },
        "Opponent Left Flank": { x: 345, y: 45 },
        "Right Flank & Vital Area": { x: 280, y: 220 }
      };

      for (const [key, coords] of Object.entries(staticZones)) {
        if (key.toLowerCase().includes(cleanPos.toLowerCase()) || cleanPos.toLowerCase().includes(key.toLowerCase())) {
          return coords;
        }
      }
    }

    return { x: 270, y: 160 };
  };

  // Determine vulnerability zone center
  let vulnCoords = { x: 270, y: 160 };
  const zoneName = activeElements.vulnerability_zone.toLowerCase();
  if (zoneName.includes("right") || zoneName.includes("右")) {
    vulnCoords = { x: 310, y: 240 };
  } else if (zoneName.includes("left") || zoneName.includes("左") || zoneName.includes("counter")) {
    vulnCoords = { x: 310, y: 70 };
  } else if (zoneName.includes("box") || zoneName.includes("ペナルティエリア") || zoneName.includes("エリア")) {
    vulnCoords = { x: 440, y: 160 };
  } else if (zoneName.includes("central") || zoneName.includes("vital")) {
    vulnCoords = { x: 270, y: 160 };
  }

  // Group players by starters vs bench
  const starters = players.filter(p => p.player_id <= 11 || (p.player_id >= 17 && p.player_id <= 27));
  const benched = players.filter(p => (p.player_id >= 12 && p.player_id <= 16) || p.player_id >= 28);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between h-full shadow-lg">
      <div className="flex justify-between items-center mb-2 border-b border-slate-800 pb-2">
        <div className="flex flex-col">
          <h4 className="text-sm font-semibold text-emerald-400 font-sans tracking-tight flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isStandby ? 'bg-slate-600' : 'bg-emerald-500 animate-pulse'}`} />
            AR戦術ボード・リアルタイム分析 (AR Tactical Board)
          </h4>
          <span className="text-[10px] text-slate-400">
            フルピッチ22人連動 + 10人サブ控室表示
          </span>
        </div>
        <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded font-mono border border-slate-700 max-w-[180px] truncate">
          フォーカス：{activeElements.vulnerability_zone}
        </span>
      </div>

      {/* SVG Football Pitch */}
      <div className="relative w-full overflow-hidden flex-1 flex items-center justify-center min-h-[300px] bg-emerald-950/20 rounded-lg border border-slate-850">
        <svg
          viewBox="0 0 540 320"
          className="w-full h-auto max-h-[320px]"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Pitch background */}
          <rect x="35" y="15" width="470" height="290" fill="#0c2d1c" rx="6" />

          {/* Grass stripes */}
          {[...Array(10)].map((_, i) => (
            <rect
              key={i}
              x={35 + (470 / 10) * i}
              y="15"
              width={470 / 20}
              height="290"
              fill="#ffffff"
              fillOpacity="0.04"
            />
          ))}

          {/* Pitch markings */}
          <rect x="35" y="15" width="470" height="290" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.25" />
          
          {/* Halfway line */}
          <line x1="270" y1="15" x2="270" y2="305" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.25" />
          
          {/* Center circle */}
          <circle cx="270" cy="160" r="45" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.25" />
          <circle cx="270" cy="160" r="3" fill="#ffffff" fillOpacity="0.4" />

          {/* Left Goal Area (Japan defense) */}
          <rect x="35" y="90" width="45" height="140" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.25" />
          <rect x="35" y="125" width="15" height="70" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.25" />
          
          {/* Right Goal Area (Sweden defense) */}
          <rect x="460" y="90" width="45" height="140" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.25" />
          <rect x="490" y="125" width="15" height="70" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.25" />

          {/* Goals */}
          <line x1="35" y1="135" x2="35" y2="185" stroke="#3b82f6" strokeWidth="3" strokeOpacity="0.8" />
          <line x1="505" y1="135" x2="505" y2="185" stroke="#facc15" strokeWidth="3" strokeOpacity="0.8" />

          {/* Bench Roster Headers */}
          <text x="18" y="32" fill="#3b82f6" fontSize="7" fontWeight="bold" textAnchor="middle" opacity="0.6">JPN BENCH</text>
          <text x="522" y="32" fill="#facc15" fontSize="7" fontWeight="bold" textAnchor="middle" opacity="0.6">SWE BENCH</text>

          {/* Dynamic Vulnerability Zone Highlight */}
          {!isStandby && (
            <g>
              <circle
                cx={vulnCoords.x}
                cy={vulnCoords.y}
                r="40"
                fill="url(#dangerGradient)"
                className="animate-pulse"
              />
              <circle
                cx={vulnCoords.x}
                cy={vulnCoords.y}
                r="40"
                fill="none"
                stroke="#ef4444"
                strokeWidth="1.5"
                strokeDasharray="4,4"
              />
              <rect
                x={vulnCoords.x - 45}
                y={vulnCoords.y - 54}
                width="90"
                height="13"
                fill="#0f172a"
                rx="2"
                stroke="#ef4444"
                strokeWidth="0.5"
              />
              <text
                x={vulnCoords.x}
                y={vulnCoords.y - 45}
                fill="#f87171"
                fontSize="7.5"
                fontWeight="bold"
                textAnchor="middle"
              >
                ⚠️ 脆弱ゾーン (Vulnerable)
              </text>
            </g>
          )}

          {/* Gradients definitions */}
          <defs>
            <radialGradient id="dangerGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </radialGradient>
            <marker
              id="arrowhead"
              markerWidth="8"
              markerHeight="6"
              refX="6"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill="#38bdf8" />
            </marker>
            <marker
              id="arrowhead-warning"
              markerWidth="8"
              markerHeight="6"
              refX="6"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill="#f59e0b" />
            </marker>
          </defs>

          {/* --- RENDER ALL PLAYERS (22 Starting + 10 Benched) --- */}
          {players.map((player) => {
            const coords = getPlayerCoords(player.player_id);
            const isJapan = player.team === "日本" || player.player_id <= 16;
            const isBench = (player.player_id >= 12 && player.player_id <= 16) || player.player_id >= 28;

            const isInvolved = involvedPlayerIds.includes(player.player_id) || 
              (!isStandby && activeElements.involved_positions.some(p => p.includes(player.position) || player.position.includes(p)));

            // Color determinations
            const baseFill = isJapan ? "#1d4ed8" : "#d97706"; // Rich Blue vs Gold
            const strokeColor = isJapan ? "#60a5fa" : "#fef08a"; // Light Blue vs Soft Yellow
            const textColor = "#ffffff";

            // Stamina level colors
            const staminaColor = player.stamina < 50 ? "#ef4444" : player.stamina < 70 ? "#f59e0b" : "#10b981";

            return (
              <g key={player.player_id} className="transition-all duration-500 cursor-help group">
                {/* 1. Pulsing highlight ring if involved */}
                {isInvolved && (
                  <circle
                    cx={coords.x}
                    cy={coords.y}
                    r="15"
                    fill="none"
                    stroke="#f87171"
                    strokeWidth="2"
                    className="animate-ping"
                    opacity="0.75"
                  />
                )}

                {/* 2. Stamina outer progress ring (only for starters to keep pitch clean, or bench as simple dot) */}
                {!isBench && (
                  <circle
                    cx={coords.x}
                    cy={coords.y}
                    r="12"
                    fill="none"
                    stroke={staminaColor}
                    strokeWidth="1.8"
                    strokeDasharray={`${(player.stamina / 100) * 75} 75`}
                    transform={`rotate(-90 ${coords.x} ${coords.y})`}
                  />
                )}

                {/* 3. Main Player Node */}
                <circle
                  cx={coords.x}
                  cy={coords.y}
                  r={isBench ? "8" : "9.5"}
                  fill={baseFill}
                  stroke={isInvolved ? "#ef4444" : strokeColor}
                  strokeWidth={isInvolved ? "2" : "1.2"}
                />

                {/* 4. Jersey Number / Short Position inside node */}
                <text
                  x={coords.x}
                  y={coords.y + 2.5}
                  fill={textColor}
                  fontSize={isBench ? "6.5" : "7.5"}
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {player.player_id}
                </text>

                {/* 5. Player Name tag hover-overlay and display */}
                <g>
                  {/* Background plate for names */}
                  <rect
                    x={coords.x - 22}
                    y={coords.y + (isBench ? 10 : 13)}
                    width="44"
                    height="10"
                    fill="#0f172a"
                    fillOpacity="0.85"
                    rx="1.5"
                    stroke={staminaColor}
                    strokeWidth="0.5"
                  />
                  <text
                    x={coords.x}
                    y={coords.y + (isBench ? 17.5 : 20.5)}
                    fill="#f1f5f9"
                    fontSize="6"
                    fontWeight="500"
                    textAnchor="middle"
                  >
                    {getShortName(player.name)}
                  </text>
                </g>

                {/* 6. Yellow card badge indicator */}
                {player.yellow_card && (
                  <rect
                    x={coords.x + 5}
                    y={coords.y - 12}
                    width="4"
                    height="6"
                    fill="#eab308"
                    rx="0.5"
                    stroke="#ffffff"
                    strokeWidth="0.3"
                  />
                )}

                {/* 7. Hover tooltip element (pure SVG representation) */}
                <title>
                  {`${player.name} (${player.position})
Team: ${player.team || (isJapan ? "日本" : "スウェーデン")}
Stamina: ${player.stamina}%
Sprints (10m): ${player.sprint_count_last_10min}
Top Speed: ${player.top_speed}
Risk: ${player.injury_risk}`}
                </title>
              </g>
            );
          })}

          {/* --- RENDER TACTICAL ARROWS & TRANSITIONS --- */}
          {!isStandby && activeElements.arrows.map((arrow, idx) => {
            const from = getCoords(arrow.from_pos);
            const to = getCoords(arrow.to_pos);

            const dx = to.x - from.x;
            const dy = to.y - from.y;
            // Calculate a curve offset so arrow doesn't overlap players
            const cx = (from.x + to.x) / 2 - dy * 0.12;
            const cy = (from.y + to.y) / 2 + dx * 0.12;

            const isSubstitution = arrow.label.includes("交代") || arrow.label.includes("換人") || arrow.label.includes("替补") || arrow.label.toLowerCase().includes("sub");
            const strokeColor = isSubstitution ? "#38bdf8" : "#f59e0b";
            const markerId = isSubstitution ? "url(#arrowhead)" : "url(#arrowhead-warning)";

            return (
              <g key={idx}>
                <path
                  d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeDasharray={isSubstitution ? "0" : "3,2"}
                  markerEnd={markerId}
                />
                
                {/* Background tag for arrow label */}
                <rect
                  x={cx - 38}
                  y={cy - 6}
                  width="76"
                  height="12"
                  fill="#090d16"
                  rx="2"
                  opacity="0.9"
                  stroke={strokeColor}
                  strokeWidth="0.6"
                />
                <text
                  x={cx}
                  y={cy + 2.5}
                  fill="#f1f5f9"
                  fontSize="6"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {arrow.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend guide below board */}
      <div className="mt-2 text-[10px] text-slate-400 bg-slate-950/60 p-2 rounded border border-slate-850">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="flex items-center justify-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-700 inline-block border border-blue-400" />
            <span className="font-sans">日本代表選手 (Starters 1-11)</span>
          </div>
          <div className="flex items-center justify-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block border border-yellow-300" />
            <span className="font-sans">スウェーデン選手 (17-27)</span>
          </div>
          <div className="flex items-center justify-center gap-1">
            <span className="w-3.5 h-1 border-b-2 border-emerald-500 inline-block" />
            <span className="font-sans">スタミナリング (物理状態)</span>
          </div>
          <div className="flex items-center justify-center gap-1">
            <span className="w-3.5 h-0.5 bg-sky-400 inline-block" />
            <span className="font-sans">選手交代/動きの連動推奨</span>
          </div>
        </div>
      </div>
    </div>
  );
}
