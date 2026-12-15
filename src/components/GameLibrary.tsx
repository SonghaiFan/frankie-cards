import React, { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { ConversationGame } from "../types/ConversationGame";
import CardPack from "./CardPack";
import { useTranslation } from "react-i18next";
import GameInfoPanel from "./GameInfoPanel";
import GameIntroPanel from "./GameIntroPanel";
import KneeConversationIllustration from "./KneeConversationIllustration";
import FrankieBrand from "./FrankieBrand";
import { useEasterEgg } from "../hooks/useEasterEgg";
import {
  COMPACT_LANDSCAPE_QUERY,
  LIBRARY_DESKTOP_QUERY,
  useMediaQuery,
} from "../hooks/useMediaQuery";
import {
  clamp,
  getLibraryTrackHeight,
  getWheelCardTransform,
  resolveFocusedItemIndex,
  resolveScrubReleaseIndex,
  scrubProgressToItemPosition,
} from "../utils/libraryScroll";


interface QuickGameLibraryProps {
  games: ConversationGame[];
  isCustomMode?: boolean;
  isLoading?: boolean;
  onStartGame: (game: ConversationGame) => void;
  onSwitchToCustom: () => void;
}

interface PullGesture {
  lastDistance: number;
  maxDistance: number;
  startY: number;
}

const PULL_ACTION_THRESHOLD = 72;
const MAX_PULL_DISTANCE = 112;
const NOOP = () => {};

const createCompanionColor = (color?: string) => {
  if (!color) return undefined;
  const normalized = color.replace("#", "");
  const expanded = normalized.length === 3
    ? normalized.split("").map((character) => character + character).join("")
    : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) return color;

  const channels = [0, 2, 4].map((offset) => parseInt(expanded.slice(offset, offset + 2), 16));
  const luminance = (0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]) / 255;
  const target = luminance < 0.42 ? 255 : 13;
  const amount = luminance < 0.42 ? 0.28 : 0.2;
  const mixed = channels.map((channel) => Math.round(channel + (target - channel) * amount));

  return `#${mixed.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
};

const createThemeMeshPalette = (colors: string[]) => {
  const palette = colors.filter(Boolean);
  const fallback = ["#89c7dc", "#707fc2", "#ff707a", "#ff9c48", "#ef7fba"];

  if (palette.length === 0) return fallback;

  return Array.from({ length: 5 }, (_, index) => palette[index % palette.length]);
};

const panelVariants = {
  enter: (direction: number) => ({
    y: direction > 0 ? 22 : -22,
    opacity: 0,
    pointerEvents: "none" as const,
  }),
  center: {
    y: 0,
    opacity: 1,
    pointerEvents: "auto" as const,
  },
  exit: (direction: number) => ({
    y: direction > 0 ? -18 : 18,
    opacity: 0,
    pointerEvents: "none" as const,
  }),
};

const deceleratingEase = [0.16, 1, 0.3, 1] as const;

interface MobilePackProgressProps {
  activeItemIndex: number;
  games: ConversationGame[];
  label: string;
  onScrubProgress: (progress: number) => void;
  onScrubEnd: () => void;
  onScrubStart: () => void;
  onSelectItemIndex: (itemIndex: number) => void;
  uiColor: string;
}

const MobilePackProgress = memo(function MobilePackProgress({
  activeItemIndex,
  games,
  label,
  onScrubProgress,
  onScrubEnd,
  onScrubStart,
  onSelectItemIndex,
  uiColor,
}: MobilePackProgressProps) {
  const activePointerRef = useRef<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const trackBoundsRef = useRef<{ end: number; start: number } | null>(null);

  const measureTrackBounds = useCallback(() => {
    const track = trackRef.current;
    const firstSlot = track?.firstElementChild as HTMLElement | null;
    const lastSlot = track?.lastElementChild as HTMLElement | null;
    if (!track || !firstSlot || !lastSlot) {
      trackBoundsRef.current = null;
      return null;
    }

    const firstRect = firstSlot.getBoundingClientRect();
    const lastRect = lastSlot.getBoundingClientRect();
    const bounds = {
      start: firstRect.top + firstRect.height / 2,
      end: lastRect.top + lastRect.height / 2,
    };
    trackBoundsRef.current = bounds;
    return bounds;
  }, []);

  const scrubFromPointerPosition = useCallback((clientY: number) => {
    if (games.length === 0) return;
    const bounds = trackBoundsRef.current ?? measureTrackBounds();
    if (!bounds) return;

    const progress = bounds.end === bounds.start
      ? 0
      : clamp((clientY - bounds.start) / (bounds.end - bounds.start), 0, 1);
    onScrubProgress(progress);
  }, [games.length, measureTrackBounds, onScrubProgress]);

  const clampedActiveIndex = clamp(activeItemIndex, 0, games.length);

  return (
    <div
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemax={games.length}
      aria-valuemin={0}
      aria-valuenow={clampedActiveIndex}
      className="absolute left-0 top-1/2 z-40 -translate-y-1/2 cursor-ns-resize touch-none px-3 py-4 outline-none focus-visible:rounded-full"
      data-mobile-pack-progress
      onKeyDown={(event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown" && event.key !== "Home" && event.key !== "End") return;
        event.preventDefault();
        if (event.key === "Home") {
          onSelectItemIndex(0);
          return;
        }
        if (event.key === "End") {
          onSelectItemIndex(games.length);
          return;
        }
        const offset = event.key === "ArrowUp" ? -1 : 1;
        onSelectItemIndex(clamp(clampedActiveIndex + offset, 0, games.length));
      }}
      onLostPointerCapture={(event) => {
        if (activePointerRef.current !== event.pointerId) return;
        activePointerRef.current = null;
        trackBoundsRef.current = null;
        onScrubEnd();
      }}
      onPointerCancel={(event) => {
        if (activePointerRef.current !== event.pointerId) return;
        activePointerRef.current = null;
        trackBoundsRef.current = null;
        onScrubEnd();
      }}
      onPointerDown={(event) => {
        if (!event.isPrimary) return;
        activePointerRef.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.focus({ preventScroll: true });
        measureTrackBounds();
        onScrubStart();
        scrubFromPointerPosition(event.clientY);
      }}
      onPointerMove={(event) => {
        if (activePointerRef.current !== event.pointerId) return;
        scrubFromPointerPosition(event.clientY);
      }}
      onPointerUp={(event) => {
        if (activePointerRef.current !== event.pointerId) return;
        activePointerRef.current = null;
        trackBoundsRef.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        onScrubEnd();
      }}
      role="slider"
      style={{ color: uiColor }}
      tabIndex={0}
    >
      <div ref={trackRef} aria-hidden="true" className="flex flex-col items-center gap-1">
        {/* Top stop represents index 0: the landing page ("聊会儿么" / "Have a Talk") */}
        <span key="intro-stop" className="flex h-2.5 w-2.5 items-center justify-center mb-0.5">
          <span
            className={`h-1.5 w-1.5 transform-gpu rounded-full border border-current transition-[transform,opacity,background-color] duration-150 motion-reduce:transition-none ${
              clampedActiveIndex === 0 ? "scale-[1.45] bg-current opacity-100" : "scale-100 bg-transparent opacity-45"
            }`}
          />
        </span>
        {games.map((game, index) => {
          const itemIndex = index + 1;
          const isActive = itemIndex === clampedActiveIndex;

          return (
            <span key={game.testID} className="flex h-2 w-2 items-center justify-center">
              <span
                className={`h-1 w-1 transform-gpu rounded-full bg-current transition-[transform,opacity] duration-150 motion-reduce:transition-none ${
                  isActive ? "scale-[2] opacity-100" : "scale-100 opacity-30"
                }`}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
});

interface ThemeColorBlurLayerProps {
  isActive: boolean;
  palette: string[];
  reducedMotion: boolean | null;
  skipInitialAnimation?: boolean;
}

const ThemeColorBlurLayer = memo(function ThemeColorBlurLayer({
  isActive,
  palette,
  reducedMotion,
  skipInitialAnimation = false,
}: ThemeColorBlurLayerProps) {
  return (
    <motion.div
      aria-hidden="true"
      initial={reducedMotion || skipInitialAnimation ? false : { opacity: 0 }}
      animate={{ opacity: isActive ? 1 : 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.72, ease: "easeOut" }}
      className="theme-color-blur-background pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        "--theme-mesh-1": palette[0],
        "--theme-mesh-2": palette[1],
        "--theme-mesh-3": palette[2],
        "--theme-mesh-4": palette[3],
        "--theme-mesh-5": palette[4],
      } as React.CSSProperties}
    >
      <div className="theme-color-blur-mesh">
        <div className="theme-color-blur-field theme-color-blur-field-primary" />
        <div className="theme-color-blur-field theme-color-blur-field-secondary" />
      </div>
    </motion.div>
  );
});

interface ThemeColorBlurBackgroundProps {
  gameId: string;
  palette: string[];
  reducedMotion: boolean | null;
}

interface ThemeLayerState {
  gameId: string;
  palette: string[];
  skipInitialAnimation?: boolean;
}

const ThemeColorBlurBackground = memo(function ThemeColorBlurBackground({
  gameId,
  palette,
  reducedMotion,
}: ThemeColorBlurBackgroundProps) {
  const paletteKey = palette.join("|");
  const stablePalette = useMemo(() => palette, [paletteKey]);
  const [layers, setLayers] = useState<ThemeLayerState[]>(() => ([{
    gameId,
    palette: stablePalette,
    skipInitialAnimation: true,
  }]));

  useEffect(() => {
    if (reducedMotion) {
      setLayers([{ gameId, palette: stablePalette, skipInitialAnimation: true }]);
      return;
    }

    let removalTimer: number | null = null;
    // Coalesce rapid pack changes during fast scrolling so we don't churn
    // overlapping full-screen blurred layers on every passed item.
    const commitTimer = window.setTimeout(() => {
      setLayers((currentLayers) => {
        const activeLayer = currentLayers[currentLayers.length - 1];
        if (activeLayer.gameId === gameId && activeLayer.palette.join("|") === paletteKey) {
          return currentLayers;
        }
        return [activeLayer, { gameId, palette: stablePalette }];
      });

      removalTimer = window.setTimeout(() => {
        setLayers((currentLayers) => currentLayers.slice(-1));
      }, 780);
    }, 60);

    return () => {
      window.clearTimeout(commitTimer);
      if (removalTimer !== null) window.clearTimeout(removalTimer);
    };
  }, [gameId, paletteKey, reducedMotion, stablePalette]);

  return (
    <>
      {layers.map((layer, index) => (
        <ThemeColorBlurLayer
          key={`${layer.gameId}-${layer.palette.join("|")}`}
          isActive={index === layers.length - 1}
          palette={layer.palette}
          reducedMotion={reducedMotion}
          skipInitialAnimation={layer.skipInitialAnimation}
        />
      ))}
    </>
  );
});

interface CardWheelProps {
  allItems: ConversationGame[];
  cardHeight: number;
  cardWidth: number;
  containerRef: React.RefObject<HTMLDivElement>;
  focusedGameId: string;
  isLaunching: boolean;
  itemHeight: number;
  maxAngle: number;
  onSelectCard: (game: ConversationGame, index: number) => void;
  radius: number;
  reducedMotion: boolean | null;
  wheelWidth?: number;
  visibleRange: number;
}

const CardWheel = memo(function CardWheel({
  allItems,
  cardHeight,
  cardWidth,
  containerRef,
  focusedGameId,
  isLaunching,
  itemHeight,
  maxAngle,
  onSelectCard,
  radius,
  reducedMotion,
  wheelWidth,
  visibleRange,
}: CardWheelProps) {
  const [isEntranceVisible, setIsEntranceVisible] = useState(Boolean(reducedMotion));
  const [hasCompletedEntrance, setHasCompletedEntrance] = useState(Boolean(reducedMotion));
  const itemNodeMapRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const cardSizeStyle = useMemo<React.CSSProperties>(
    () => ({ width: `${cardWidth}px`, height: `${cardHeight}px` }),
    [cardHeight, cardWidth],
  );

  useEffect(() => {
    if (reducedMotion) {
      setIsEntranceVisible(true);
      setHasCompletedEntrance(true);
      return;
    }

    const entranceFrame = window.requestAnimationFrame(() => setIsEntranceVisible(true));
    const entranceTimer = window.setTimeout(() => setHasCompletedEntrance(true), 1100);
    return () => {
      window.cancelAnimationFrame(entranceFrame);
      window.clearTimeout(entranceTimer);
    };
  }, [reducedMotion]);

  const focusedItemIndex = useMemo(() => {
    const found = allItems.findIndex((game) => game.testID === focusedGameId);
    return found >= 0 ? found : 0;
  }, [allItems, focusedGameId]);

  const [windowCenterIndex, setWindowCenterIndex] = useState(focusedItemIndex);
  const windowCenterRef = useRef(focusedItemIndex);
  windowCenterRef.current = windowCenterIndex;

  const renderWindow = useMemo(() => {
    const buffer = Math.ceil(visibleRange) + 4;
    const start = Math.max(0, windowCenterIndex - buffer);
    const end = Math.min(allItems.length - 1, windowCenterIndex + buffer);
    const items: Array<{ game: ConversationGame; index: number }> = [];
    for (let i = start; i <= end; i += 1) {
      items.push({ game: allItems[i], index: i });
    }
    return items;
  }, [allItems, visibleRange, windowCenterIndex]);

  const applyWheelTransforms = useCallback((scrollTop: number) => {
    const scrollCenter = clamp(Math.round(scrollTop / itemHeight), 0, Math.max(0, allItems.length - 1));
    if (Math.abs(scrollCenter - windowCenterRef.current) >= 2) {
      windowCenterRef.current = scrollCenter;
      setWindowCenterIndex(scrollCenter);
    }

    itemNodeMapRef.current.forEach((node, index) => {
      const { angleDeg, arcY, opacity, relativePos, scale, translateX, zIndex } =
        getWheelCardTransform({
          itemHeight,
          itemIndex: index,
          maxAngle,
          radius,
          scrollTop,
          wheelWidth,
        });

      const isVisible = Math.abs(relativePos) <= visibleRange;
      if (!isVisible) {
        if (node.style.visibility !== "hidden") {
          node.style.visibility = "hidden";
          node.style.pointerEvents = "none";
          node.style.opacity = "0";
        }
        return;
      }

      if (node.style.visibility !== "visible") {
        node.style.visibility = "visible";
        node.style.pointerEvents = "auto";
      }
      node.style.transform = `translate3d(${translateX.toFixed(2)}px, ${arcY.toFixed(2)}px, 0) rotateZ(${angleDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      node.style.opacity = opacity.toFixed(3);
      node.style.zIndex = String(zIndex);
    });
  }, [allItems.length, itemHeight, maxAngle, radius, visibleRange, wheelWidth]);

  // Apply transforms synchronously after renderWindow updates so newly mounted
  // cards never flash at (0, 0) for a frame.
  useLayoutEffect(() => {
    const container = containerRef.current;
    applyWheelTransforms(container?.scrollTop ?? 0);
  }, [applyWheelTransforms, containerRef, renderWindow]);

  // Drive all per-frame wheel transforms directly on the DOM in rAF with ZERO
  // React re-renders during scroll.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let frame: number | null = null;
    const flush = () => {
      frame = null;
      applyWheelTransforms(container.scrollTop);
    };
    const handleScroll = () => {
      if (frame === null) frame = window.requestAnimationFrame(flush);
    };

    flush();
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", handleScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [applyWheelTransforms, containerRef]);

  const handleToggleCard = useCallback((game: ConversationGame) => {
    const index = allItems.findIndex((item) => item.testID === game.testID);
    if (index >= 0) onSelectCard(game, index);
  }, [allItems, onSelectCard]);

  return (
    <motion.div
      data-layer="card-wheel"
      animate={{ x: isLaunching ? "-115vw" : 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.72,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="library-card-wheel absolute top-0 left-0 bottom-0 w-[400px] xl:w-[500px] pointer-events-none z-20 flex items-center overflow-visible will-change-transform"
      style={wheelWidth ? { width: `${wheelWidth}px` } : undefined}
    >
      <div className="relative w-full h-full">
        {renderWindow.map(({ game, index }) => {
          const isPlaceholder = game.testID === "intro-card" || game.testID === "end-card";
          const distanceFromFocus = Math.abs(index - focusedItemIndex);
          const entranceRotation = index <= focusedItemIndex ? -2.4 : 2.4;

          return (
            <div
              key={game.testID}
              ref={(node) => {
                if (node) itemNodeMapRef.current.set(index, node);
                else itemNodeMapRef.current.delete(index);
              }}
              className="library-card-wheel-item absolute left-4 top-1/2 w-full flex transform-gpu justify-center will-change-transform"
              style={{
                marginTop: `${cardHeight / -2}px`,
                visibility: "hidden",
                pointerEvents: "none",
              }}
            >
              <motion.div
                data-card-entrance
                initial={false}
                animate={isEntranceVisible || hasCompletedEntrance
                  ? { opacity: 1, rotate: 0, scale: 1, y: 0 }
                  : {
                      opacity: 0,
                      rotate: entranceRotation,
                      scale: 0.975,
                      y: 16,
                    }}
                transition={{
                  duration: reducedMotion ? 0 : 0.82,
                  delay: reducedMotion || hasCompletedEntrance ? 0 : 0.08 + Math.min(distanceFromFocus, 3) * 0.055,
                  ease: deceleratingEase,
                }}
                style={{ transformOrigin: "50% 58%" }}
              >
                <CardPack
                  allowMinimalClick={true}
                  game={game}
                  index={index}
                  isSelected={focusedGameId === game.testID}
                  isHovered={false}
                  onToggle={handleToggleCard}
                  onHoverStart={NOOP}
                  onHoverEnd={NOOP}
                  minimal={isPlaceholder}
                  disableEntranceAnimation={true}
                  style={cardSizeStyle}
                  className="relative cursor-pointer group shadow-2xl rounded-3xl"
                />
              </motion.div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
});

const QuickGameLibrary: React.FC<QuickGameLibraryProps> = ({
  games,
  isCustomMode = false,
  isLoading = false,
  onStartGame,
  onSwitchToCustom,
}) => {
  const reducedMotion = useReducedMotion();
  const [focusedGameId, setFocusedGameId] = useState<string>("intro-card");
  const [direction, setDirection] = useState(1); // 1 = down/next, -1 = up/prev
  const [isLaunching, setIsLaunching] = useState(false);
  const [isPackScrubbing, setIsPackScrubbing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const launchFrameRef = useRef<number | null>(null);
  const pendingGameRef = useRef<ConversationGame | null>(null);
  const lastIndexRef = useRef(0);
  const programmaticScrollRef = useRef<{
    cancel: () => void;
    targetIndex: number;
  } | null>(null);
  const libraryScrollProgress = useMotionValue(0);
  const pullRotation = useMotionValue(0);
  const pullGestureRef = useRef<PullGesture | null>(null);
  const pullReleaseAnimationRef = useRef<ReturnType<typeof animate> | null>(null);
  const notifyContourLayout = useCallback(() => {
    document.dispatchEvent(new Event("frankcards:figure-layout"));
  }, []);

  const { t } = useTranslation();
  const [showUnlockMessage, setShowUnlockMessage] = useState(false);

  // Easter egg hook for premium unlock
  const { handleClick, isUnlocked } = useEasterEgg({
    clickCount: 4,
    timeWindow: 2000,
    onUnlock: () => {
      setShowUnlockMessage(true);
      setTimeout(() => setShowUnlockMessage(false), 3000);
    },
  });

  // Constants for geometry
  const [viewportHeight, setViewportHeight] = useState(window.innerHeight);
  const isDesktopLayout = useMediaQuery(LIBRARY_DESKTOP_QUERY);
  const isCompactLandscape = useMediaQuery(COMPACT_LANDSCAPE_QUERY);
  const isWideDesktop = useMediaQuery("(min-width: 80rem)");

  useEffect(() => {
    const handleResize = () => {
      setViewportHeight(window.innerHeight);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = !isDesktopLayout;

  // Constants for geometry
  const ITEM_HEIGHT = isMobile ? 180 : isCompactLandscape ? 150 : isWideDesktop ? 200 : 190;
  const RADIUS = isMobile ? 500 : isCompactLandscape ? 460 : isWideDesktop ? 800 : 620;
  const MAX_ANGLE = 60;
  const VISIBLE_RANGE = isMobile ? 1.5 : isCompactLandscape ? 1.25 : isWideDesktop ? 2 : 1.75;
  const WHEEL_CARD_WIDTH = isCompactLandscape ? 280 : 400;
  const WHEEL_CARD_HEIGHT = WHEEL_CARD_WIDTH * 5 / 8;

  const introGame = useMemo<ConversationGame>(() => ({
    testID: "intro-card",
    app: { title: t("quickMode.title"), subtitle: t("quickMode.cta"), language: "", type: "normal", playerGroup: [] },
    ui: { startScreen: { title: "", description: [], startButton: "" }, endScreen: { title: "", subtitle: "", restartButton: "" } },
    theme: { categories: {} },
    questions: [],
  }), [t]);

  const endGame = useMemo<ConversationGame>(() => ({
    testID: "end-card",
    app: { title: t("quickMode.cta2"), subtitle: "", language: "", type: "normal", playerGroup: [] },
    ui: { startScreen: { title: "", description: [], startButton: "" }, endScreen: { title: "", subtitle: "", restartButton: "" } },
    theme: { categories: {} },
    questions: [],
  }), [t]);

  const filteredGames = useMemo(
    () => games.filter((game) => game.app.type !== "premium" || isUnlocked),
    [games, isUnlocked],
  );
  const allItems = useMemo(
    () => [introGame, ...filteredGames, endGame],
    [endGame, filteredGames, introGame],
  );

  // Keep a ref to latest allItems so scroll listeners never tear down on language change
  const allItemsRef = useRef(allItems);
  allItemsRef.current = allItems;

  const TOTAL_HEIGHT = getLibraryTrackHeight(allItems.length, ITEM_HEIGHT, viewportHeight);

  const commitFocusedIndex = useCallback((nextIndex: number) => {
    const items = allItemsRef.current;
    const safeIndex = clamp(nextIndex, 0, Math.max(0, items.length - 1));
    if (safeIndex !== lastIndexRef.current) {
      setDirection(safeIndex > lastIndexRef.current ? 1 : -1);
      lastIndexRef.current = safeIndex;
    }
    const game = items[safeIndex];
    if (game) {
      setFocusedGameId((currentId) => (currentId === game.testID ? currentId : game.testID));
    }
  }, []);

  /**
   * Smooth, conflict-free programmatic scroll to any item index (including 0,
   * the "聊会儿么" landing page). Temporarily suspends CSS scroll-snap during
   * animation and immediately yields to any user touch/wheel input.
   */
  const scrollToIndex = useCallback((targetIndex: number, options?: { animated?: boolean }) => {
    const container = containerRef.current;
    const items = allItemsRef.current;
    if (!container || items.length === 0) return;

    programmaticScrollRef.current?.cancel();

    const safeIndex = clamp(targetIndex, 0, items.length - 1);
    const targetTop = safeIndex * ITEM_HEIGHT;
    const startTop = container.scrollTop;
    const distance = targetTop - startTop;
    const shouldAnimate = (options?.animated ?? true) && !reducedMotion && Math.abs(distance) > 1;

    commitFocusedIndex(safeIndex);

    if (!shouldAnimate) {
      container.style.scrollSnapType = "";
      container.scrollTop = targetTop;
      libraryScrollProgress.set(safeIndex);
      return;
    }

    let frameId: number | null = null;
    let active = true;
    const startTime = performance.now();
    const duration = clamp(Math.abs(distance) * 0.16, 220, 560);

    container.style.scrollSnapType = "none";

    const cleanup = () => {
      if (!active) return;
      active = false;
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
      container.removeEventListener("wheel", handleUserInterrupt);
      container.removeEventListener("touchstart", handleUserInterrupt);
      if (programmaticScrollRef.current?.cancel === cleanup) {
        programmaticScrollRef.current = null;
      }
      container.style.scrollSnapType = "";
    };

    const handleUserInterrupt = () => {
      cleanup();
    };

    container.addEventListener("wheel", handleUserInterrupt, { passive: true });
    container.addEventListener("touchstart", handleUserInterrupt, { passive: true });

    programmaticScrollRef.current = {
      cancel: cleanup,
      targetIndex: safeIndex,
    };

    const step = (now: number) => {
      if (!active) return;
      const elapsed = now - startTime;
      const progress = clamp(elapsed / duration, 0, 1);
      // Cubic ease-out for silky deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextTop = startTop + distance * eased;

      container.scrollTop = nextTop;
      libraryScrollProgress.set(Math.max(0, nextTop / ITEM_HEIGHT));

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        container.scrollTop = targetTop;
        libraryScrollProgress.set(safeIndex);
        cleanup();
      }
    };

    frameId = window.requestAnimationFrame(step);
  }, [commitFocusedIndex, ITEM_HEIGHT, libraryScrollProgress, reducedMotion]);

  // Passive Scroll Handler — never detaches when allItems updates in-place (e.g. language switch)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let frame: number | null = null;
    const updateFocusedGame = () => {
      frame = null;
      const scrollTop = container.scrollTop;
      libraryScrollProgress.set(Math.max(0, scrollTop / ITEM_HEIGHT));

      // During a programmatic jump (e.g. "Back to Top"), keep target focused
      // instead of mounting every intermediate card panel along the way.
      if (programmaticScrollRef.current) return;

      const items = allItemsRef.current;
      const nextIndex = resolveFocusedItemIndex({
        currentIndex: lastIndexRef.current,
        itemCount: items.length,
        itemHeight: ITEM_HEIGHT,
        scrollTop,
      });

      commitFocusedIndex(nextIndex);
    };

    const handleScroll = () => {
      if (frame === null) frame = window.requestAnimationFrame(updateFocusedGame);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    updateFocusedGame();

    return () => {
      container.removeEventListener("scroll", handleScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [commitFocusedIndex, ITEM_HEIGHT, libraryScrollProgress]);

  // Keyboard navigation in Quick Mode (Home/End/ArrowUp/ArrowDown/PageUp/PageDown)
  useEffect(() => {
    if (isCustomMode || isLoading || isLaunching) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.closest("[role='dialog']") ||
          target.closest("[data-mobile-pack-progress]"))
      ) {
        return;
      }

      if (event.key === "Home") {
        event.preventDefault();
        scrollToIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        scrollToIndex(allItemsRef.current.length - 1);
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        scrollToIndex(lastIndexRef.current - 1);
      } else if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        scrollToIndex(lastIndexRef.current + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCustomMode, isLaunching, isLoading, scrollToIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion || !isMobile || isLoading) return;

    const finishPull = () => {
      const gesture = pullGestureRef.current;
      pullGestureRef.current = null;
      delete container.dataset.pullArmed;
      if (!gesture || gesture.maxDistance < 4) return;

      const currentRotation = pullRotation.get();
      const releaseVelocity = Math.max(360, Math.abs(pullRotation.getVelocity()));
      const momentumDegrees = Math.min(1080, Math.max(360, releaseVelocity * 0.48));
      const targetRotation = Math.ceil((currentRotation + momentumDegrees) / 360) * 360;
      const duration = Math.min(2.25, Math.max(1.15, (targetRotation - currentRotation) / releaseVelocity * 1.35));

      pullReleaseAnimationRef.current?.stop();
      pullReleaseAnimationRef.current = animate(pullRotation, targetRotation, {
        duration,
        ease: [0.08, 0.72, 0.16, 1],
      });

      if (gesture.maxDistance >= PULL_ACTION_THRESHOLD) {
        document.dispatchEvent(new CustomEvent("frankcards:pull-to-action", {
          detail: { distance: gesture.maxDistance },
        }));
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || container.scrollTop > 0) return;
      pullReleaseAnimationRef.current?.stop();
      const startY = event.touches[0].clientY;
      pullGestureRef.current = { lastDistance: 0, maxDistance: 0, startY };
    };

    const handleTrackedTouchMove = (event: TouchEvent) => {
      const gesture = pullGestureRef.current;
      if (!gesture || event.touches.length !== 1 || container.scrollTop > 0) return;
      const rawDistance = Math.max(0, event.touches[0].clientY - gesture.startY);
      const resistedDistance = Math.min(MAX_PULL_DISTANCE, rawDistance * 0.58);
      const delta = resistedDistance - gesture.lastDistance;
      gesture.lastDistance = resistedDistance;
      gesture.maxDistance = Math.max(gesture.maxDistance, resistedDistance);
      pullRotation.set(pullRotation.get() + delta * 3.2);
      container.dataset.pullArmed = resistedDistance >= PULL_ACTION_THRESHOLD ? "true" : "false";
    };

    container.addEventListener("touchstart", handleTouchStart, { passive: true });
    container.addEventListener("touchmove", handleTrackedTouchMove, { passive: true });
    container.addEventListener("touchend", finishPull, { passive: true });
    container.addEventListener("touchcancel", finishPull, { passive: true });

    return () => {
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTrackedTouchMove);
      container.removeEventListener("touchend", finishPull);
      container.removeEventListener("touchcancel", finishPull);
      pullReleaseAnimationRef.current?.stop();
      pullGestureRef.current = null;
      delete container.dataset.pullArmed;
    };
  }, [isLoading, isMobile, pullRotation, reducedMotion]);

  const focusedItemIndex = useMemo(() => {
    const index = allItems.findIndex((g) => g.testID === focusedGameId);
    return index >= 0 ? index : 0;
  }, [allItems, focusedGameId]);
  const focusedGame = allItems[focusedItemIndex] || allItems[0];
  const focusedPackIndex = filteredGames.findIndex((game) => game.testID === focusedGameId);

  const handleMobilePackScrubStart = useCallback(() => {
    programmaticScrollRef.current?.cancel();
    const container = containerRef.current;
    if (container) {
      container.style.scrollSnapType = "none";
    }
    setIsPackScrubbing(true);
  }, []);

  const handleMobilePackScrubProgress = useCallback((progress: number) => {
    const container = containerRef.current;
    if (!container || filteredGames.length === 0) return;

    // Maps [0, 1] across [0 (intro-card landing page), filteredGames.length (last pack)]
    const continuousItemPosition = scrubProgressToItemPosition(progress, filteredGames.length);
    libraryScrollProgress.set(continuousItemPosition);
    container.scrollTop = continuousItemPosition * ITEM_HEIGHT;
    commitFocusedIndex(Math.round(continuousItemPosition));
  }, [commitFocusedIndex, filteredGames.length, ITEM_HEIGHT, libraryScrollProgress]);

  const handleMobilePackScrubEnd = useCallback(() => {
    const container = containerRef.current;
    setIsPackScrubbing(false);
    if (!container) return;

    const nearestItemIndex = resolveScrubReleaseIndex(
      container.scrollTop,
      ITEM_HEIGHT,
      filteredGames.length,
    );
    scrollToIndex(nearestItemIndex, { animated: true });
  }, [filteredGames.length, ITEM_HEIGHT, scrollToIndex]);

  const handleMobilePackSelectItem = useCallback((itemIndex: number) => {
    scrollToIndex(clamp(itemIndex, 0, filteredGames.length), { animated: true });
  }, [filteredGames.length, scrollToIndex]);

  const focusedThemeColors = Object.values(focusedGame.theme.categories).map((category) => category.color);
  const femaleThemeColor = focusedThemeColors[0];
  const maleThemeColor = focusedThemeColors[1] || createCompanionColor(femaleThemeColor);
  const backgroundThemeColors = focusedThemeColors.length > 1
    ? focusedThemeColors
    : [femaleThemeColor || "#9ca283", maleThemeColor || "#9ab1cc"];
  const themeMeshPalette = createThemeMeshPalette(backgroundThemeColors);
  // The library backdrop is a translucent mesh blended into the theme canvas,
  // not a solid category color. Its readable foreground should therefore follow
  // the final light/dark canvas token instead of any individual palette entry.
  const panelUiColor = "var(--material-ink)";

  const handleStartGame = useCallback((game: ConversationGame) => {
    if (
      isLaunching ||
      pendingGameRef.current ||
      game.testID === "intro-card" ||
      game.testID === "end-card"
    ) return;

    if (reducedMotion) {
      onStartGame(game);
      return;
    }

    pendingGameRef.current = game;
    setIsLaunching(true);

    // Commit the destination on the next painted frame. AnimatePresence keeps
    // this library mounted as the source scene, so both sides share one handoff
    // instead of leaving an empty interval between two separate animations.
    launchFrameRef.current = window.requestAnimationFrame(() => {
      launchFrameRef.current = null;
      const pendingGame = pendingGameRef.current;
      pendingGameRef.current = null;
      if (pendingGame) onStartGame(pendingGame);
    });
  }, [isLaunching, onStartGame, reducedMotion]);

  const handleWheelCardSelect = useCallback((game: ConversationGame, index: number) => {
    if (game.testID === "intro-card" || game.testID === "end-card") {
      scrollToIndex(index, { animated: true });
      return;
    }
    handleStartGame(game);
  }, [handleStartGame, scrollToIndex]);

  const handleScrollToFirstPack = useCallback(() => {
    if (filteredGames.length > 0) {
      scrollToIndex(1, { animated: true });
    }
  }, [filteredGames.length, scrollToIndex]);

  const handleBackToTop = useCallback(() => {
    scrollToIndex(0, { animated: true });
  }, [scrollToIndex]);

  useEffect(() => () => {
    if (launchFrameRef.current !== null) {
      window.cancelAnimationFrame(launchFrameRef.current);
    }
    programmaticScrollRef.current?.cancel();
  }, []);

  const showMobilePackProgress =
    isMobile && !isCustomMode && !isLaunching && (focusedPackIndex >= 0 || isPackScrubbing);

  return (
    <div
      ref={containerRef}
      className={`theme-canvas relative w-full h-full ${isLaunching || isLoading ? 'overflow-hidden' : 'overflow-y-auto'} overflow-x-hidden no-scrollbar ${isMobile && !isLoading && !isPackScrubbing ? 'snap-y snap-mandatory' : ''}`}
      data-home-mode={isCustomMode ? "custom" : "quick"}
      data-launching={isLaunching ? "true" : "false"}
      data-topic-count={games.length}
      data-item-count={allItems.length}
      data-focused-id={focusedGame.testID}
    >
      {/* Scrollable Track - height defined by number of items */}
      <div
        className="relative w-full"
        style={{ height: isLoading ? "100%" : `${TOTAL_HEIGHT}px` }}
      >
        {/* Snap Points for Mobile */}
        {isMobile && !isLoading && allItems.map((_, index) => (
          <div
            key={`snap-${index}`}
            className="absolute w-full pointer-events-none snap-start"
            style={{
              height: `${ITEM_HEIGHT}px`,
              top: `${index * ITEM_HEIGHT}px`,
            }}
          />
        ))}

        {/* Sticky Viewport - Standard CSS Sticky to keep UI fixed while scrolling */}
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden flex justify-center">
          <ThemeColorBlurBackground
            gameId={focusedGame.testID}
            palette={themeMeshPalette}
            reducedMotion={reducedMotion}
          />

          {showMobilePackProgress ? (
            <MobilePackProgress
              activeItemIndex={focusedItemIndex}
              games={filteredGames}
              label={focusedPackIndex >= 0
                ? t("gameLibrary.packProgress", {
                    current: focusedPackIndex + 1,
                    total: filteredGames.length,
                  })
                : t("quickMode.title")}
              onScrubEnd={handleMobilePackScrubEnd}
              onScrubProgress={handleMobilePackScrubProgress}
              onScrubStart={handleMobilePackScrubStart}
              onSelectItemIndex={handleMobilePackSelectItem}
              uiColor={panelUiColor}
            />
          ) : null}

          <div className="relative w-full h-full max-w-[1400px]">

            {/* Two top-down figures enter from the top and bottom between the cards and copy. */}
            <motion.div
              key="conversation-figures"
              aria-hidden={isCustomMode}
              className="game-library-figures pointer-events-none absolute inset-y-0 left-1/2 z-[5] w-full -translate-x-1/2 overflow-hidden lg:w-[520px] xl:w-[650px] 2xl:w-[720px]"
              initial={false}
              animate={{
                filter: isCustomMode ? "blur(2px)" : "blur(0px)",
                opacity: isCustomMode ? 0.4 : 1,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.6,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <KneeConversationIllustration
                departureDelay={isLaunching ? 0.08 : 0}
                isDeparting={isLaunching}
                isEngaged={focusedGame.testID !== "intro-card" && focusedGame.testID !== "end-card"}
                isLoading={isLoading}
                scrollProgress={libraryScrollProgress}
                pullRotation={pullRotation}
                femaleClothingColor={femaleThemeColor}
                maleClothingColor={maleThemeColor}
                className="knee-conversation-background absolute inset-0 h-full w-full max-w-none"
              />
            </motion.div>

            <AnimatePresence initial={false}>
              {isLoading ? (
                <motion.div
                  key="library-loading-brand"
                  className="library-loading-brand"
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.54, ease: deceleratingEase }}
                  role="status"
                  aria-live="polite"
                  aria-busy="true"
                >
                  <motion.h1
                    layoutId="frankcards-brand"
                    aria-label="Frankie Cards"
                    transition={{ layout: { duration: reducedMotion ? 0 : 0.92, ease: deceleratingEase } }}
                  >
                    <FrankieBrand />
                  </motion.h1>
                  <p>{t("gameLibrary.loadingBody")}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* 1. Background & Intro Panel Layer */}
            {!isLoading ? (
              <motion.div
                data-layer="library-copy"
                aria-hidden={isCustomMode}
                animate={{
                  opacity: isCustomMode ? 0 : 1,
                  x: isLaunching ? "110vw" : isCustomMode ? -24 : 0,
                }}
                transition={{
                  delay: isLaunching && !reducedMotion ? 0.2 : 0,
                  duration: reducedMotion ? 0 : isCustomMode ? 0.34 : 0.72,
                  ease: deceleratingEase,
                }}
                className={`game-library-copy-layer absolute inset-0 w-full h-full flex items-center z-10 ${isCustomMode ? "pointer-events-none" : ""} ${isMobile ? 'justify-center' : 'justify-end pl-[380px] xl:pl-[520px]'}`}
              >
                <div
                  className={`game-library-copy relative ${
                    isMobile
                      ? 'w-full max-w-2xl px-4 sm:px-8'
                      : 'w-full max-w-[30rem] px-8 pr-8 xl:max-w-2xl xl:pr-24'
                  }`}
                >
                  <AnimatePresence custom={direction} initial={false} mode="popLayout">
                    <motion.div
                      key={focusedGame.testID}
                      className="game-library-panel-slot w-full"
                      custom={direction}
                      variants={panelVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        duration: reducedMotion ? 0 : isPackScrubbing ? 0.12 : 0.22,
                        ease: deceleratingEase,
                      }}
                      onAnimationComplete={notifyContourLayout}
                    >
                      {focusedGame.testID === "intro-card" ? (
                        <GameIntroPanel
                          onScrollToFirstPack={handleScrollToFirstPack}
                          onSwitchToCustom={onSwitchToCustom}
                          handleClick={handleClick}
                          uiColor={panelUiColor}
                        />
                      ) : focusedGame.testID === "end-card" ? (
                        <div className="text-center">
                          <button
                            type="button"
                            data-back-to-top
                            onClick={handleBackToTop}
                            className="material-control theme-primary-control px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform"
                          >
                            {t("quickMode.backToTop")}
                          </button>
                        </div>
                      ) : (
                        <GameInfoPanel
                          game={focusedGame}
                          onStart={() => handleStartGame(focusedGame)}
                          showStartButton={true}
                          uiColor={panelUiColor}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Unlock Message */}
                  <AnimatePresence>
                    {showUnlockMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="theme-primary-control fixed top-20 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-full text-sm font-medium shadow-lg z-[100]"
                      >
                        {t("gameLibrary.premiumUnlocked")}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : null}

            {/* 2. Wheel Layer - Desktop Only */}
            {!isCustomMode && !isMobile && !isLoading && (
              <CardWheel
                allItems={allItems}
                cardHeight={WHEEL_CARD_HEIGHT}
                cardWidth={WHEEL_CARD_WIDTH}
                containerRef={containerRef}
                focusedGameId={focusedGameId}
                isLaunching={isLaunching}
                itemHeight={ITEM_HEIGHT}
                maxAngle={MAX_ANGLE}
                onSelectCard={handleWheelCardSelect}
                radius={RADIUS}
                reducedMotion={reducedMotion}
                wheelWidth={isCompactLandscape ? 320 : undefined}
                visibleRange={VISIBLE_RANGE}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


export default QuickGameLibrary;
