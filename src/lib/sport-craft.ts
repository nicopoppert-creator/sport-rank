/**
 * Sport-specific craft profiles (technique / style dimensions).
 * Derived from open Peak/Current/Icon signals — not shot-tracking telemetry.
 * Shown on athlete cards; does not feed Peak, Current, or Sports Icon.
 */

import type { Athlete } from "@/lib/athletes"

export type CraftSkill = {
  key: string
  label: string
  score: number
  note: string
}

type SkillBag = {
  standing: number
  majors: number
  accolades: number
  longevity: number
  form: number
  brand: number
  notability: number
}

type CraftDef = {
  key: string
  label: string
  note: string
  weight: (s: SkillBag) => Array<[number, number]>
}

function clampScore(value: number): number {
  return Math.min(100, Math.max(1, Math.round(value)))
}

function weighted(parts: Array<[number, number]>): number {
  let sum = 0
  let w = 0
  for (const [value, weight] of parts) {
    sum += value * weight
    w += weight
  }
  return clampScore(sum / (w || 1))
}

/** Small stable personality offset so profiles aren't identical clones. */
function spice(athleteId: string, key: string, base: number): number {
  let h = 0
  const seed = `${athleteId}:${key}`
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  const delta = (h % 11) - 5 // -5..+5
  return clampScore(base + delta)
}

function bag(athlete: Athlete): SkillBag {
  return {
    standing: athlete.skills.standing,
    majors: athlete.skills.majors,
    accolades: athlete.skills.accolades,
    longevity: athlete.skills.longevity,
    form: athlete.currentSkills?.form ?? athlete.skills.standing,
    brand: athlete.skills.brand,
    notability: athlete.skills.notability,
  }
}

type W = (s: SkillBag) => Array<[number, number]>

const peakWeapon: W = (s) => [
  [s.standing, 0.4],
  [s.majors, 0.35],
  [s.form, 0.25],
]
const titleCraft: W = (s) => [
  [s.majors, 0.45],
  [s.standing, 0.35],
  [s.form, 0.2],
]
const consistency: W = (s) => [
  [s.longevity, 0.45],
  [s.standing, 0.35],
  [s.accolades, 0.2],
]
const liveForm: W = (s) => [
  [s.form, 0.5],
  [s.standing, 0.35],
  [s.longevity, 0.15],
]
const clutch: W = (s) => [
  [s.majors, 0.55],
  [s.standing, 0.3],
  [s.form, 0.15],
]
const iq: W = (s) => [
  [s.standing, 0.35],
  [s.longevity, 0.35],
  [s.majors, 0.3],
]
const powerBurst: W = (s) => [
  [s.standing, 0.45],
  [s.form, 0.4],
  [s.majors, 0.15],
]
const enduranceBase: W = (s) => [
  [s.longevity, 0.55],
  [s.form, 0.3],
  [s.standing, 0.15],
]
const artistry: W = (s) => [
  [s.accolades, 0.4],
  [s.majors, 0.35],
  [s.standing, 0.25],
]
const defense: W = (s) => [
  [s.longevity, 0.4],
  [s.standing, 0.35],
  [s.majors, 0.25],
]

function skill(
  key: string,
  label: string,
  note: string,
  weight: W
): CraftDef {
  return { key, label, note, weight }
}

const TENNIS: CraftDef[] = [
  skill("serve", "Serve", "First-strike serve quality.", peakWeapon),
  skill("forehand", "Forehand", "Primary groundstroke weapon.", titleCraft),
  skill("backhand", "Backhand", "Rally consistency off the backhand.", consistency),
  skill("volley", "Volley", "Net and transition game.", defense),
  skill("court_sense", "Court Sense", "Reading patterns and space.", iq),
  skill("tactics", "Tactics", "Match construction and patterns.", titleCraft),
  skill("nerves", "Nerves", "Big-point composure.", clutch),
]

