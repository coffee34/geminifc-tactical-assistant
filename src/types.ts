export interface PlayerStats {
  player_id: number;
  name: string;
  position: string;
  stamina: number;
  sprint_count_last_10min: number;
  top_speed: string;
  yellow_card: boolean;
  injury_risk: "Low" | "Medium" | "High";
  recommended_minutes_left: number;
  bench_replacement: string;
  team?: string;
}

export interface TimelineEvent {
  timestamp: string;
  event: string;
  tactical_issue: string;
  evidence: string;
}

export interface SubstitutionRecommendation {
  player_out_id: number;
  player_out_name: string;
  player_in_name: string;
  reason: string;
}

export interface TacticalRecommendations {
  substitutions: SubstitutionRecommendation[];
  formation_adjustment: string;
}

export interface TacticalBoardElements {
  vulnerability_zone: string;
  involved_positions: string[];
  arrows: {
    from_pos: string;
    to_pos: string;
    label: string;
  }[];
}

export interface TacticalAnalysis {
  tactical_summary: string;
  timeline_evidence: TimelineEvent[];
  defense_vulnerabilities: string;
  involved_players: number[];
  player_data_validation: string;
  tactical_recommendations: TacticalRecommendations;
  shout_instruction: string;
  confidence: number;
  limitations: string;
  tactical_board_elements: TacticalBoardElements;
}

export interface ToolCallLog {
  id: string;
  tool: string;
  args: any;
  result: any;
  timestamp: string;
}

export interface MatchContext {
  minutes: number;
  score: string;
  ourFormation: string;
  opponentFormation: string;
  tacticalGoal: string;
  mode: "defense" | "sub" | "halftime";
}
