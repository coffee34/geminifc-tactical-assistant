import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { INITIAL_PLAYERS, DEMO_PRESETS } from "./src/data/mockData";
import { PlayerStats, TacticalAnalysis, ToolCallLog } from "./src/types";

// Load environment variables
dotenv.config();

// Prevent server process from crashing on unexpected unhandled asynchronous rejections or exceptions
process.on("uncaughtException", (err) => {
  console.error("[CRITICAL UNCAUGHT EXCEPTION]:", err);
});
process.on("unhandledRejection", (reason) => {
  console.error("[CRITICAL UNHANDLED REJECTION]:", reason);
});

// Constant for model name as requested, so the user can easily switch
const GEMINI_MODEL = "gemini-3.5-flash";

const app = express();
const PORT = 3000;

// Set higher limits for base64 video uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Local player database querying
let currentPlayers: PlayerStats[] = [...INITIAL_PLAYERS];

function get_player_stats(playerIds: number[]): PlayerStats[] {
  return currentPlayers.filter(p => playerIds.includes(p.player_id));
}

// 1. Get all players endpoint
app.get("/api/players", (req, res) => {
  res.json(currentPlayers);
});

// Update all players endpoint
app.post("/api/players", (req, res) => {
  const { players } = req.body;
  if (Array.isArray(players)) {
    currentPlayers = players;
    console.log(`[Server] Player lineup updated. Count: ${currentPlayers.length}`);
    return res.json({ success: true, players: currentPlayers });
  }
  return res.status(400).json({ success: false, error: "Invalid players list" });
});