const FOOTBALL: CraftDef[] = [
  skill("right_foot", "Right Foot", "Preferred-side striking quality.", peakWeapon),
  skill("left_foot", "Left Foot", "Second-foot / weak-side quality.", consistency),
  skill("passing", "Passing", "Distribution and progressive passing.", consistency),
  skill("shot", "Shot", "Striking power and shot technique.", powerBurst),
  skill("finishing", "Finishing", "Box composure and conversion.", titleCraft),
  skill("positioning", "Positioning", "Reading space and runs.", iq),
  skill("heading", "Heading", "Aerial presence.", enduranceBase),
  skill("dribbling", "Dribbling", "1v1 and ball-carrying.", liveForm),
  skill("tackling", "Tackling", "Defensive duel work.", defense),
  skill("pace", "Pace", "Speed and acceleration.", liveForm),
]

const BASKETBALL: CraftDef[] = [
  skill("scoring", "Scoring", "Creating and finishing buckets.", titleCraft),
  skill("playmaking", "Playmaking", "Vision and creation for others.", iq),
  skill("defense", "Defense", "On-ball and help defense.", defense),
  skill("rebounding", "Rebounding", "Board work and positioning.", enduranceBase),
  skill("athleticism", "Athleticism", "Explosion and mobility.", liveForm),
  skill("basketball_iq", "Basketball IQ", "Reads, spacing, decisions.", iq),
  skill("clutch", "Clutch", "Late-game execution.", clutch),
]

const FORMULA_1: CraftDef[] = [
  skill("pace", "Pace", "Raw single-lap and race speed.", peakWeapon),
  skill("racecraft", "Racecraft", "Overtakes and wheel-to-wheel craft.", titleCraft),
  skill("consistency", "Consistency", "Error-free race delivery.", consistency),
  skill("wet_weather", "Wet Weather", "Low-grip specials.", liveForm),
  skill("starts", "Starts", "Launch and first-lap fight.", liveForm),
  skill("strategy", "Strategy", "Tyre / pit window management.", iq),
  skill("pressure", "Pressure", "Title-fight composure.", clutch),
]

const ATHLETICS: CraftDef[] = [
  skill("sprint", "Sprint", "Explosive speed over short distances.", liveForm),
  skill("endurance", "Endurance", "Distance stamina and aerobic base.", enduranceBase),
  skill("power", "Power", "Explosive force for jumps/throws.", powerBurst),
  skill("technique", "Technique", "Event-specific technical model.", titleCraft),
  skill("coordination", "Coordination", "Rhythm and body control.", consistency),
  skill("race_craft", "Race Craft", "Pacing and race positioning.", iq),
  skill("nerves", "Nerves", "Championship composure.", clutch),
]

const SWIMMING: CraftDef[] = [
  skill("stroke", "Stroke", "Primary stroke efficiency.", peakWeapon),
  skill("underwater", "Underwater", "Dive, dolphin kick, breakout.", liveForm),
  skill("turns", "Turns", "Wall speed and transition.", consistency),
  skill("endurance", "Endurance", "Race distance stamina.", enduranceBase),
  skill("race_pace", "Race Pace", "Holding target splits.", peakWeapon),
  skill("start", "Start", "Block reaction and entry.", liveForm),
  skill("nerves", "Nerves", "Finals composure.", clutch),
]

const BOXING: CraftDef[] = [
  skill("jab", "Jab", "Range control and setup punches.", consistency),
  skill("power", "Power", "Knockout threat and punch force.", powerBurst),
  skill("defense", "Defense", "Head movement and guard.", defense),
  skill("footwork", "Footwork", "Angles and ring geography.", liveForm),
  skill("ring_iq", "Ring IQ", "Reads and adjustments.", iq),
  skill("chin", "Chin", "Recovery and durability.", enduranceBase),
  skill("heart", "Heart", "Late-round fight under fire.", clutch),
]

const ICE_HOCKEY: CraftDef[] = [
  skill("skating", "Skating", "Stride, edges, and acceleration.", liveForm),
  skill("shooting", "Shooting", "Release and finishing.", peakWeapon),
  skill("passing", "Passing", "Puck distribution and vision.", consistency),
  skill("defense", "Defense", "Gap control and stick work.", defense),
  skill("physicality", "Physicality", "Board battles and strength.", powerBurst),
  skill("hockey_iq", "Hockey IQ", "Reads and anticipation.", iq),
  skill("clutch", "Clutch", "Playoff / late-game moments.", clutch),
]

