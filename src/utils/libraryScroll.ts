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
 * Total height of the scroll track so scrollTop spans exactly [0, (itemCount - 1) * itemHeight].
 */
export const getLibraryTrackHeight = (
  itemCount: number,
  itemHeight: number,
  viewportHeight: number,
): number => (
  getLibraryMaxScrollTop(itemCount, itemHeight) + Math.max(0, viewportHeight)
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
  const delta = position - clampedCurrent;

  // Stay on current item inside the deadband around its center.
  if (Math.abs(delta) < 0.5 + hysteresis) {
    return clampedCurrent;
  }

  // When crossing a boundary by a single step or jumping multiple items,
  // choose the nearest item symmetrically so upward travel crosses back
  // cleanly into index 0 (landing page) at <= 0.5 - hysteresis.
  if (delta > 0) {
    return clamp(Math.floor(position + 0.5 - hysteresis), 0, maxIndex);
  }
  return clamp(Math.ceil(position - 0.5 + hysteresis), 0, maxIndex);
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
 * Maps an item index in [0, maxItemIndex] back to normalized scrubber progress [0, 1].
 */
export const itemIndexToScrubProgress = (itemIndex: number, maxItemIndex: number): number => {
  if (maxItemIndex <= 0) return 0;
  return clamp(itemIndex / maxItemIndex, 0, 1);
};

/**
 * Resolves the snap target index when releasing the scrubber, allowing index 0
 * (the landing page) instead of clamping to the first card pack.
 */
export const resolveScrubReleaseIndex = (
  scrollTop: number,
  itemHeight: number,
  maxItemIndex: number,
): number => {
  if (maxItemIndex <= 0 || itemHeight <= 0) return 0;
  return clamp(Math.round(scrollTop / itemHeight), 0, maxItemIndex);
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
