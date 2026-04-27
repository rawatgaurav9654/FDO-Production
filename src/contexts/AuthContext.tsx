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
  isAdmin: boolean;
  isApprovedProducer: boolean;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string, role: Role) => Promise<{ error: string | null; chosenRole: Role; userId: string | null }>;
  isProducerPending: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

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
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName, intended_role: role },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) return { error: error.message, chosenRole: role, userId: null };

    const { data: { user: newUser } } = await supabase.auth.getUser();
    if (newUser) {
      // Buyers get role='buyer' immediately. Producers stay 'buyer' until admin approves
      // their application; producer role is granted by on_producer_application_approved trigger.
      const profileRole = role === "buyer" ? "buyer" : "buyer";
      await supabase
        .from("profiles")
        .update({ role: profileRole, display_name: displayName })
        .eq("user_id", newUser.id);

      if (role === "buyer" || role === "both") {
        await supabase
          .from("user_roles")
          .upsert({ user_id: newUser.id, role: "buyer" as const }, { onConflict: "user_id,role" });
      }

      // Bootstrap admin if this email matches the configured ADMIN_EMAIL secret
      const adminEmail = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.toLowerCase();
      if (adminEmail && email.toLowerCase() === adminEmail) {
        try {
          await supabase.functions.invoke("bootstrap-admin");
        } catch (e) {
          console.warn("bootstrap-admin call failed", e);
        }
      }
    }
    return { error: null, chosenRole: role, userId: newUser?.id ?? null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };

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
  };

  const isApprovedProducer = !!profile?.is_producer_approved;
  const isProducerPending = !!producerApp && producerApp.status === "pending" && !isApprovedProducer && !isAdmin;

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        producerApp,
        membership,
        isAdmin,
        isApprovedProducer,
        isProducerPending,
        loading,
        signUp,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
