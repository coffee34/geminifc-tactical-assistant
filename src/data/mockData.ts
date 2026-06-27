import { PlayerStats, MatchContext, TacticalAnalysis } from "../types";

export const INITIAL_PLAYERS: PlayerStats[] = [
  {"player_id": 1, "name": "鈴木彩艶 (Zion Suzuki)", "position": "GK", "stamina": 86, "sprint_count_last_10min": 2, "top_speed": "24.1 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 90, "bench_replacement": "大迫敬介", "team": "日本"},
  {"player_id": 2, "name": "瀬古歩夢 (Ayumu Seko)", "position": "CB", "stamina": 58, "sprint_count_last_10min": 10, "top_speed": "30.0 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 0, "bench_replacement": "渡辺剛", "team": "日本"},
  {"player_id": 3, "name": "板倉滉 (Ko Itakura)", "position": "CB", "stamina": 42, "sprint_count_last_10min": 7, "top_speed": "29.4 km/h", "yellow_card": false, "injury_risk": "High", "recommended_minutes_left": 0, "bench_replacement": "谷口彰悟", "team": "日本"},
  {"player_id": 4, "name": "伊藤洋輝 (Hiroki Ito)", "position": "CB", "stamina": 72, "sprint_count_last_10min": 13, "top_speed": "31.2 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 90, "bench_replacement": "冨安健洋", "team": "日本"},
  {"player_id": 5, "name": "菅原由勢 (Yukinari Sugawara)", "position": "RWB", "stamina": 69, "sprint_count_last_10min": 18, "top_speed": "32.6 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 90, "bench_replacement": "鈴木唯人", "team": "日本"},
  {"player_id": 6, "name": "田中碧 (Ao Tanaka)", "position": "CM", "stamina": 74, "sprint_count_last_10min": 15, "top_speed": "30.7 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 90, "bench_replacement": "佐野海舟", "team": "日本"},
  {"player_id": 7, "name": "鎌田大地 (Daichi Kamada)", "position": "CM", "stamina": 76, "sprint_count_last_10min": 14, "top_speed": "30.9 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 90, "bench_replacement": "佐野海舟", "team": "日本"},
  {"player_id": 8, "name": "中村敬斗 (Keito Nakamura)", "position": "LWB", "stamina": 57, "sprint_count_last_10min": 21, "top_speed": "33.1 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 0, "bench_replacement": "長友佑都", "team": "日本"},
  {"player_id": 9, "name": "堂安律 (Ritsu Doan)", "position": "AM", "stamina": 61, "sprint_count_last_10min": 17, "top_speed": "31.8 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 0, "bench_replacement": "伊東純也", "team": "日本"},
  {"player_id": 10, "name": "前田大然 (Daizen Maeda)", "position": "AM", "stamina": 70, "sprint_count_last_10min": 28, "top_speed": "34.0 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 90, "bench_replacement": "町野修斗", "team": "日本"},
  {"player_id": 11, "name": "上田綺世 (Ayase Ueda)", "position": "CF", "stamina": 60, "sprint_count_last_10min": 16, "top_speed": "31.5 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 0, "bench_replacement": "小川航基", "team": "日本"},
  {"player_id": 12, "name": "谷口彰悟 (Shogo Taniguchi)", "position": "CB", "stamina": 73, "sprint_count_last_10min": 12, "top_speed": "29.8 km/h", "yellow_card": true, "injury_risk": "Medium", "recommended_minutes_left": 51, "bench_replacement": "冨安健洋", "team": "日本"},
  {"player_id": 13, "name": "伊東純也 (Junya Ito)", "position": "AM", "stamina": 82, "sprint_count_last_10min": 24, "top_speed": "34.3 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 23, "bench_replacement": "鈴木唯人", "team": "日本"},
  {"player_id": 14, "name": "小川航基 (Koki Ogawa)", "position": "CF", "stamina": 84, "sprint_count_last_10min": 13, "top_speed": "30.6 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 23, "bench_replacement": "後藤啓介", "team": "日本"},
  {"player_id": 15, "name": "長友佑都 (Yuto Nagatomo)", "position": "LWB", "stamina": 80, "sprint_count_last_10min": 16, "top_speed": "30.8 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 14, "bench_replacement": "塩貝健人", "team": "日本"},
  {"player_id": 16, "name": "渡辺剛 (Tsuyoshi Watanabe)", "position": "CB", "stamina": 83, "sprint_count_last_10min": 9, "top_speed": "29.9 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 14, "bench_replacement": "冨安健洋", "team": "日本"},

  {"player_id": 17, "name": "ヤコブ・ヴィデル・ゼッテルストローム (Jacob Widell Zetterstrom)", "position": "GK", "stamina": 84, "sprint_count_last_10min": 2, "top_speed": "23.7 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 90, "bench_replacement": "クリストファー・ノードフェルト", "team": "スウェーデン"},
  {"player_id": 18, "name": "グスタフ・ラーゲルビエルケ (Gustaf Lagerbielke)", "position": "CB", "stamina": 71, "sprint_count_last_10min": 11, "top_speed": "30.2 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 90, "bench_replacement": "ハマー・ヨハンソン", "team": "スウェーデン"},
  {"player_id": 19, "name": "イサク・ヒエン (Isak Hien)", "position": "CB", "stamina": 34, "sprint_count_last_10min": 6, "top_speed": "29.1 km/h", "yellow_card": true, "injury_risk": "High", "recommended_minutes_left": 0, "bench_replacement": "ルーカス・ベリヴァル", "team": "スウェーデン"},
  {"player_id": 20, "name": "ヴィクトル・リンデロフ (Victor Lindelof)", "position": "CB/CM", "stamina": 45, "sprint_count_last_10min": 8, "top_speed": "28.9 km/h", "yellow_card": false, "injury_risk": "High", "recommended_minutes_left": 0, "bench_replacement": "カール・スタルフェルト", "team": "スウェーデン"},
  {"player_id": 21, "name": "アレックス・ベルンハルドソン (Alex Bernhardsson)", "position": "RWB", "stamina": 55, "sprint_count_last_10min": 19, "top_speed": "32.9 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 0, "bench_replacement": "ケン・セマ", "team": "スウェーデン"},
  {"player_id": 22, "name": "エリオット・ストラウド (Elliot Stroud)", "position": "LWB", "stamina": 54, "sprint_count_last_10min": 18, "top_speed": "32.4 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 0, "bench_replacement": "ダニエル・スヴェンソン", "team": "スウェーデン"},
  {"player_id": 23, "name": "ヤシン・アヤリ (Yasin Ayari)", "position": "CM", "stamina": 73, "sprint_count_last_10min": 14, "top_speed": "30.6 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 90, "bench_replacement": "マティアス・スヴァンベリ", "team": "スウェーデン"},
  {"player_id": 24, "name": "ガブリエル・グドムンドソン (Gabriel Gudmundsson)", "position": "CB/LWB", "stamina": 50, "sprint_count_last_10min": 12, "top_speed": "31.3 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 0, "bench_replacement": "ベンヤミン・ニュグレン", "team": "スウェーデン"},
  {"player_id": 25, "name": "アンソニー・エランガ (Anthony Elanga)", "position": "RW", "stamina": 78, "sprint_count_last_10min": 30, "top_speed": "34.6 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 90, "bench_replacement": "セバスティアン・ナナシ", "team": "スウェーデン"},
  {"player_id": 26, "name": "ヴィクトル・ギョケレシュ (Viktor Gyokeres)", "position": "CF", "stamina": 67, "sprint_count_last_10min": 20, "top_speed": "32.1 km/h", "yellow_card": true, "injury_risk": "Medium", "recommended_minutes_left": 90, "bench_replacement": "グスタフ・ニルソン", "team": "スウェーデン"},
  {"player_id": 27, "name": "アレクサンデル・イサク (Alexander Isak)", "position": "CF/LW", "stamina": 70, "sprint_count_last_10min": 22, "top_speed": "33.5 km/h", "yellow_card": false, "injury_risk": "Medium", "recommended_minutes_left": 90, "bench_replacement": "トゥーレ・アリ", "team": "スウェーデン"},
  {"player_id": 28, "name": "ルーカス・ベリヴァル (Lucas Bergvall)", "position": "CM", "stamina": 76, "sprint_count_last_10min": 15, "top_speed": "31.0 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 53, "bench_replacement": "イェスパー・カールストロム", "team": "スウェーデン"},
  {"player_id": 29, "name": "ケン・セマ (Ken Sema)", "position": "RWB/LWB", "stamina": 82, "sprint_count_last_10min": 18, "top_speed": "32.7 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 15, "bench_replacement": "ハマー・ヨハンソン", "team": "スウェーデン"},
  {"player_id": 30, "name": "ダニエル・スヴェンソン (Daniel Svensson)", "position": "LWB", "stamina": 83, "sprint_count_last_10min": 17, "top_speed": "32.2 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 15, "bench_replacement": "アダム・エクダル", "team": "スウェーデン"},
  {"player_id": 31, "name": "カール・スタルフェルト (Carl Starfelt)", "position": "CB", "stamina": 88, "sprint_count_last_10min": 5, "top_speed": "29.6 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 2, "bench_replacement": "ハマー・ヨハンソン", "team": "スウェーデン"},
  {"player_id": 32, "name": "ベンヤミン・ニュグレン (Benjamin Nygren)", "position": "AM", "stamina": 89, "sprint_count_last_10min": 8, "top_speed": "31.4 km/h", "yellow_card": false, "injury_risk": "Low", "recommended_minutes_left": 2, "bench_replacement": "イェスパー・カールストロム", "team": "スウェーデン"}
];

export interface DemoPreset {
  title: string;
  description: string;
  context: MatchContext;
  defaultResult: TacticalAnalysis;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    title: "守備の脆弱性分析 (Defensive Vulnerability)",
    description: "ビデオ映像によると、スウェーデンがボールを保持して攻撃を仕掛ける際、日本の3番板倉滉と2番瀬古歩夢のディフェンスラインの間に5〜8メートルの広大なギャップが生じており、相手FWがハーフスペースへ侵入する危険な状況を解析します。",
    context: {
      minutes: 68,
      score: "0-0",
      ourFormation: "3-4-2-1",
      opponentFormation: "4-2-3-1",
      tacticalGoal: "強固な5バックブロックを形成し、バイタルエリアへの侵入を遮断する",
      mode: "defense"
    },
    defaultResult: {
      tactical_summary: "ビデオ映像分析によると、スウェーデン代表は日本のディフェンスラインのスライド速度の低下（特に右CB瀬古と中央CB板倉のギャップ）を意図的に狙っています。前半68分、スウェーデンがミドルサード中央でボールを保持した際、日本のディフェンスラインがコンパクトさを失い、板倉と瀬古の間に約8メートルの広大なパスレーンが露出しました。そこへ相手FWギョケレシュ（26番）が鋭くダイアゴナルランを仕掛け、ハーフスペースでフリーになってクリア遅れを誘発しています。この位置的エラーは、ビデオで確認された組織的スライドの遅れによるものであり、後追いでの確認（get_player_stats）により、3番板倉がスタミナ42%・2番瀬古が58%と限界に達しているフィジカルデータとも完全に一致しています。",
      timeline_evidence: [
        {
          timestamp: "67:40",
          event: "相手10番ベリヴァルがミドルサードで前を向き、日本のアンカー脇に配球。3番板倉滉が迎撃を試みるが、重心移動の遅れから裏を取られる。",
          tactical_issue: "CB間のカバーリング距離の乖離と迎撃タイミングの遅延",
          evidence: "ビデオ映像：板倉の重心移動が遅れ、スウェーデンFWへのアプローチが1.5秒遅れたことで、ペナルティエリア内への侵入を許した。"
        },
        {
          timestamp: "69:15",
          event: "右WB菅原由勢のオーバーラップ後の帰陣が遅れ、右CB瀬古歩夢がサイドへ大きく釣り出される。",
          tactical_issue: "トランジションにおける守備ブロックのスライド遅延とバイタルエリア露出",
          evidence: "ビデオ映像：瀬古が右サイドへ釣り出された結果、中央のバイタルエリアにスルーパスを容易に通されるスペースが発生した。"
        }
      ],
      defense_vulnerabilities: "右ハーフスペースおよびペナルティエリア手前のバイタルエリア。2番瀬古のスライド遅れに伴い、中央のスペースが完全に露出しています。",
      involved_players: [2, 3],
      player_data_validation: "データ検証結果：3番・板倉滉のスタミナは42%と限界状態で怪我リスク「High」。2番・瀬古歩夢のスタミナも58%に低下。映像に映る「一歩目のスライドの遅れ」は、このスタミナ低下が直接的な原因であることを証明しています。即時の交代が急務です。",
      tactical_recommendations: {
        substitutions: [
          {
            player_out_id: 3,
            player_out_name: "板倉滉 (CB)",
            player_in_name: "谷口彰悟 (CB)",
            reason: "スタミナが42%まで低下し怪我リスクが非常に高いため、経験豊富な谷口彰悟（12番）を投入して中央のカバーリング能力を修復する。"
          },
          {
            player_out_id: 2,
            player_out_name: "瀬古歩夢 (CB)",
            player_in_name: "渡辺剛 (CB)",
            reason: "運動量が低下した瀬古に代え、対人守備に強く走力のある渡辺剛（16番）を投入してディフェンスライン全体の帰陣スピードを回復させる。"
          }
        ],
        formation_adjustment: "交代完了後、3-4-2-1からより守備を固める5-4-1への移行を指示。交代した谷口と渡辺がライン中央を引き締め、ライン間をコンパクトに維持する。"
      },
      shout_instruction: "ラインを絞れ！バイタルを埋めろ！スライドを早くしろ！",
      confidence: 0.96,
      limitations: "スタミナ値はリアルタイム計測値であり、最終判断はビデオで実際の選手の動きを確認した上でコーチ陣が決定してください。",
      tactical_board_elements: {
        vulnerability_zone: "Right Flank & Vital Area",
        involved_positions: ["CB", "RWB"],
        arrows: [
          {
            from_pos: "CB",
            to_pos: "Right Flank",
            label: "板倉が右ハーフスペースをカバー"
          },
          {
            from_pos: "Bench (谷口彰悟)",
            to_pos: "CB",
            label: "板倉に代わり谷口を中央CBに投入"
          }
        ]
      }
    }
  },
  {
    title: "臨場交代サポート (Substitution Support)",
    description: "ビデオ映像によると、右サイドの9番堂安律がボールを持った際、以前のような急激な切り返しや縦への突破力が鈍化しており、スプリント後の静止時間が長くなっている場面を分析します。",
    context: {
      minutes: 75,
      score: "0-0",
      ourFormation: "3-4-2-1",
      opponentFormation: "4-2-3-1",
      tacticalGoal: "右サイドの攻撃的な推進力を再活性化し、決定的なチャンスを作る",
      mode: "sub"
    },
    defaultResult: {
      tactical_summary: "ビデオ映像の時系列分析によると、後半から日本の右サイドにおける攻撃の連動性が著しく低下しています。9番堂安律がボールを保持した際、以前のような縦への爆発的なスプリントや急激な切り返しが見られず、相手左SBストラウド（22番）との1対1で縦を塞がれ、バックパスを選択せざるを得ない場面が直近10分間で5回発生しています。また、堂安のスプリント時の最高速度が前半の31.8 km/hから大幅に低下していることがカメラフレーム解析で示唆されており、物理データ（スタミナ61%）がこれを裏付けています。右サイドハーフスペースの突破力を回復させるため、圧倒的なスピードとフレッシュさを持つ13番伊東純也（スタミナ82%、トップスピード34.3 km/h）を投入し、相手背後のスペースを突く戦術が極めて有効です。",
      timeline_evidence: [
        {
          timestamp: "72:10",
          event: "堂安律が右ハーフスペースでパスを受けるが、相手SBのスライドを剥がしきれず、攻撃スピードを落としてバックパスを選択。",
          tactical_issue: "1対1におけるアジリティ低下と縦方向への突破力消失",
          evidence: "ビデオ映像：堂安の切り返し時の重心移動が重く、相手ディフェンダーに完全に進路を読まれている。"
        },
        {
          timestamp: "74:50",
          event: "攻守転換（ネガティブトランジション）時、堂安が前線プレッシングを試みるも追いつけずファウルで相手を止める。",
          tactical_issue: "チェイシング時のスプリント強度低下に伴うファウルの増加",
          evidence: "ビデオ映像：ダッシュ開始時の一歩目の踏み込みが弱く、パスコースを遮断する位置まで到達できていない。"
        }
      ],
      defense_vulnerabilities: "相手の背後スペース。相手ディフェンスラインの裏に十分なスペースがあるが、9番堂安の走力低下により有効なランニングができていません。",
      involved_players: [9, 13],
      player_data_validation: "データ検証結果：9番・堂安律のスタミナは61%まで低下。対してベンチの13番・伊東純也はスタミナ82%、トップスピード34.3 km/hと完全にフレッシュです。映像のスピード低下傾向はデータとも一致しており、伊東の投入による右サイドの再活性化を提案します。",
      tactical_recommendations: {
        substitutions: [
          {
            player_out_id: 9,
            player_out_name: "堂安律 (AM)",
            player_in_name: "伊東純也 (AM)",
            reason: "堂安の走力低下に伴い、爆発的なスピードと高いスタミナを持つ伊東純也（13番）を右シャドーに投入し、相手の左サイドバック裏のスペースを突く。"
          }
        ],
        formation_adjustment: "伊東純也へのパス供給ルートを確保するため、ボランチの田中碧（6番）を一列上げて攻撃的に配球するよう指示。"
      },
      shout_instruction: "純也、常に裏のスペースを狙え！縦に仕掛けろ！",
      confidence: 0.98,
      limitations: "本提案は攻撃を重視した判断であるため、右サイドの守備バランスについてコーチ陣が実地で確認してください。",
      tactical_board_elements: {
        vulnerability_zone: "Opponent Left Flank",
        involved_positions: ["AM"],
        arrows: [
          {
            from_pos: "AM",
            to_pos: "Bench (伊東純也)",
            label: "9番堂安のスタミナ低下"
          },
          {
            from_pos: "Bench (伊東純也)",
            to_pos: "AM",
            label: "13番伊東がシャドーに出場"
          }
        ]
      }
    }
  },
  {
    title: "ハーフタイム戦術復盤 (Halftime Tactical Review)",
    description: "前半45分間の映像分析により、日本の左サイドの連動プレッシングにおける構造的な課題、および中村敬斗（8番）のプレスバックの遅れから生じたピンチを復盤します。",
    context: {
      minutes: 45,
      score: "0-0",
      ourFormation: "3-4-2-1",
      opponentFormation: "4-2-3-1",
      tacticalGoal: "ミドルサードでのプレス強度を高め、トランジションの高速化で決定機を作る",
      mode: "halftime"
    },
    defaultResult: {
      tactical_summary: "前半45分間のビデオ分析により、日本の左サイドの連動プレッシングに構造的な課題が特定されました。前半15分までは、中村敬斗（8番）と鎌田大地（7番）の縦の連動でスウェーデンのビルドアップを右サイドに制限できていましたが、30分以降は中村のプレスバックの開始位置が低くなり、スウェーデンRWBベルンハルドソン（21番）にフリーで前を向かれるシーンが多発しています。中村が前線へ飛び出した後の背後のカバーが間に合わず、ボランチの田中碧（6番）が左に引っ張り出されて中央に危険なバイタルエリアが露出しています。これは、8番中村のスプリント回数の蓄積（スタミナ57%まで減少）によるプレスの強度低下が原因です。後半開始から長友佑都（15番、スタミナ80%）を投入し、左サイドのプレッシング強度とトランジション速度を再活性化することを推奨します。",
      timeline_evidence: [
        {
          timestamp: "28:15",
          event: "スウェーデンが自陣から右サイドへ展開。日本の8番中村敬斗がプレスに行くが、ステップワークが遅れて交わされ、クロスを許す。",
          tactical_issue: "1次プレッシングの強度の遅れとサイドWBの迎撃精度低下",
          evidence: "ビデオ映像：中村のスライドスピードが不十分で、アプローチの距離が1.5メートル甘かったため、相手にフリーでアーリークロスを上げられた。"
        },
        {
          timestamp: "41:30",
          event: "日本の左ハーフスペースで田中碧がカバーリングを行うが、相手インナーラップに対応しきれずバイタルからシュートを浴びる。",
          tactical_issue: "WBの帰陣遅れに伴う中盤中央のカバーオーバーフロー",
          evidence: "ビデオ映像：中村の帰陣が遅れたため、田中がサイドに引きずり出された。その結果、中央バイタルエリアに30㎡の危険なスペースが発生した。"
        }
      ],
      defense_vulnerabilities: "左サイドの守備トランジション強度。WB裏のカバーリングスペースがスウェーデンに狙われています。",
      involved_players: [8, 15],
      player_data_validation: "データ検証結果：8番・中村敬斗はスタミナ57%と大幅に消耗。これに対し控えている15番・長友佑都はスタミナ80%と最高のフィジカルコンディションを維持しています。後半頭から長友を投入することで、左サイドの守備強度を速やかに引き上げることが可能です。",
      tactical_recommendations: {
        substitutions: [
          {
            player_out_id: 8,
            player_out_name: "中村敬斗 (LWB)",
            player_in_name: "長友佑都 (LWB)",
            reason: "前半の運動量低下を補うため、闘志あふれるベテラン長友佑都（15番）を左WBに投入し、対人強度を上げ、サイドからの侵入を封じる。"
          }
        ],
        formation_adjustment: "長友の高い位置でのインターセプトから、前田大然（10番）のスピードを活かしたショートカウンターへ即移行する指示を徹底。"
      },
      shout_instruction: "切り替えを早く！長友、左サイドを完全に封じ込めろ！",
      confidence: 0.94,
      limitations: "ハーフタイムの選手交代はチーム全体の守備リズムに影響を与えるため、ロッカールームでの選手個々の意思確認の上で実施してください。",
      tactical_board_elements: {
        vulnerability_zone: "Left Flank Counter Lane",
        involved_positions: ["LWB"],
        arrows: [
          {
            from_pos: "LWB",
            to_pos: "Bench (長友佑都)",
            label: "8番中村のスタミナ低下"
          },
          {
            from_pos: "Bench (長友佑都)",
            to_pos: "LWB",
            label: "長友をLWBとして左サイドに投入"
          }
        ]
      }
    }
  }
];
