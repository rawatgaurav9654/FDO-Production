import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type Role = "producer" | "buyer" | "both";
type ProducerAppStatus = "none" | "pending" | "approved" | "rejected";

interface Profile {
  display_name: string | null;
  role: string | null;
  username: string | null;
  avatar_url: string | null;
  is_producer_approved: boolean | null;
}

interface MembershipStatus {
  credit_balance: number;
  active_subscription_id: string | null;
  active_expires_at: string | null;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  producerApp: { id: string; status: ProducerAppStatus } | null;
  membership: MembershipStatus;
  isAdmin: boolean;          // OR of remote (Supabase) and local admin — for route gating
  isRemoteAdmin: boolean;    // true only if Supabase user_roles has 'admin' for this user
  isLocalAdmin: boolean;     // true only if /admin/login env-session is active
  isApprovedProducer: boolean;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string, role: Role) => Promise<{
    error: string | null;
    alreadyExists: boolean;
    needsConfirmation: boolean;
    chosenRole: Role;
    userId: string | null;
  }>;
  isProducerPending: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  signInLocalAdmin: (email: string, password: string) => { error: string | null };
  signOutLocalAdmin: () => void;
  refreshProfile: () => Promise<void>;
}

const LOCAL_ADMIN_KEY = "fdo_admin_local_session";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

