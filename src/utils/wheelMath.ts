import type { WheelSegment } from '../types/lunch';

export interface ComputedSlice {
  segment: WheelSegment;
  index: number;
  startDeg: number;
  endDeg: number;
  midDeg: number;
  spanDeg: number;
}

/**
 * Computes slice angular boundaries clockwise starting from 0 deg (12 o'clock).
 */
export function computeWheelSlices(segments: WheelSegment[]): ComputedSlice[] {
  if (segments.length === 0) return [];
  const totalWeight = segments.reduce((sum, s) => sum + Math.max(0.01, s.weight), 0);

  let cursor = 0;
  return segments.map((segment, index) => {
    const safeWeight = Math.max(0.01, segment.weight);
    const spanDeg = (safeWeight / totalWeight) * 360;
    const startDeg = cursor;
    const endDeg = index === segments.length - 1 ? 360 : cursor + spanDeg;
    const midDeg = (startDeg + endDeg) / 2;
    cursor = endDeg;

    return {
      segment,
      index,
      startDeg,
      endDeg,
      midDeg,
      spanDeg: endDeg - startDeg,
    };
  });
}

/**
 * Picks a weighted random index fairly proportional to segment weights.
 */
export function pickWeightedSlice(slices: ComputedSlice[]): ComputedSlice {
  const totalWeight = slices.reduce((sum, s) => sum + Math.max(0.01, s.segment.weight), 0);
  let roll = Math.random() * totalWeight;

  for (const slice of slices) {
    roll -= Math.max(0.01, slice.segment.weight);
    if (roll <= 0) {
      return slice;
    }
  }

  return slices[slices.length - 1];
}

/**
 * Calculates cumulative clockwise rotation angle so that the chosen slice
 * lands squarely under the top 12 o'clock pointer (0 deg).
 */
export function computeTargetRotation(
  currentRotation: number,
  chosenSlice: ComputedSlice,
  extraRevolutions = 6
): number {
  const safeJitter = (Math.random() - 0.5) * chosenSlice.spanDeg * 0.6;
  const targetPointOnWheel = (chosenSlice.midDeg + safeJitter + 360) % 360;
  const desiredMod = (360 - targetPointOnWheel) % 360;

  const currentMod = ((currentRotation % 360) + 360) % 360;
  const deltaMod = (desiredMod - currentMod + 360) % 360;

  return currentRotation + extraRevolutions * 360 + deltaMod;
}

/**
 * Given the current wheel clockwise rotation (degrees), determines which slice
 * is currently positioned under the top 12 o'clock pointer.
 */
export function getSliceIndexAtPointer(
  slices: ComputedSlice[],
  rotationDeg: number
): number {
  if (slices.length === 0) return -1;
  const pointerAngleOnWheel = ((360 - (rotationDeg % 360)) + 360) % 360;
  const found = slices.findIndex(
    (s) => pointerAngleOnWheel >= s.startDeg && pointerAngleOnWheel < s.endDeg
  );
  return found === -1 ? 0 : found;
}

/**
 * Generates an SVG arc sector path centered at (cx, cy) with radius r.
 * Angles are in degrees clockwise from 12 o'clock.
 */
export function describeSvgSector(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const startRad = ((startDeg - 90) * Math.PI) / 180;
  const endRad = ((endDeg - 90) * Math.PI) / 180;

  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);

  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(3)} ${y1.toFixed(3)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z`;
}

export function truncateWheelLabel(text: string, maxChars: number): string {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(3, maxChars - 1)).trimEnd()}…`;
}
