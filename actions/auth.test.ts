import { beforeEach, describe, expect, it, vi } from "vitest";
import { cookies } from "next/headers";
import { createAuthActions } from "@insforge/sdk/ssr";
import { initiateOAuth } from "@/actions/auth";

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

vi.mock("@insforge/sdk/ssr", () => ({
  createAuthActions: vi.fn(),
}));

const cookieStore = { set: vi.fn() };
const signInWithOAuth = vi.fn();
const signOutWithInsForge = vi.fn();
const mockCookies = vi.mocked(cookies);
const mockCreateAuthActions = vi.mocked(createAuthActions);

describe("initiateOAuth", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    mockCookies.mockResolvedValue(
      cookieStore as unknown as Awaited<ReturnType<typeof cookies>>,
    );
    mockCreateAuthActions.mockReturnValue({
      signInWithOAuth,
      signOut: signOutWithInsForge,
    } as unknown as ReturnType<typeof createAuthActions>);
    signInWithOAuth.mockReset();
    signOutWithInsForge.mockReset();
    cookieStore.set.mockReset();
  });

  it("returns a safe error when InsForge cannot sign out", async () => {
    signOutWithInsForge.mockResolvedValue({ error: new Error("failed") });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const { signOut } = await import("@/actions/auth");
    const result = await signOut();

    expect(result).toEqual({ success: false, error: "sign_out_failed" });
    expect(consoleError).toHaveBeenCalledWith(
      "[actions/auth] Sign out failed",
      expect.any(Error),
    );
  });

  it("rejects an unsupported provider without contacting InsForge", async () => {
    const result = await initiateOAuth("invalid" as "google");

    expect(result).toEqual({ success: false, error: "oauth_failed" });
    expect(signInWithOAuth).not.toHaveBeenCalled();
  });

  it("reports a configuration error when the app origin is missing", async () => {
    delete process.env.NEXT_PUBLIC_APP_URL;

    const result = await initiateOAuth("google");

    expect(result).toEqual({ success: false, error: "configuration" });
    expect(signInWithOAuth).not.toHaveBeenCalled();
  });

  it("stores the PKCE verifier and returns the provider URL", async () => {
    signInWithOAuth.mockResolvedValue({
      data: {
        codeVerifier: "verifier",
        url: "https://accounts.example.test/oauth",
      },
      error: null,
    });

    const result = await initiateOAuth("github");

    expect(signInWithOAuth).toHaveBeenCalledWith("github", {
      redirectTo: "http://localhost:3000/api/auth/callback",
      skipBrowserRedirect: true,
    });
    expect(cookieStore.set).toHaveBeenCalledWith(
      "insforge_code_verifier",
      "verifier",
      expect.objectContaining({ httpOnly: true, sameSite: "lax" }),
    );
    expect(result).toEqual({
      success: true,
      url: "https://accounts.example.test/oauth",
    });
  });

  it("returns a safe error when InsForge rejects OAuth initiation", async () => {
    signInWithOAuth.mockResolvedValue({ data: null, error: new Error("failed") });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const result = await initiateOAuth("google");

    expect(result).toEqual({ success: false, error: "oauth_failed" });
    expect(cookieStore.set).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalledWith(
      "[actions/auth] OAuth initiation failed",
      expect.any(Error),
    );
  });
});
