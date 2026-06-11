export type Category =
  | "Safe D" | "Likely D" | "Lean D" | "Tilt D"
  | "Tossup"
  | "Tilt R" | "Lean R" | "Likely R" | "Safe R";

export function colorForMargin(margin: number): string {
  if (margin >= 15)  return "#003388";
  if (margin >= 10)  return "#5577BB";
  if (margin >= 5)   return "#99AAEE";
  if (margin >= 1)   return "#DDDDFF";
  if (margin > -1)   return "#EBEBEB";
  if (margin >= -5)  return "#FFE0D0";
  if (margin >= -10) return "#EE9988";
  if (margin >= -15) return "#CC4433";
  return "#880000";
}

export function borderForMargin(margin: number): string {
  if (margin >= 15)  return "#002266";
  if (margin >= 10)  return "#3355AA";
  if (margin >= 5)   return "#7788CC";
  if (margin >= 1)   return "#AABBDD";
  if (margin > -1)   return "#AAAAAA";
  if (margin >= -5)  return "#DDBBAA";
  if (margin >= -10) return "#CC7766";
  if (margin >= -15) return "#AA2211";
  return "#660000";
}

export function categoryForMargin(margin: number): Category {
  if (margin >= 15)  return "Safe D";
  if (margin >= 10)  return "Likely D";
  if (margin >= 5)   return "Lean D";
  if (margin >= 1)   return "Tilt D";
  if (margin > -1)   return "Tossup";
  if (margin >= -5)  return "Tilt R";
  if (margin >= -10) return "Lean R";
  if (margin >= -15) return "Likely R";
  return "Safe R";
}

export const CATEGORY_COLORS: Record<Category, string> = {
  "Safe D":    "#003388",
  "Likely D":  "#5577BB",
  "Lean D":    "#99AAEE",
  "Tilt D":    "#DDDDFF",
  "Tossup":    "#EBEBEB",
  "Tilt R":    "#FFE0D0",
  "Lean R":    "#EE9988",
  "Likely R":  "#CC4433",
  "Safe R":    "#880000",
};

export type ColorMode = 'margin' | 'win';

export function colorForWin(margin: number): string {
  if (margin > 1)  return '#1A4F9C';
  if (margin < -1) return '#B01B1B';
  return '#999999';
}

export function colorForWinFlip(margin: number): string {
  if (margin > 1)  return '#0A2550';
  if (margin < -1) return '#5C0A0A';
  return '#555555';
}

export function borderForWin(margin: number): string {
  if (margin > 1)  return '#0D3070';
  if (margin < -1) return '#7A1212';
  return '#666666';
}

export function formatMargin(margin: number): string {
  const abs = Math.abs(margin).toFixed(1);
  if (margin > 0.05)  return `D+${abs}`;
  if (margin < -0.05) return `R+${abs}`;
  return "EVEN";
}
