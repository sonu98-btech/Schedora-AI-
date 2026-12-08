export type RGB = [number, number, number];

export const colors = {
  navy: [7, 59, 112] as RGB,
  blue: [23, 104, 172] as RGB,
  lightBlue: [232, 242, 252] as RGB,
  dayBlue: [214, 232, 248] as RGB,
  border: [120, 149, 178] as RGB,
  text: [15, 23, 42] as RGB,
  secondary: [71, 85, 105] as RGB,
  lunch: [255, 240, 179] as RGB,
  lab: [240, 231, 255] as RGB,
  elective: [220, 252, 231] as RGB,
  tutorial: [232, 242, 252] as RGB,
  free: [241, 245, 249] as RGB,
  project: [254, 215, 170] as RGB,
  white: [255, 255, 255] as RGB,
};

export const sessionColors: Record<string, RGB> = {
  CORE: colors.white,
  ELECTIVE: colors.elective,
  MULTIDISCIPLINARY: colors.elective,
  OPEN: colors.elective,
  PRACTICAL: colors.lab,
  LABORATORY: colors.lab,
  LAB: colors.lab,
  TUTORIAL: colors.tutorial,
  PROJECT: colors.project,
  SEMINAR: colors.project,
  BREAK: colors.lunch,
  FREE: colors.free,
};

export function sessionColor(category: string, roomType = "", isLabRoom = false): RGB {
  const key = category.trim().toUpperCase();
  if (isLabRoom || roomType.toUpperCase() === "LABORATORY") return colors.lab;
  return sessionColors[key] ?? colors.white;
}

export const legendItems: { label: string; color: RGB }[] = [
  { label: "Core subject", color: colors.white },
  { label: "Elective", color: colors.elective },
  { label: "Practical / Lab", color: colors.lab },
  { label: "Tutorial", color: colors.tutorial },
  { label: "Project / Seminar", color: colors.project },
  { label: "Lunch break", color: colors.lunch },
  { label: "Free period", color: colors.free },
];
