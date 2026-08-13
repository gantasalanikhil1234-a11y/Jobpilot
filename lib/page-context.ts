import { createInsForgeServerClient } from "@/lib/insforge-server";
import { ensureProfileForUser } from "@/lib/profiles";

type AuthenticatedPageContext =
  | { status: "authenticated"; userId: string; profileReady: boolean }
  | { status: "unauthenticated" }
  | { status: "load_failed" };

export async function loadAuthenticatedPageContext(): Promise<AuthenticatedPageContext> {
  try {
    const insforge = await createInsForgeServerClient();
    const { data } = await insforge.auth.getCurrentUser();

    if (!data.user) {
      return { status: "unauthenticated" };
    }

    const profileResult = await ensureProfileForUser(
      insforge,
      data.user.id,
      data.user.email,
    );

    return {
      status: "authenticated",
      userId: data.user.id,
      profileReady: profileResult.success,
    };
  } catch (error) {
    console.error(
      "[lib/page-context] Failed to load authenticated page context",
      error,
    );
    return { status: "load_failed" };
  }
}