const EMPTY_MEMBERSHIP: MembershipStatus = {
  credit_balance: 0,
  active_subscription_id: null,
  active_expires_at: null,
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [producerApp, setProducerApp] = useState<AuthContextType["producerApp"]>(null);
  const [membership, setMembership] = useState<MembershipStatus>(EMPTY_MEMBERSHIP);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLocalAdmin, setIsLocalAdmin] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(LOCAL_ADMIN_KEY) === "1";
  });
  const [loading, setLoading] = useState(true);

  const loadUserState = useCallback(async (userId: string) => {
    const [{ data: prof }, { data: app }, { data: roles }, { data: mem }] = await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, role, username, avatar_url, is_producer_approved")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("producer_applications")
        .select("id, status")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
      supabase
        .from("buyer_membership_status")
        .select("credit_balance, active_subscription_id, active_expires_at")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    setProfile(prof as Profile | null);
    setProducerApp(app ? { id: app.id, status: app.status as ProducerAppStatus } : null);
    setIsAdmin(!!roles?.some((r: { role: string }) => r.role === "admin"));
    setMembership(
      mem
        ? {
            credit_balance: mem.credit_balance ?? 0,
            active_subscription_id: mem.active_subscription_id ?? null,
            active_expires_at: mem.active_expires_at ?? null,
          }
        : EMPTY_MEMBERSHIP,
    );
  }, []);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        setTimeout(() => loadUserState(session.user.id), 0);
      } else {
        setProfile(null);
        setProducerApp(null);
        setMembership(EMPTY_MEMBERSHIP);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) loadUserState(session.user.id);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [loadUserState]);

  const refreshProfile = useCallback(async () => {
    if (user) await loadUserState(user.id);
  }, [user, loadUserState]);

  const signUp = async (email: string, password: string, displayName: string, role: Role) => {
    const trimmedEmail = email.trim();
    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: { display_name: displayName, intended_role: role },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      const msg = (error.message || "").toLowerCase();
      const alreadyExists =
        msg.includes("already registered") ||
        msg.includes("already exists") ||
        msg.includes("already been registered") ||
        msg.includes("user already") ||
        (error as { code?: string }).code === "user_already_exists";
      return {
        error: error.message,
        alreadyExists,
        needsConfirmation: false,
        chosenRole: role,
        userId: null,
      };
    }

    // Supabase quirk: if confirmations are on AND the email exists, signUp returns
    // success with an "obfuscated" user (no identities) and no session.
    const obfuscated =
      !!data.user && Array.isArray((data.user as { identities?: unknown[] }).identities) &&
      ((data.user as { identities?: unknown[] }).identities?.length ?? 0) === 0 &&
      !data.session;

    if (obfuscated) {
      return {
        error: "An account with this email already exists. Try logging in instead.",
        alreadyExists: true,
        needsConfirmation: false,
        chosenRole: role,
        userId: null,
      };
    }

    const newUser = data.user;
    const hasSession = !!data.session;

    // Profile/role wiring requires the user to be authenticated (RLS).
    // If session was auto-created (confirmations off), we can do it now.
    // If not, the handle_new_user trigger should populate profile from user_metadata,
    // and we'll finish setup on first login.
    if (newUser && hasSession) {
      try {
        await supabase
          .from("profiles")
          .update({ role: "buyer", display_name: displayName })
          .eq("user_id", newUser.id);

        if (role === "buyer" || role === "both") {
          await supabase
            .from("user_roles")
            .upsert({ user_id: newUser.id, role: "buyer" as const }, { onConflict: "user_id,role" });
        }
      } catch (e) {
        console.warn("post-signup profile setup failed", e);
      }

      const adminEmail = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.toLowerCase();
      if (adminEmail && trimmedEmail.toLowerCase() === adminEmail) {
        try {
          await supabase.functions.invoke("bootstrap-admin");
        } catch (e) {
          console.warn("bootstrap-admin call failed", e);
        }
      }
    }

    return {
      error: null,
      alreadyExists: false,
      needsConfirmation: !hasSession,
      chosenRole: role,
      userId: newUser?.id ?? null,
    };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };

    // Regular login means "I'm using this site as a normal user". Clear any lingering
    // env-based admin session so it doesn't bleed into this user's experience.
    window.localStorage.removeItem(LOCAL_ADMIN_KEY);
    setIsLocalAdmin(false);

    // After login, check if we should bootstrap admin (e.g. admin email signed up before env was set).
    const adminEmail = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.toLowerCase();
    if (adminEmail && email.toLowerCase() === adminEmail) {
      try {
        await supabase.functions.invoke("bootstrap-admin");
      } catch (e) {
        console.warn("bootstrap-admin call failed", e);
      }
    }
    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setProducerApp(null);
    setMembership(EMPTY_MEMBERSHIP);
    setIsAdmin(false);
    // Also clear local admin session so a single "Log out" exits both flows.
    window.localStorage.removeItem(LOCAL_ADMIN_KEY);
    setIsLocalAdmin(false);
  };

  const signInLocalAdmin = (email: string, password: string) => {
    const expectedEmail = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim().toLowerCase();
    const expectedPassword = import.meta.env.VITE_ADMIN_PASSWORD as string | undefined;
    if (!expectedEmail || !expectedPassword) {
      return { error: "Admin credentials not configured. Set VITE_ADMIN_EMAIL and VITE_ADMIN_PASSWORD in .env." };
    }
    if (email.trim().toLowerCase() !== expectedEmail || password !== expectedPassword) {
      return { error: "Invalid admin credentials" };
    }
    window.localStorage.setItem(LOCAL_ADMIN_KEY, "1");
    setIsLocalAdmin(true);
    return { error: null };
  };

  const signOutLocalAdmin = () => {
    window.localStorage.removeItem(LOCAL_ADMIN_KEY);
    setIsLocalAdmin(false);
  };

  const isApprovedProducer = !!profile?.is_producer_approved;
  const effectiveAdmin = isAdmin || isLocalAdmin;
  const isProducerPending = !!producerApp && producerApp.status === "pending" && !isApprovedProducer && !effectiveAdmin;

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        producerApp,
        membership,
        isAdmin: effectiveAdmin,
        isRemoteAdmin: isAdmin,
        isLocalAdmin,
        isApprovedProducer,
        isProducerPending,
        loading,
        signUp,
        signIn,
        signOut,
        signInLocalAdmin,
        signOutLocalAdmin,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