const AMERICAN_FOOTBALL: CraftDef[] = [
  skill("speed", "Speed", "Separation and pursuit speed.", liveForm),
  skill("power", "Power", "Contact strength and drive.", powerBurst),
  skill("hands", "Hands", "Catch reliability / ball security.", consistency),
  skill("agility", "Agility", "Cuts, COD, and elusiveness.", liveForm),
  skill("football_iq", "Football IQ", "Reads, assignments, adjustments.", iq),
  skill("durability", "Durability", "Availability across seasons.", enduranceBase),
  skill("clutch", "Clutch", "High-leverage downs.", clutch),
]

const CRICKET: CraftDef[] = [
  skill("batting", "Batting", "Stroke play and scoring options.", titleCraft),
  skill("bowling", "Bowling", "Pace/spin threat and control.", peakWeapon),
  skill("fielding", "Fielding", "Catching, ground fielding, athleticism.", liveForm),
  skill("timing", "Timing", "Shot selection and release.", consistency),
  skill("game_sense", "Game Sense", "Match situation reading.", iq),
  skill("temperament", "Temperament", "Long-innings composure.", clutch),
  skill("fitness", "Fitness", "Match-day stamina.", enduranceBase),
]

const GOLF: CraftDef[] = [
  skill("driving", "Driving", "Tee accuracy and distance.", peakWeapon),
  skill("iron_play", "Iron Play", "Approach proximity.", titleCraft),
  skill("short_game", "Short Game", "Chips, pitches, recovery.", consistency),
  skill("putting", "Putting", "Green reading and stroke.", clutch),
  skill("course_management", "Course Management", "Strategy and risk control.", iq),
  skill("temperament", "Temperament", "Emotional control across 72 holes.", consistency),
  skill("clutch", "Clutch", "Sunday pressure putting.", clutch),
]

const RUGBY: CraftDef[] = [
  skill("carrying", "Carrying", "Gain-line running with ball.", powerBurst),
  skill("passing", "Passing", "Distribution under contact.", consistency),
  skill("tackling", "Tackling", "Defensive contact quality.", defense),
  skill("breakdown", "Breakdown", "Ruck / contest work.", enduranceBase),
  skill("speed", "Speed", "Open-field pace.", liveForm),
  skill("game_sense", "Game Sense", "Spatial and phase decisions.", iq),
  skill("work_rate", "Work Rate", "Repeat efforts across 80 minutes.", enduranceBase),
]

const BASEBALL: CraftDef[] = [
  skill("hitting", "Hitting", "Contact and bat-to-ball skill.", titleCraft),
  skill("power", "Power", "Extra-base / HR threat.", powerBurst),
  skill("arm", "Arm", "Throwing strength and accuracy.", peakWeapon),
  skill("fielding", "Fielding", "Glove work and range.", defense),
  skill("speed", "Speed", "Baserunning and chase speed.", liveForm),
  skill("baseball_iq", "Baseball IQ", "Reads, counts, positioning.", iq),
  skill("clutch", "Clutch", "High-leverage at-bats.", clutch),
]

const ALPINE_SKIING: CraftDef[] = [
  skill("technique", "Technique", "Turn shape and ski control.", titleCraft),
  skill("edge_control", "Edge Control", "Carving precision on ice.", consistency),
  skill("speed", "Speed", "Gliding and top-end velocity.", peakWeapon),
  skill("aggressiveness", "Aggressiveness", "Line commitment.", liveForm),
  skill("adaptability", "Adaptability", "Snow and course changes.", iq),
  skill("balance", "Balance", "Recovery and platform stability.", consistency),
  skill("nerves", "Nerves", "Start-gate composure.", clutch),
]

