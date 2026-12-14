import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { FrankieAuthProvider, useFrankieAuth } from "@frankie/auth/react";
import { useTranslation } from "react-i18next";
import { getFrankieClient, getSupabaseClient, isFrankieOneMode } from "../data/supabase/client";
import type { ProfileRow } from "../data/supabase/database.types";

export type AuthStatus = "disabled" | "loading" | "anonymous" | "authenticated";
export type UserProfile = Pick<ProfileRow, "id" | "display_name" | "avatar_url" | "created_at" | "updated_at">;
export type SignOutScope = "global" | "local" | "others";

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  session: Session | null;
  error: string | null;
  isWorking: boolean;
  isPasswordRecovery: boolean;
  isAdmin: boolean;
  profile: UserProfile | null;
  profileError: string | null;
  isProfileLoading: boolean;
  isProfileWorking: boolean;
  clearError: () => void;
  clearProfileError: () => void;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  /** Resolves `true` when a session exists right away (no email confirmation needed). */
  signUpWithPassword: (email: string, password: string) => Promise<boolean>;
  resendSignupConfirmation: (email: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  finishPasswordRecovery: () => void;
  updateProfile: (displayName: string) => Promise<void>;
  uploadAvatar: (file: File) => Promise<void>;
  deleteAccount: () => Promise<void>;
  /** Default scope is Supabase's (`global`); pass `{ scope: "local" }` to sign out this device only. */
  signOut: (options?: { scope?: SignOutScope }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PROFILE_COLUMNS = "id, display_name, avatar_url, created_at, updated_at";
const WEB_ORIGIN = "https://cards.songhai.site";

const readableAuthError = (error: unknown): string => (
  error instanceof Error ? error.message : "Account access is temporarily unavailable."
);

/** Tauri serves the app from `tauri://localhost`, which email links cannot open. */
const resolveAuthRedirect = (): string | undefined => {
  if (typeof window === "undefined") return undefined;
  const isTauri = Boolean((window as Window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);
  return isTauri ? WEB_ORIGIN : window.location.origin;
};

/**
 * Profile + admin state for the legacy (pre-Frankie One) project, whose
 * `public.profiles` has no `preferred_locale` column and whose admin check is
 * `is_current_user_topic_admin()`. Inert in Frankie One mode.
 */
function useLegacyAccountState(enabled: boolean, userId: string | null) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isProfileWorking, setIsProfileWorking] = useState(false);
  const accountGenRef = useRef(0);

  useEffect(() => {
    accountGenRef.current += 1;
    setIsAdmin(false);
    setProfile(null);
    setProfileError(null);
    setIsProfileWorking(false);
    if (!enabled || !userId) {
      setIsProfileLoading(false);
      return;
    }

    let cancelled = false;
    getSupabaseClient()
      .then((client) => client.rpc("is_current_user_topic_admin"))
      .then(({ data, error: adminError }) => {
        if (adminError) throw adminError;
        if (!cancelled) setIsAdmin(data === true);
      })
      .catch(() => {
        if (!cancelled) setIsAdmin(false);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, userId]);

  useEffect(() => {
    if (!enabled || !userId) {
      setProfile(null);
      setProfileError(null);
      setIsProfileLoading(false);
      return;
    }

    let cancelled = false;
    setProfile(null);
    setIsProfileLoading(true);
    setProfileError(null);

    getSupabaseClient()
      .then(async (client) => {
        const { data, error: profileLoadError } = await client
          .from("profiles")
          .select(PROFILE_COLUMNS)
          .eq("id", userId)
          .maybeSingle();
        if (profileLoadError) throw profileLoadError;

        if (data) return data;

        const { data: createdProfile, error: profileCreateError } = await client
          .from("profiles")
          .insert({ id: userId })
          .select(PROFILE_COLUMNS)
          .single();
        if (profileCreateError) throw profileCreateError;
        return createdProfile;
      })
      .then((nextProfile) => {
        if (!cancelled) setProfile(nextProfile);
      })
      .catch((profileLoadError) => {
        if (!cancelled) setProfileError(readableAuthError(profileLoadError));
      })
      .finally(() => {
        if (!cancelled) setIsProfileLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, userId]);

  const updateProfile = useCallback(async (displayName: string) => {
    const normalizedName = displayName.trim();
    if (!enabled || !userId || !normalizedName) return;

    const gen = accountGenRef.current;
    setIsProfileWorking(true);
    setProfileError(null);
    try {
      const client = await getSupabaseClient();
      const { data, error: profileUpdateError } = await client
        .from("profiles")
        .update({ display_name: normalizedName.slice(0, 80) })
        .eq("id", userId)
        .select(PROFILE_COLUMNS)
        .single();
      if (profileUpdateError) throw profileUpdateError;
      if (accountGenRef.current === gen) setProfile(data);
    } catch (profileUpdateError) {
      if (accountGenRef.current === gen) setProfileError(readableAuthError(profileUpdateError));
      throw profileUpdateError;
    } finally {
      if (accountGenRef.current === gen) setIsProfileWorking(false);
    }
  }, [enabled, userId]);

  const uploadAvatar = useCallback(async (file: File) => {
    if (!enabled || !userId) return;
    if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
    if (file.size > 2 * 1024 * 1024) throw new Error("Avatar images must be 2 MB or smaller.");

    const gen = accountGenRef.current;
    setIsProfileWorking(true);
    setProfileError(null);
    try {
      const client = await getSupabaseClient();
      const avatarPath = `${userId}/avatar`;
      const { error: uploadError } = await client.storage
        .from("avatars")
        .upload(avatarPath, file, { contentType: file.type, upsert: true });
      if (uploadError) throw uploadError;

      const { data: publicAvatar } = client.storage.from("avatars").getPublicUrl(avatarPath);
      const avatarUrl = `${publicAvatar.publicUrl}?v=${Date.now()}`;
      const { data, error: profileUpdateError } = await client
        .from("profiles")
        .update({ avatar_url: avatarUrl })
        .eq("id", userId)
        .select(PROFILE_COLUMNS)
        .single();
      if (profileUpdateError) throw profileUpdateError;
      if (accountGenRef.current === gen) setProfile(data);
    } catch (avatarError) {
      if (accountGenRef.current === gen) setProfileError(readableAuthError(avatarError));
      throw avatarError;
    } finally {
      if (accountGenRef.current === gen) setIsProfileWorking(false);
    }
  }, [enabled, userId]);

  const clearProfileError = useCallback(() => setProfileError(null), []);

  return {
    isAdmin,
    profile,
    profileError,
    isProfileLoading,
    isProfileWorking,
    updateProfile,
    uploadAvatar,
    clearProfileError,
  };
}

/** Adapts `useFrankieAuth()` to the `useAuth()` contract the rest of Cards was built on. */
function CardsAuthBridge({ children }: { children: ReactNode }) {
  const frankie = useFrankieAuth();
  const frankieOne = isFrankieOneMode();
  const legacyEnabled = !frankieOne && frankie.status !== "disabled";
  const userId = frankie.user?.id ?? null;
  const legacy = useLegacyAccountState(legacyEnabled, userId);

  const {
    clearError: frankieClearError,
    deleteAccount: frankieDeleteAccount,
    finishPasswordRecovery,
    hasAppRole,
    requestPasswordReset: frankieRequestPasswordReset,
    resendSignupConfirmation: frankieResendSignupConfirmation,
    signInWithPassword,
    signOut: frankieSignOut,
    signUpWithPassword: frankieSignUpWithPassword,
    updatePassword,
    updateProfile: frankieUpdateProfile,
    uploadAvatar: frankieUploadAvatar,
  } = frankie;

  const clearError = useCallback(() => frankieClearError(), [frankieClearError]);

  // The SDK keeps one error slot per kind and clears both together.
  const clearProfileError = frankieOne ? frankieClearError : legacy.clearProfileError;

  const signUpWithPassword = useCallback(async (email: string, password: string) => {
    const result = await frankieSignUpWithPassword(email, password);
    return !result.needsConfirmation;
  }, [frankieSignUpWithPassword]);

  const resendSignupConfirmation = useCallback(async (email: string) => {
    await frankieResendSignupConfirmation(email);
  }, [frankieResendSignupConfirmation]);

  const requestPasswordReset = useCallback(async (email: string) => {
    await frankieRequestPasswordReset(email);
  }, [frankieRequestPasswordReset]);

  const frankieOneUpdateProfile = useCallback(async (displayName: string) => {
    if (!displayName.trim()) return;
    await frankieUpdateProfile({ displayName });
  }, [frankieUpdateProfile]);

  const frankieOneUploadAvatar = useCallback(async (file: File) => {
    await frankieUploadAvatar(file);
  }, [frankieUploadAvatar]);

  const deleteAccount = useCallback(async () => {
    await frankieDeleteAccount();
  }, [frankieDeleteAccount]);

  const signOut = useCallback(async (options?: { scope?: SignOutScope }) => {
    await frankieSignOut(options);
  }, [frankieSignOut]);

  const isAdmin = frankieOne ? hasAppRole("cards", "admin") : legacy.isAdmin;
  const profile: UserProfile | null = frankieOne ? frankie.profile : legacy.profile;
  const profileError = frankieOne ? frankie.profileError : legacy.profileError;
  const isProfileLoading = frankieOne ? frankie.isProfileLoading : legacy.isProfileLoading;
  const isProfileWorking = frankieOne ? frankie.isProfileWorking : legacy.isProfileWorking;
  const updateProfile = frankieOne ? frankieOneUpdateProfile : legacy.updateProfile;
  const uploadAvatar = frankieOne ? frankieOneUploadAvatar : legacy.uploadAvatar;

  const value = useMemo<AuthContextValue>(() => ({
    status: frankie.status,
    user: frankie.user,
    session: frankie.session,
    error: frankie.error,
    isWorking: frankie.isWorking,
    isPasswordRecovery: frankie.isPasswordRecovery,
    isAdmin,
    profile,
    profileError,
    isProfileLoading,
    isProfileWorking,
    clearError,
    clearProfileError,
    signInWithPassword,
    signUpWithPassword,
    resendSignupConfirmation,
    requestPasswordReset,
    updatePassword,
    finishPasswordRecovery,
    updateProfile,
    uploadAvatar,
    deleteAccount,
    signOut,
  }), [
    clearError,
    clearProfileError,
    deleteAccount,
    finishPasswordRecovery,
    frankie.error,
    frankie.isPasswordRecovery,
    frankie.isWorking,
    frankie.session,
    frankie.status,
    frankie.user,
    isAdmin,
    isProfileLoading,
    isProfileWorking,
    profile,
    profileError,
    requestPasswordReset,
    resendSignupConfirmation,
    signInWithPassword,
    signOut,
    signUpWithPassword,
    updatePassword,
    updateProfile,
    uploadAvatar,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language ?? "en";
  const locale = language.toLowerCase().startsWith("zh") ? "zh" : "en";
  const frankieOne = isFrankieOneMode();

  return (
    <FrankieAuthProvider
      client={getFrankieClient()}
      locale={locale}
      redirectTo={resolveAuthRedirect}
      syncProfile={frankieOne}
      syncRoles={frankieOne}
    >
      <CardsAuthBridge>{children}</CardsAuthBridge>
    </FrankieAuthProvider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
