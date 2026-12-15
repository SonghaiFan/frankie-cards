import { useCallback, useSyncExternalStore } from "react";

// A phone in landscape has the horizontal room for the two-column experience
// even though it never reaches the conventional 64rem desktop breakpoint.
export const LIBRARY_DESKTOP_QUERY =
  "(min-width: 64rem), (orientation: landscape) and (min-width: 40rem)";

export const COMPACT_LANDSCAPE_QUERY =
  "(orientation: landscape) and (max-height: 37.5rem) and (max-width: 63.9375rem)";

export const HOVER_FINE_QUERY = "(hover: hover) and (pointer: fine)";

const mediaQueryCache = new Map<string, MediaQueryList>();

const getMediaQueryList = (query: string): MediaQueryList => {
  let mediaQuery = mediaQueryCache.get(query);
  if (!mediaQuery) {
    mediaQuery = window.matchMedia(query);
    mediaQueryCache.set(query, mediaQuery);
  }
  return mediaQuery;
};

export const useMediaQuery = (query: string) => {
  const subscribe = useCallback((onStoreChange: () => void) => {
    const mediaQuery = getMediaQueryList(query);
    mediaQuery.addEventListener("change", onStoreChange);
    return () => mediaQuery.removeEventListener("change", onStoreChange);
  }, [query]);

  const getSnapshot = useCallback(() => getMediaQueryList(query).matches, [query]);
  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};
