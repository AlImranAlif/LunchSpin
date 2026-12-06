import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import type { WheelSegment } from '../types/lunch';
import {
  computeTargetRotation,
  computeWheelSlices,
  describeSvgSector,
  getSliceIndexAtPointer,
  pickWeightedSlice,
  truncateWheelLabel,
} from '../utils/wheelMath';
import { playResultChime, playTickSound } from '../utils/sound';

interface SpinningWheelProps {
  segments: WheelSegment[];
  spinLabel?: string;
  soundEnabled: boolean;
  disabled?: boolean;
  onSpinStart?: () => void;
  onSpinComplete: (selected: WheelSegment) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
}

const WHEEL_CENTER = 200;
const WHEEL_RADIUS = 178;

export function SpinningWheel({
  segments,
  spinLabel = 'SPIN',
  soundEnabled,
  disabled = false,
  onSpinStart,
  onSpinComplete,
  emptyTitle = 'No active options',
  emptyDescription = 'Add or enable at least one option to spin the wheel.',
  emptyActionLabel,
  onEmptyAction,
}: SpinningWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerKick, setPointerKick] = useState(false);

  const rotationRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const kickTimeoutRef = useRef<number | null>(null);

  const slices = useMemo(() => computeWheelSlices(segments), [segments]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (kickTimeoutRef.current !== null) window.clearTimeout(kickTimeoutRef.current);
    };
  }, []);

  // Reset rotation safely if segments count drops to 0
  useEffect(() => {
    if (segments.length === 0 && !isSpinning) {
      rotationRef.current = 0;
      setRotation(0);
    }
  }, [segments.length, isSpinning]);

  const handleSpin = () => {
    if (isSpinning || disabled || slices.length === 0) return;

    const chosenSlice = pickWeightedSlice(slices);
    const startRotation = rotationRef.current;
    const targetRotation = computeTargetRotation(
      startRotation,
      chosenSlice,
      slices.length === 1 ? 3 : 6
    );

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReducedMotion ? 220 : 3800;

    setIsSpinning(true);
    onSpinStart?.();

    let lastSliceIdx = getSliceIndexAtPointer(slices, startRotation);
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth realistic wheel deceleration
      const eased = 1 - Math.pow(1 - progress, 3.6);
      const currentDeg = startRotation + (targetRotation - startRotation) * eased;

      rotationRef.current = currentDeg;
      setRotation(currentDeg);

      const currentIdx = getSliceIndexAtPointer(slices, currentDeg);
      if (currentIdx !== lastSliceIdx && progress < 0.98) {
        lastSliceIdx = currentIdx;
        playTickSound(soundEnabled);
        setPointerKick(true);
        if (kickTimeoutRef.current !== null) {
          window.clearTimeout(kickTimeoutRef.current);
        }
        kickTimeoutRef.current = window.setTimeout(() => {
          setPointerKick(false);
        }, 70);
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rotationRef.current = targetRotation;
        setRotation(targetRotation);
        setIsSpinning(false);
        setPointerKick(false);
        playResultChime(soundEnabled, false);
        onSpinComplete(chosenSlice.segment);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  if (slices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50/80 px-6 py-14 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-stone-200/70 text-stone-600">
          <RotateCw className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-semibold text-stone-900">{emptyTitle}</h3>
        <p className="mt-1.5 max-w-sm text-sm text-stone-600">{emptyDescription}</p>
        {emptyActionLabel && onEmptyAction && (
          <button
            type="button"
            onClick={onEmptyAction}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 whitespace-nowrap"
          >
            {emptyActionLabel}
          </button>
        )}
      </div>
    );
  }

  const labelMaxChars = slices.length > 9 ? 13 : slices.length > 6 ? 16 : 20;
  const labelFontSize = slices.length > 10 ? 10.5 : slices.length > 7 ? 11.5 : 13;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[340px] sm:max-w-[390px] select-none">
        {/* Top 12 o'clock Pointer */}
        <div
          className={`pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1.5 transition-transform duration-75 ${
            pointerKick ? '-rotate-12 scale-105' : 'rotate-0'
          }`}
          aria-hidden="true"
        >
          <svg width="34" height="38" viewBox="0 0 34 38" fill="none">
            <path
              d="M17 36L4 8C2.8 5.2 4.8 2 7.9 2H26.1C29.2 2 31.2 5.2 30 8L17 36Z"
              fill="#1C1917"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <circle cx="17" cy="11" r="3.5" fill="#EA580C" />
          </svg>
        </div>

        {/* Wheel SVG */}
        <svg
          viewBox="0 0 400 400"
          className="h-auto w-full drop-shadow-sm"
          role="img"
          aria-label="Interactive lunch spinning wheel"
        >
          {/* Outer Rim */}
          <circle cx={WHEEL_CENTER} cy={WHEEL_CENTER} r={192} fill="#1C1917" />
          <circle
            cx={WHEEL_CENTER}
            cy={WHEEL_CENTER}
            r={184}
            fill="none"
            stroke="#44403C"
            strokeWidth="2"
          />

          {/* Rotating Wheel Group */}
          <g
            style={{
              transform: `rotate(${rotation}deg)`,
              transformOrigin: `${WHEEL_CENTER}px ${WHEEL_CENTER}px`,
            }}
          >
            {slices.length === 1 ? (
              <g>
                <circle
                  cx={WHEEL_CENTER}
                  cy={WHEEL_CENTER}
                  r={WHEEL_RADIUS}
                  fill={slices[0].segment.color}
                />
                <text
                  x={WHEEL_CENTER}
                  y={WHEEL_CENTER - 76}
                  fill={slices[0].segment.textColor}
                  fontSize={15}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {truncateWheelLabel(slices[0].segment.label, 22)}
                </text>
              </g>
            ) : (
              slices.map((slice) => {
                const pathD = describeSvgSector(
                  WHEEL_CENTER,
                  WHEEL_CENTER,
                  WHEEL_RADIUS,
                  slice.startDeg,
                  slice.endDeg
                );

                // Orient label radially without ever flipping upside down
                const isLeftHalf = slice.midDeg > 180;
                const textRotate = isLeftHalf ? slice.midDeg + 90 : slice.midDeg - 90;
                const labelOffset = isLeftHalf ? -WHEEL_RADIUS * 0.57 : WHEEL_RADIUS * 0.57;

                // Boundary peg coordinates on the outer rim
                const pegRad = ((slice.startDeg - 90) * Math.PI) / 180;
                const pegX = WHEEL_CENTER + 184 * Math.cos(pegRad);
                const pegY = WHEEL_CENTER + 184 * Math.sin(pegRad);

                return (
                  <g key={slice.segment.id}>
                    <path
                      d={pathD}
                      fill={slice.segment.color}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <g
                      transform={`rotate(${textRotate} ${WHEEL_CENTER} ${WHEEL_CENTER})`}
                    >
                      <text
                        x={WHEEL_CENTER + labelOffset}
                        y={WHEEL_CENTER}
                        fill={slice.segment.textColor}
                        fontSize={labelFontSize}
                        fontWeight={600}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ letterSpacing: '-0.01em' }}
                      >
                        {truncateWheelLabel(slice.segment.label, labelMaxChars)}
                      </text>
                    </g>
                    <circle cx={pegX} cy={pegY} r={3.2} fill="#FAF9F7" />
                  </g>
                );
              })
            )}
            {slices.map((slice, index) => {
              if (!slice.segment.imageUrl) return null;
              const angle = ((slice.midDeg - 90) * Math.PI) / 180;
              const imageX = WHEEL_CENTER + Math.cos(angle) * 139 - 15;
              const imageY = WHEEL_CENTER + Math.sin(angle) * 139 - 15;
              const clipId = `wheel-food-image-${index}`;
              return (
                <g key={`image-${slice.segment.id}`} aria-hidden="true">
                  <defs>
                    <clipPath id={clipId}><circle cx={imageX + 15} cy={imageY + 15} r="15" /></clipPath>
                  </defs>
                  <circle cx={imageX + 15} cy={imageY + 15} r="16.5" fill="white" />
                  <image href={slice.segment.imageUrl} x={imageX} y={imageY} width="30" height="30" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
                </g>
              );
            })}
          </g>

          {/* Center Hub Ring */}
          <circle
            cx={WHEEL_CENTER}
            cy={WHEEL_CENTER}
            r={34}
            fill="#FFFFFF"
            stroke="#1C1917"
            strokeWidth="4"
          />
        </svg>

        {/* Interactive Center Hub Button */}
        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning || disabled}
          aria-label={spinLabel}
          className="absolute left-1/2 top-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#1C1917] text-xs font-bold tracking-wider text-white transition-transform hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
        >
          {isSpinning ? '···' : 'SPIN'}
        </button>
      </div>

      {/* Prominent Primary SPIN CTA */}
      <button
        type="button"
        onClick={handleSpin}
        disabled={isSpinning || disabled}
        className="mt-5 inline-flex min-h-[48px] min-w-[200px] items-center justify-center gap-2.5 rounded-xl bg-[#EA580C] px-7 py-3 text-base font-semibold text-white shadow-sm transition-all hover:bg-orange-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 whitespace-nowrap"
      >
        <RotateCw className={`h-4 w-4 ${isSpinning ? 'animate-spin' : ''}`} />
        <span>{isSpinning ? 'Spinning...' : spinLabel}</span>
      </button>
    </div>
  );
}