const GYMNASTICS: CraftDef[] = [
  skill("difficulty", "Difficulty", "Skill value and open-ended content.", titleCraft),
  skill("execution", "Execution", "Clean landings and form.", consistency),
  skill("apparatus", "Apparatus", "Event specialty quality.", peakWeapon),
  skill("flexibility", "Flexibility", "Range and lines.", artistry),
  skill("power", "Power", "Tumbling and vault explosion.", powerBurst),
  skill("artistry", "Artistry", "Presentation and amplitude.", artistry),
  skill("consistency", "Consistency", "Hit rate under pressure.", clutch),
]

const CYCLING: CraftDef[] = [
  skill("climbing", "Climbing", "Mountain / GC climbing.", enduranceBase),
  skill("time_trial", "Time Trial", "Solo race-against-clock pace.", peakWeapon),
  skill("sprint", "Sprint", "Bunch sprint finishing speed.", liveForm),
  skill("endurance", "Endurance", "Stage / classics stamina.", enduranceBase),
  skill("tactics", "Tactics", "Breakaways and lead-out craft.", iq),
  skill("positioning", "Positioning", "Peloton placement.", consistency),
  skill("nerves", "Nerves", "Finale composure.", clutch),
]

const BADMINTON: CraftDef[] = [
  skill("smash", "Smash", "Attacking overhead power.", powerBurst),
  skill("net_play", "Net Play", "Soft hands at the net.", consistency),
  skill("footwork", "Footwork", "Court coverage and recovery.", liveForm),
  skill("defense", "Defense", "Retrieves and lifts under pressure.", defense),
  skill("deception", "Deception", "Disguise and variation.", iq),
  skill("stamina", "Stamina", "Long-rally fitness.", enduranceBase),
  skill("nerves", "Nerves", "Match-point composure.", clutch),
]

const VOLLEYBALL: CraftDef[] = [
  skill("attack", "Attack", "Spike power and tooling.", peakWeapon),
  skill("block", "Block", "Net defense and timing.", defense),
  skill("serve", "Serve", "Serve pressure and ace threat.", titleCraft),
  skill("reception", "Reception", "Serve receive / dig quality.", consistency),
  skill("set", "Set", "Distribution and tempo.", iq),
  skill("jump", "Jump", "Vertical and hang time.", liveForm),
  skill("court_sense", "Court Sense", "Reads and rotation awareness.", iq),
]

const TABLE_TENNIS: CraftDef[] = [
  skill("forehand", "Forehand", "Forehand loop / drive quality.", peakWeapon),
  skill("backhand", "Backhand", "Backhand consistency and counters.", consistency),
  skill("serve", "Serve", "Serve variation and disguise.", titleCraft),
  skill("footwork", "Footwork", "Positioning around the table.", liveForm),
  skill("spin_control", "Spin Control", "Reading and producing spin.", iq),
  skill("tactics", "Tactics", "Pattern play and adjustments.", iq),
  skill("nerves", "Nerves", "Closing out close sets.", clutch),
]

const HANDBALL: CraftDef[] = [
  skill("shot", "Shot", "Jump shot / wing finishing.", peakWeapon),
  skill("passing", "Passing", "Quick distribution and assists.", consistency),
  skill("defense", "Defense", "1v1 and zone defending.", defense),
  skill("speed", "Speed", "Transition and counter-attack pace.", liveForm),
  skill("physicality", "Physicality", "Contact strength.", powerBurst),
  skill("court_sense", "Court Sense", "Spacing and timing.", iq),
  skill("finishing", "Finishing", "Six-meter composure.", titleCraft),
]

const MMA: CraftDef[] = [
  skill("striking", "Striking", "Stand-up offense.", peakWeapon),
  skill("grappling", "Grappling", "Submissions and ground control.", titleCraft),
  skill("wrestling", "Wrestling", "Takedowns and takedown defense.", defense),
  skill("cardio", "Cardio", "Round-to-round gas tank.", enduranceBase),
  skill("defense", "Defense", "Head movement, blocks, escapes.", defense),
  skill("fight_iq", "Fight IQ", "Adjustments mid-fight.", iq),
  skill("chin", "Chin", "Durability under fire.", clutch),
]

