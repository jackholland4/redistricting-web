export interface DistrictProps {
  district: string;
  pres24: number;
  proj26: number;
  war_2022: number | null;
  war_2024: number | null;
  war_2026: number | null;
  open_seat_flag: boolean;
  open_seat_reason: string | null;
  incumbent_name: string | null;
  party: string | null;
  first_elected: number | null;
  pvi: number;
  pvi_label: string;
  centroid_lon: number;
  centroid_lat: number;
}

export interface ProjectionParams {
  npv: number;        // national swing, -15 to +15
  warScale: number;   // 0 to 1
  lambda: number;     // 0 to 1 (WAR trend extrapolation)
}

export function computeWarLive(props: DistrictProps, lambda: number): number {
  const w24 = props.war_2024 ?? 0;
  const w22 = props.war_2022 ?? w24;
  if (props.open_seat_flag) return 0;
  const raw = w24 + lambda * (w24 - w22);
  const lo = Math.min(w22, w24);
  const hi = Math.max(w22, w24);
  return Math.max(lo, Math.min(hi, raw));
}

// 2024 national presidential margin was R+1.5; adding this centers NPV=0 at a neutral environment
const NATIONAL_BASELINE = 1.5;

export function computeProjectedMargin(props: DistrictProps, params: ProjectionParams): number {
  const warLive = computeWarLive(props, params.lambda);
  return props.pres24 + NATIONAL_BASELINE + params.npv - warLive * params.warScale;
}

export function countSeats(
  features: Array<{ properties: DistrictProps }>,
  params: ProjectionParams
): { dem: number; rep: number; tossup: number } {
  let dem = 0, rep = 0, tossup = 0;
  for (const f of features) {
    const m = computeProjectedMargin(f.properties, params);
    if (Math.abs(m) < 1) tossup++;
    else if (m >= 0) dem++;
    else rep++;
  }
  return { dem, rep, tossup };
}

export function formatPVI(pvi: number): string {
  const abs = Math.abs(pvi).toFixed(1);
  if (pvi > 0.05)  return `D+${abs}`;
  if (pvi < -0.05) return `R+${abs}`;
  return "EVEN";
}

export function termCount(firstElected: number | null): number | null {
  if (!firstElected) return null;
  const congress = Math.floor((2026 - firstElected) / 2) + 1;
  return Math.max(1, congress);
}