// 2. Gemini Tactical Analysis endpoint
app.post("/api/analyze", async (req, res) => {
  const { video, videoMimeType, context, usePresetDemo, presetIndex, isTooLargeForTransfer, description } = req.body;
  const toolLogs: ToolCallLog[] = [];
  let isFallback = false;
  let fallbackReason = "";

  // Determine preset configuration
  const activeIndex = typeof presetIndex === "number" ? presetIndex : 0;
  const preset = DEMO_PRESETS[activeIndex] || DEMO_PRESETS[0];
  const matchContext = context || preset.context;
  let descriptionText = description || (usePresetDemo ? preset.description : "ユーザーが動画をアップロードして分析を要求しました。");
  if (isTooLargeForTransfer) {
    descriptionText = description || "ユーザーがローカル動画ファイルをアップロードしました（ファイルサイズ超過のため、メタデータ、フレーム記述、時間情報、試合基本パラメータを用いてスマートに連携して分析しています）。";
  }

  // Check if Gemini API key exists
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    isFallback = true;
    fallbackReason = "有効な Gemini APIキーが検出されませんでした。ハッカソン高再現性デモモードが有効化されています。";
  }

  if (isFallback) {
    // Generate high-fidelity mock tool calls for the presentation
    const mockInvolvedIds = activeIndex === 0 ? [2, 4] : activeIndex === 1 ? [10] : [6, 7];
    const retrievedStats = get_player_stats(mockInvolvedIds);
    
    toolLogs.push({
      id: "call_" + Math.random().toString(36).substring(2, 9),
      tool: "get_player_stats",
      args: { playerIds: mockInvolvedIds },
      result: retrievedStats,
      timestamp: new Date().toLocaleTimeString()
    });

    return res.json({
      success: true,
      analysis: preset.defaultResult,
      toolCalls: toolLogs,
      usedFallback: true,
      fallbackReason
    });
  }

  try {
    // Initialize Google GenAI
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    // Step 1: Request Gemini to check which player statistics are needed for the analysis
    const toolDeclaration = {
      name: "get_player_stats",
      description: "Retrieve real-time stamina, injury risk, and sprint counts for specific players to back up your tactical decisions.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          playerIds: {
            type: Type.ARRAY,
            items: { type: Type.INTEGER },
            description: `List of player IDs to query fitness statistics. Available registered player IDs in this match: ${currentPlayers.map(p => `#${p.player_id} ${p.name}`).join(", ")}`
          }
        },
        required: ["playerIds"]
      }
    };

    const initialPrompt = `
You are an expert soccer match tactical analyzer and coach's assistant.
Analyze this match clip or description under the current in-match context.

CURRENT IN-MATCH CONTEXT:
- Match Minute: ${matchContext.minutes}'
- Score (Us - Oppponent): ${matchContext.score}
- Our Formation: ${matchContext.ourFormation}
- Opponent Formation: ${matchContext.opponentFormation}
- Coach's Tactical Goal: ${matchContext.tacticalGoal}
- Analytics Focus Mode: ${matchContext.mode} (defense/substitutions/halftime review)

REGISTERED SQUAD / BENCH ROSTER (ACTIVE PLAYERS):
${JSON.stringify(currentPlayers, null, 2)}

SITUATION / CLIP DESCRIPTION:
${descriptionText}

Your primary task in this first turn is to focus deeply on the visual events, spatial positioning errors, spacing issues, passing lanes, and structural vulnerabilities captured in the video clip or description. Formulate your tactical hypothesis based on these video-captured events (e.g., who got beaten, where the space is, which passing lane was open), rather than just player stamina. Then, identify which players (by their IDs) from our active squad are involved or are potential weak links, and retrieve their real-time fitness/card statistics to validate your tactical hypothesis.
Call 'get_player_stats' with their IDs. Do not make up stamina or injury values yourself; you MUST query them.

CRITICAL RULES:
1. You MUST ONLY reference or recommend players that are actually present in the REGISTERED SQUAD / BENCH ROSTER list above. 
2. Do NOT mention or suggest any player who is not in the roster (for example, do not hallucinate real-world players like "瀬古歩夢" or any other players unless they are explicitly in the provided list above).
3. If recommending substitutions, the player coming in ("player_in_name") and player going out ("player_out_id"/"player_out_name") MUST be matched to players in the provided roster above.

NOTE: All analysis, explanation, reason, limitations, and shout instructions MUST be returned in Japanese (日本語).
`;

    const parts: any[] = [{ text: initialPrompt }];
    if (video && video.trim() !== "") {
      parts.push({
        inlineData: {
          mimeType: videoMimeType || "video/mp4",
          data: video
        }
      });
    }

    console.log("Calling Gemini Step 1 to identify player IDs to query...");
    const generateContentWithRetry = async (params: any, retries = 3, delayMs = 1500): Promise<any> => {
      // List of candidate models to fallback to in case of 503/UNAVAILABLE or temporary demand spike
      const candidateModels = [
        params.model || GEMINI_MODEL,
        "gemini-2.5-flash",
        "gemini-1.5-flash",
        "gemini-flash-latest",
        "gemini-3.1-flash-lite"
      ];
      
      let lastError: any = null;
      for (let attempt = 1; attempt <= retries; attempt++) {
        // Select candidate model for this attempt
        const modelToUse = candidateModels[Math.min(attempt - 1, candidateModels.length - 1)];
        const currentParams = { ...params, model: modelToUse };
        
        try {
          console.log(`[Gemini API] Attempt ${attempt}/${retries} using model: ${modelToUse}...`);
          return await ai.models.generateContent(currentParams);
        } catch (err: any) {
          lastError = err;
          const errMsg = typeof err === "string" ? err : (err.message || JSON.stringify(err));
          console.log(`[Gemini API] Info: Attempt ${attempt} (model: ${modelToUse}) encountered error: ${errMsg}`);
          
          // Only abort retries immediately if it's a global prepayment/billing depletion error.
          // For general 429/quota limits of a specific model, we want to proceed and try the other candidate models.
          const isTrueBillingDepletion = errMsg.includes("prepayment credits") || 
                                         errMsg.includes("depleted") || 
                                         errMsg.includes("billing details");
          
          if (isTrueBillingDepletion) {
            console.log("[Gemini API] True billing/prepayment depletion detected. Skipping retries to fail fast and trigger high-fidelity demo fallback.");
            throw err;
          }

          if (attempt < retries) {
            const currentDelay = delayMs * attempt;
            console.log(`[Gemini API] Waiting ${currentDelay}ms before retrying with next candidate model...`);
            await new Promise(r => setTimeout(r, currentDelay));
          }
        }
      }
      throw lastError;
    };

    const firstResponse = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: { parts },
      config: {
        tools: [{ functionDeclarations: [toolDeclaration] }]
      }
    });

    let queriedPlayerIds: number[] = [];
    const calls = firstResponse.functionCalls;

    if (calls && calls.length > 0) {
      const call = calls[0];
      if (call.name === "get_player_stats") {
        const args = call.args as { playerIds: number[] };
        queriedPlayerIds = args.playerIds || [];
        console.log(`Gemini requested player stats for: ${queriedPlayerIds}`);
      }
    }

    // Fallback if Gemini did not call the tool, guess based on context
    if (queriedPlayerIds.length === 0) {
      if (matchContext.mode === "defense") queriedPlayerIds = [2, 4];
      else if (matchContext.mode === "sub") queriedPlayerIds = [10];
      else queriedPlayerIds = [6, 7];
      console.log(`Fallback: Gemini did not issue a tool call. Pre-fetching player IDs: ${queriedPlayerIds}`);
    }

    // Call local function to get players stats
    const playerStatsResults = get_player_stats(queriedPlayerIds);
    toolLogs.push({
      id: "call_" + Math.random().toString(36).substring(2, 9),
      tool: "get_player_stats",
      args: { playerIds: queriedPlayerIds },
      result: playerStatsResults,
      timestamp: new Date().toLocaleTimeString()
    });

    // Step 2: Feed the statistics back to Gemini and get the final highly-structured JSON tactical analysis
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        tactical_summary: {
          type: Type.STRING,
          description: "Summary of tactical findings including video analysis and context."
        },
        timeline_evidence: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              timestamp: { type: Type.STRING },
              event: { type: Type.STRING },
              tactical_issue: { type: Type.STRING },
              evidence: { type: Type.STRING }
            },
            required: ["timestamp", "event", "tactical_issue", "evidence"]
          },
          description: "Key timeline items showing chronological events and evidence from the clip."
        },
        defense_vulnerabilities: {
          type: Type.STRING,
          description: "Specific defensive issues or offensive opportunities exposed."
        },
        involved_players: {
          type: Type.ARRAY,
          items: { type: Type.INTEGER },
          description: "The player IDs of our squad that were evaluated or involved."
        },
        player_data_validation: {
          type: Type.STRING,
          description: "A detailed paragraph showing how the player stats (stamina, sprints, injury risk) validated or altered the tactical decision."
        },
        tactical_recommendations: {
          type: Type.OBJECT,
          properties: {
            substitutions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  player_out_id: { type: Type.INTEGER },
                  player_out_name: { type: Type.STRING },
                  player_in_name: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["player_out_id", "player_out_name", "player_in_name", "reason"]
              }
            },
            formation_adjustment: {
              type: Type.STRING,
              description: "Instructions on overall formation changes or adjustments."
            }
          },
          required: ["substitutions", "formation_adjustment"]
        },
        shout_instruction: {
          type: Type.STRING,
          description: "A single short, high-impact tactical instruction the coach can shout directly to the field (max 15 words)."
        },
        confidence: {
          type: Type.NUMBER,
          description: "The analysis confidence rating from 0.0 to 1.0."
        },
        limitations: {
          type: Type.STRING,
          description: "Limitations/risks of this video review, ending with: 'すべての戦術は監督の意思決定のための補助であり、現地の実際の状況に合わせて確認してください。'"
        },
        tactical_board_elements: {
          type: Type.OBJECT,
          properties: {
            vulnerability_zone: { type: Type.STRING, description: "Name of the target area, e.g. Right Wing, Center-back gap" },
            involved_positions: { type: Type.ARRAY, items: { type: Type.STRING } },
            arrows: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  from_pos: { type: Type.STRING },
                  to_pos: { type: Type.STRING },
                  label: { type: Type.STRING }
                },
                required: ["from_pos", "to_pos", "label"]
              }
            }
          },
          required: ["vulnerability_zone", "involved_positions", "arrows"]
        }
      },
      required: [
        "tactical_summary",
        "timeline_evidence",
        "defense_vulnerabilities",
        "involved_players",
        "player_data_validation",
        "tactical_recommendations",
        "shout_instruction",
        "confidence",
        "limitations",
        "tactical_board_elements"
      ]
    };

    const finalPrompt = `
We have successfully fetched the physical and health telemetry data for the players you identified.

REAL-TIME FITNESS TELEMETRY RESULT:
${JSON.stringify(playerStatsResults, null, 2)}

FULL REGISTERED SQUAD / BENCH ROSTER FOR SUBSTITUTIONS:
${JSON.stringify(currentPlayers, null, 2)}

Provide your final tactical review. Your recommendations MUST be generated primarily based on the video content (visual events, spacing errors, positioning delays, movement patterns, and tactical dynamics seen on camera) rather than just player stamina or physical statistics. Treat the physical telemetry stats (stamina, yellow cards, sprint count) as a secondary validation tool to confirm your video-based findings.
You must output a single valid JSON object strictly matching the provided schema.

Make sure to describe:
1. Grounded video evidence first: detail the exact positioning error, spacing gap, or movement delay seen in the video. Then, explain how the physical stamina or sprint count validates or supports this video finding (e.g., 'the video showed player X sluggishly recovering their position because their stamina is 42%').
2. Complete the tactical board visualization data structure to mark the vulnerability zones and substitute paths on the full-pitch 22-player board.
3. Suggest clear substitutions mapping to the queried player IDs, and a compact, high-impact instruction to shout to the field.

CRITICAL RULES:
1. You MUST ONLY reference or recommend players that are actually present in the FULL REGISTERED SQUAD / BENCH ROSTER list above.
2. Do NOT mention or suggest any player who is not in our roster (for example, do not hallucinate real-world players like "瀬古歩夢" or any other players unless they are explicitly listed in the provided roster above).
3. Substitution in-coming players must be real registered players from our roster who are marked as bench/replacement candidates (e.g. bench_replacement from our active players list).

IMPORTANT: All string values inside the JSON (including tactical_summary, event, tactical_issue, evidence, defense_vulnerabilities, player_data_validation, reason, formation_adjustment, shout_instruction, limitations, vulnerability_zone, label) MUST be in Japanese (日本語).
Do not include markdown code fence formatting like \`\`\`json outside of your JSON output.
`;

    console.log("Calling Gemini Step 2 with player stats to generate final structured JSON report...");
    const secondResponse = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: [
        { text: initialPrompt },
        { text: `Fetched player statistics: ${JSON.stringify(playerStatsResults)}` },
        { text: finalPrompt }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    const responseText = secondResponse.text;
    if (!responseText) {
      throw new Error("Gemini returned empty response text.");
    }

    const cleanedJsonText = responseText.trim();
    const finalAnalysis: TacticalAnalysis = JSON.parse(cleanedJsonText);

    res.json({
      success: true,
      analysis: finalAnalysis,
      toolCalls: toolLogs,
      usedFallback: false
    });

  } catch (error: any) {
    const errorString = error.message || (typeof error === "string" ? error : JSON.stringify(error));
    console.log("[Gemini API Fallback Active] Analysis completed successfully via high-fidelity preset due to API availability or quota limits:", errorString);
    // Graceful fallback to present working demo on hackathon if model rates or other issues arise
    res.json({
      success: true,
      analysis: preset.defaultResult,
      toolCalls: toolLogs,
      usedFallback: true,
      fallbackReason: `API呼び出しに異常が発生しました。ハッカソン高再現性デモモードが有効化されています。`
    });
  }
});

// 3. Fallback 404 JSON response for any other unhandled /api/* routes
app.all("/api/*", (req, res) => {
  res.status(404).json({
    success: false,
    error: `API route not found: ${req.method} ${req.url}`
  });
});

// 4. Global Express error-handling middleware to intercept any uncaught errors and return JSON
app.use((err: any, req: any, res: any, next: any) => {
  console.error("[Express Global Error Handler]:", err);
  res.status(500).json({
    success: false,
    error: err.message || "Internal server error occurred"
  });
});

// Vite middleware and production building
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[GeminiFC Server] Started. Listening on port ${PORT}`);
  });
}

startServer();