const SURFING: CraftDef[] = [
  skill("wave_reading", "Wave Reading", "Selecting and positioning on waves.", iq),
  skill("maneuvers", "Maneuvers", "Turns, airs, and critical sections.", peakWeapon),
  skill("power", "Power", "Rail engagement and speed generation.", powerBurst),
  skill("style", "Style", "Flow and presentation.", artistry),
  skill("tube_riding", "Tube Riding", "Barrel skill.", titleCraft),
  skill("adaptability", "Adaptability", "Conditions switching.", consistency),
  skill("nerves", "Nerves", "Heat / final composure.", clutch),
]

const WEIGHTLIFTING: CraftDef[] = [
  skill("snatch", "Snatch", "Snatch technical max.", peakWeapon),
  skill("clean_jerk", "Clean & Jerk", "Clean and jerk technical max.", titleCraft),
  skill("strength", "Strength", "Absolute strength base.", powerBurst),
  skill("technique", "Technique", "Bar path and timing.", consistency),
  skill("mobility", "Mobility", "Positions under the bar.", artistry),
  skill("consistency", "Consistency", "Make percentage on attempts.", consistency),
  skill("nerves", "Nerves", "Attempt composure on the platform.", clutch),
]

const FIGURE_SKATING: CraftDef[] = [
  skill("jumps", "Jumps", "Jump difficulty and GOE.", titleCraft),
  skill("spins", "Spins", "Spin levels and quality.", consistency),
  skill("footwork", "Footwork", "Steps and transitions.", artistry),
  skill("artistry", "Artistry", "Interpretation and presentation.", artistry),
  skill("speed", "Speed", "Ice coverage and flow.", liveForm),
  skill("components", "Components", "PCS-style program quality.", iq),
  skill("consistency", "Consistency", "Clean programs under pressure.", clutch),
]

const BIATHLON: CraftDef[] = [
  skill("skiing", "Skiing", "Course speed on skis.", enduranceBase),
  skill("shooting", "Shooting", "Prone/standing hit rate.", titleCraft),
  skill("endurance", "Endurance", "Race-distance aerobic base.", enduranceBase),
  skill("transition", "Transition", "Range entry / exit efficiency.", liveForm),
  skill("pace_control", "Pace Control", "Managing HR into the range.", iq),
  skill("nerves", "Nerves", "Last-bout composure.", clutch),
  skill("recovery", "Recovery", "Settling the shot after hard skiing.", consistency),
]

const JUDO: CraftDef[] = [
  skill("throws", "Throws", "Nage-waza finishing threat.", peakWeapon),
  skill("groundwork", "Groundwork", "Ne-waza control and submissions.", titleCraft),
  skill("grip_fighting", "Grip Fighting", "Kumi-kata battles.", consistency),
  skill("balance", "Balance", "Posture and base under attack.", defense),
  skill("timing", "Timing", "Entry timing on attacks.", liveForm),
  skill("tactics", "Tactics", "Score management and penalties.", iq),
  skill("nerves", "Nerves", "Golden score composure.", clutch),
]

const CROSS_COUNTRY_SKIING: CraftDef[] = [
  skill("classic", "Classic", "Classic technique efficiency.", consistency),
  skill("skating", "Skating", "Ski-skating power and glide.", peakWeapon),
  skill("endurance", "Endurance", "Distance race stamina.", enduranceBase),
  skill("climbing", "Climbing", "Uphill strength.", powerBurst),
  skill("sprint", "Sprint", "Finish / sprint heat speed.", liveForm),
  skill("race_craft", "Race Craft", "Drafting and timing moves.", iq),
  skill("nerves", "Nerves", "Mass-start / sprint composure.", clutch),
]

const DIVING: CraftDef[] = [
  skill("takeoff", "Takeoff", "Board / platform takeoff quality.", peakWeapon),
  skill("form", "Form", "Body lines in the air.", consistency),
  skill("entry", "Entry", "Rip entry and splash control.", titleCraft),
  skill("difficulty", "Difficulty", "Dive list DD.", titleCraft),
  skill("body_control", "Body Control", "Spatial awareness mid-air.", iq),
  skill("consistency", "Consistency", "Hit rate across lists.", consistency),
  skill("nerves", "Nerves", "Finals composure.", clutch),
]

