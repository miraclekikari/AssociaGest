// assets/auth-guard.js
import { supabase } from "./supabase-client.js";

const FULL_ACCESS_ROLES = ["admin", "president"];
const SPORT_WRITE_ROLES = ["admin", "president", "vice_president", "secretaire"];
const FINANCE_WRITE_ROLES = ["admin", "president", "tresorier"];

export async function requireAuthenticatedProfile({ requireBureauAdmin = false } = {}) {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
    const target = encodeURIComponent(window.location.pathname.split("/").pop() || "index.html");
    window.location.replace(`login.html?next=${target}`);
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("bureau_profiles")
    .select("id, username, full_name, email, role, is_active")
    .eq("id", session.user.id)
    .single();

  if (profileError || !profile || !profile.is_active) {
    await supabase.auth.signOut();
    window.location.replace("login.html?error=inactive");
    return null;
  }

  if (requireBureauAdmin && !FULL_ACCESS_ROLES.includes(profile.role)) {
    window.location.replace("index.html?error=forbidden_bureau");
    return null;
  }

  return {
    user: session.user,
    profile,
    permissions: {
      canManageBureau: FULL_ACCESS_ROLES.includes(profile.role),
      canEditMembersAndSessions: SPORT_WRITE_ROLES.includes(profile.role),
      canEditContributions: FINANCE_WRITE_ROLES.includes(profile.role),
    },
  };
}
