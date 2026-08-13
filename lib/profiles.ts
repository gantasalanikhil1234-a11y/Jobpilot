import type { InsForgeClient } from "@insforge/sdk";

type ProfileProvisionResult = {
  success: boolean;
  error?: "profile_lookup_failed" | "profile_provision_failed";
};

export async function ensureProfileForUser(
  insforge: InsForgeClient,
  userId: string,
  email: string | null | undefined,
): Promise<ProfileProvisionResult> {
  const { data: profile, error: profileError } = await insforge.database
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("[lib/profiles] Profile lookup failed", profileError);
    return { success: false, error: "profile_lookup_failed" };
  }

  if (profile) {
    return { success: true };
  }

  const { error: insertError } = await insforge.database
    .from("profiles")
    .insert([{ id: userId, email: email ?? null }]);

  if (!insertError) {
    return { success: true };
  }

  const { data: concurrentProfile, error: retryError } = await insforge.database
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (!retryError && concurrentProfile) {
    return { success: true };
  }

  console.error("[lib/profiles] Profile provisioning failed", insertError);
  return { success: false, error: "profile_provision_failed" };
}
