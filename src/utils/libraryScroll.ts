export interface ResolveFocusedItemIndexInput {
  currentIndex: number;
  hysteresis?: number;
  itemCount: number;
  itemHeight: number;
  scrollTop: number;
}

export interface WheelCardTransformInput {
  itemHeight: number;
  itemIndex: number;
  maxAngle: number;
  radius: number;
  scrollTop: number;
  wheelWidth?: number;
}

export interface WheelCardTransform {
  angleDeg: number;
  arcY: number;
  opacity: number;
  relativePos: number;
  scale: number;
  translateX: number;
  zIndex: number;
}

const DEFAULT_HYSTERESIS = 0.08;
const BOUNDARY_EPSILON_PX = 1;

export const clamp = (value: number, min: number, max: number): number => (
  Math.max(min, Math.min(max, value))
);

/**
 * Maximum scrollTop that centers the final item (index = itemCount - 1).
 */
export const getLibraryMaxScrollTop = (itemCount: number, itemHeight: number): number => (
  Math.max(0, itemCount - 1) * itemHeight
);

/**
 * Resolves the active item index from scrollTop with boundary guarantees and
 * small midpoint hysteresis so scrolling back to the start cleanly selects
 * index 0 (the landing page) without midpoint flicker or Math.round(0.5) bias.
 */
export const resolveFocusedItemIndex = ({
  currentIndex,
  hysteresis = DEFAULT_HYSTERESIS,
  itemCount,
  itemHeight,
  scrollTop,
}: ResolveFocusedItemIndexInput): number => {
  if (itemCount <= 1 || itemHeight <= 0) return 0;

  const maxIndex = itemCount - 1;
  const maxScrollTop = maxIndex * itemHeight;

  if (scrollTop <= BOUNDARY_EPSILON_PX) return 0;
  if (scrollTop >= maxScrollTop - BOUNDARY_EPSILON_PX) return maxIndex;

  const clampedCurrent = clamp(currentIndex, 0, maxIndex);
  const position = clamp(scrollTop / itemHeight, 0, maxIndex);
  // Hysteresis only applies near the current stop. A multi-pack jump
  // should resolve to the closest card regardless of travel direction.
  if (Math.abs(position - clampedCurrent) < 0.5 + hysteresis) return clampedCurrent;
  return Math.round(position);
};

/**
 * Maps normalized scrubber progress [0, 1] across [0, maxItemIndex], where
 * 0 is the landing page ("intro-card") and 1..maxItemIndex are the card packs.
 */
export const scrubProgressToItemPosition = (progress: number, maxItemIndex: number): number => {
  if (maxItemIndex <= 0) return 0;
  return clamp(progress, 0, 1) * maxItemIndex;
};

/**
 * Computes the curved wheel transform for a card directly from scrollTop and
 * itemIndex without depending on container clientHeight vs window.innerHeight.
 */
export const getWheelCardTransform = ({
  itemHeight,
  itemIndex,
  maxAngle,
  radius,
  scrollTop,
  wheelWidth,
}: WheelCardTransformInput): WheelCardTransform => {
  const dist = itemIndex * itemHeight - scrollTop;
  const relativePos = dist / (wheelWidth ? 360 : 600);
  const angleDeg = relativePos * maxAngle;
  const angleRad = (angleDeg * Math.PI) / 180;
  const translateX = (Math.cos(angleRad) * radius) - radius + (wheelWidth ? 0 : 50);
  const arcY = Math.sin(angleRad) * radius;
  const scale = Math.max(0, 1 - Math.abs(relativePos) * 0.4);
  const opacity = Math.max(0, 1 - Math.abs(relativePos) * 0.6);
  const zIndex = Math.round(100 - Math.abs(relativePos) * 100);

  return {
    angleDeg,
    arcY,
    opacity,
    relativePos,
    scale,
    translateX,
    zIndex,
  };
};
