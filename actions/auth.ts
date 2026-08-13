"use server";

import { cookies } from "next/headers";
import { createAuthActions } from "@insforge/sdk/ssr";

type OAuthProvider = "github" | "google";

export type OAuthStartResult =
  | { success: true; url: string }
  | { success: false; error: "configuration" | "oauth_failed" };

export type SignOutResult =
  | { success: true }
  | { success: false; error: "sign_out_failed" };

export async function initiateOAuth(
  provider: OAuthProvider,
): Promise<OAuthStartResult> {
  if (provider !== "google" && provider !== "github") {
    return { success: false, error: "oauth_failed" };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!appUrl) {
    return { success: false, error: "configuration" };
  }

  try {
    const cookieStore = await cookies();
    const auth = createAuthActions({ cookies: cookieStore });
    const { data, error } = await auth.signInWithOAuth(provider, {
      redirectTo: new URL("/api/auth/callback", appUrl).toString(),
      skipBrowserRedirect: true,
    });

    if (error || !data?.url || !data.codeVerifier) {
      console.error("[actions/auth] OAuth initiation failed", error);
      return { success: false, error: "oauth_failed" };
    }

    cookieStore.set("insforge_code_verifier", data.codeVerifier, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });

    return { success: true, url: data.url };
  } catch (error) {
    console.error("[actions/auth] OAuth initiation failed", error);
    return { success: false, error: "oauth_failed" };
  }
}

export async function signOut(): Promise<SignOutResult> {
  try {
    const cookieStore = await cookies();
    const auth = createAuthActions({ cookies: cookieStore });
    const { error } = await auth.signOut();

    if (error) {
      console.error("[actions/auth] Sign out failed", error);
      return { success: false, error: "sign_out_failed" };
    }

    return { success: true };
  } catch (error) {
    console.error("[actions/auth] Sign out failed", error);
    return { success: false, error: "sign_out_failed" };
  }
}
