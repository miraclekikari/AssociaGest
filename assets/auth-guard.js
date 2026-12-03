// assets/auth-guard.js
import { supabase } from "./supabase-client.js";

export const FULL_ACCESS_ROLES = ["admin", "president"];
export const SPORT_WRITE_ROLES = ["admin", "president", "vice_president", "secretaire"];
export const FINANCE_WRITE_ROLES = ["admin", "president", "tresorier"];

export const ROLE_LABELS = {
  admin: "Super Admin",
  president: "Président",
  vice_president: "Vice-président",
  secretaire: "Secrétaire",
  tresorier: "Trésorier",
};

export async function requireAuthenticatedProfile({ requireBureauAdmin = false } = {}) {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) {
    console.error("Erreur récupération session Supabase :", sessionError);
    return null;
  }

  if (!session) {
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    if (currentFile !== "login.html") {
      window.location.replace(`login.html?next=${encodeURIComponent(currentFile)}`);
    }
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, username, full_name, email, role, is_active")
    .eq("id", session.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Erreur lecture profil dans public.profiles :", profileError);
    return null;
  }

  if (!profile) {
    console.warn("Aucun profil trouvé dans public.profiles pour l'utilisateur :", session.user.id);
    await supabase.auth.signOut();
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    if (currentFile !== "login.html") {
      window.location.replace("login.html?error=missing_profile");
    }
    return null;
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    if (currentFile !== "login.html") {
      window.location.replace("login.html?error=inactive");
    }
    return null;
  }

  if (requireBureauAdmin && !FULL_ACCESS_ROLES.includes(profile.role)) {
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    if (currentFile !== "index.html") {
      window.location.replace("index.html?error=forbidden_bureau");
    }
    return null;
  }

  return {
    session,
    user: session.user,
    profile,
    roleLabel: ROLE_LABELS[profile.role] || profile.role,
    permissions: {
      canManageBureau: FULL_ACCESS_ROLES.includes(profile.role),
      canEditMembersAndSessions: SPORT_WRITE_ROLES.includes(profile.role),
      canEditContributions: FINANCE_WRITE_ROLES.includes(profile.role),
    },
  };
}

export async function signOutAndRedirect() {
  await supabase.auth.signOut();
  window.location.replace("login.html");
}