const NASCAR: CraftDef[] = [
  skill("speed", "Speed", "Raw pace vs the field.", peakWeapon),
  skill("racecraft", "Racecraft", "Side-drafting and passes.", titleCraft),
  skill("consistency", "Consistency", "Avoiding trouble over long runs.", consistency),
  skill("restarts", "Restarts", "Restart aggression and positioning.", liveForm),
  skill("strategy", "Strategy", "Pit / fuel / tyre windows.", iq),
  skill("car_feel", "Car Feel", "Feedback and setup communication.", consistency),
  skill("pressure", "Pressure", "Playoff / late-race composure.", clutch),
]

const WRESTLING: CraftDef[] = [
  skill("takedowns", "Takedowns", "Shot offense and finishes.", peakWeapon),
  skill("escapes", "Escapes", "Getting out from bottom.", liveForm),
  skill("control", "Control", "Riding time and top pressure.", titleCraft),
  skill("strength", "Strength", "Clinches and mat strength.", powerBurst),
  skill("conditioning", "Conditioning", "Third-period gas tank.", enduranceBase),
  skill("scramble", "Scramble", "Chaotic exchanges and recovery.", liveForm),
  skill("nerves", "Nerves", "Match-point composure.", clutch),
]

/** Fallback only if a new sport appears before a profile is added. */
const DEFAULT_CRAFT: CraftDef[] = [
  skill("technique", "Technique", "Core technical quality.", titleCraft),
  skill("power", "Power", "Explosive force.", powerBurst),
  skill("endurance", "Endurance", "Sustained output.", enduranceBase),
  skill("agility", "Agility", "Movement quickness.", liveForm),
  skill("game_sense", "Game Sense", "Reading the contest.", iq),
  skill("tactics", "Tactics", "Strategic decision-making.", titleCraft),
  skill("composure", "Composure", "Pressure performance.", clutch),
]

const BY_SPORT: Record<string, CraftDef[]> = {
  Tennis: TENNIS,
  Football: FOOTBALL,
  Basketball: BASKETBALL,
  "Formula 1": FORMULA_1,
  Athletics: ATHLETICS,
  Swimming: SWIMMING,
  Boxing: BOXING,
  "Ice Hockey": ICE_HOCKEY,
  "American Football": AMERICAN_FOOTBALL,
  Cricket: CRICKET,
  Golf: GOLF,
  Rugby: RUGBY,
  Baseball: BASEBALL,
  "Alpine Skiing": ALPINE_SKIING,
  Gymnastics: GYMNASTICS,
  Cycling: CYCLING,
  Badminton: BADMINTON,
  Volleyball: VOLLEYBALL,
  "Table Tennis": TABLE_TENNIS,
  Handball: HANDBALL,
  MMA: MMA,
  Surfing: SURFING,
  Weightlifting: WEIGHTLIFTING,
  "Figure Skating": FIGURE_SKATING,
  Biathlon: BIATHLON,
  Judo: JUDO,
  "Cross-Country Skiing": CROSS_COUNTRY_SKIING,
  Diving: DIVING,
  NASCAR: NASCAR,
  Wrestling: WRESTLING,
}

/** Sports with a dedicated craft schema (excludes the generic fallback). */
export const CRAFT_SPORTS = Object.keys(BY_SPORT).sort((a, b) =>
  a.localeCompare(b, "en")
)

export function craftSchemaForSport(sport: string): CraftDef[] {
  return BY_SPORT[sport] || DEFAULT_CRAFT
}

export function getSportCraft(athlete: Athlete): CraftSkill[] {
  const defs = craftSchemaForSport(athlete.sport)
  const s = bag(athlete)
  return defs.map((def) => {
    const base = weighted(def.weight(s))
    return {
      key: def.key,
      label: def.label,
      score: spice(athlete.id, def.key, base),
      note: def.note,
    }
  })
}

export const CRAFT_DISCLAIMER =
  "Sport craft is a modeled style profile from open ranking/title signals — not match telemetry or coaching grades. It never feeds Peak, Current, or Sports Icon."
