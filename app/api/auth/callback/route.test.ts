import { beforeEach, describe, expect, it, vi } from "vitest";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { createAuthActions } from "@insforge/sdk/ssr";
import { ensureProfileForUser } from "@/lib/profiles";
import { createInsForgeServerClientWithAccessToken } from "@/lib/insforge-server";
import { GET } from "@/app/api/auth/callback/route";

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

vi.mock("@insforge/sdk/ssr", () => ({
  createAuthActions: vi.fn(),
}));

vi.mock("@/lib/profiles", () => ({
  ensureProfileForUser: vi.fn(),
}));

vi.mock("@/lib/insforge-server", () => ({
  createInsForgeServerClientWithAccessToken: vi.fn(),
}));

const cookieStore = { get: vi.fn() };
const exchangeOAuthCode = vi.fn();
const mockCookies = vi.mocked(cookies);
const mockCreateAuthActions = vi.mocked(createAuthActions);
const mockEnsureProfileForUser = vi.mocked(ensureProfileForUser);
const mockCreateServerClient = vi.mocked(createInsForgeServerClientWithAccessToken);

function callbackRequest(search = "") {
  return new NextRequest(`http://localhost:3000/api/auth/callback${search}`);
}

describe("GET /api/auth/callback", () => {
  beforeEach(() => {
    cookieStore.get.mockReset();
    exchangeOAuthCode.mockReset();
    mockCookies.mockResolvedValue(
      cookieStore as unknown as Awaited<ReturnType<typeof cookies>>,
    );
    mockCreateAuthActions.mockReset();
    mockEnsureProfileForUser.mockReset();
    mockCreateServerClient.mockReset();
    mockEnsureProfileForUser.mockResolvedValue({ success: true });
    mockCreateServerClient.mockReturnValue({} as never);
  });

  it("rejects a callback without an OAuth code before contacting InsForge", async () => {
    const response = await GET(callbackRequest());

    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?error=oauth_failed",
    );
    expect(mockCreateAuthActions).not.toHaveBeenCalled();
    expect(mockEnsureProfileForUser).not.toHaveBeenCalled();
  });

  it("rejects a callback without the PKCE verifier", async () => {
    cookieStore.get.mockReturnValue(undefined);

    const response = await GET(callbackRequest("?insforge_code=code"));

    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?error=missing_verifier",
    );
    expect(mockCreateAuthActions).not.toHaveBeenCalled();
  });

  it("exchanges a verified code, provisions the profile, and redirects to the dashboard", async () => {
    cookieStore.get.mockReturnValue({ value: "verifier" });
    exchangeOAuthCode.mockImplementation(async () => ({
      data: { user: { id: "user-1", email: "ada@example.test" } },
      error: null,
    }));
    mockCreateAuthActions.mockImplementation((options) => {
      options?.responseCookies?.set("insforge_access_token", "access-token");
      return { exchangeOAuthCode } as never;
    });

    const response = await GET(callbackRequest("?insforge_code=code"));

    expect(response.headers.get("location")).toBe("http://localhost:3000/dashboard");
    expect(exchangeOAuthCode).toHaveBeenCalledWith("code", "verifier");
    expect(mockCreateServerClient).toHaveBeenCalledWith("access-token");
    expect(mockEnsureProfileForUser).toHaveBeenCalledWith(
      expect.anything(),
      "user-1",
      "ada@example.test",
    );
  });

  it("returns a safe error redirect when the OAuth exchange fails", async () => {
    cookieStore.get.mockReturnValue({ value: "verifier" });
    const exchangeError = new Error("exchange failed");
    exchangeOAuthCode.mockResolvedValue({ data: null, error: exchangeError });
    mockCreateAuthActions.mockReturnValue({ exchangeOAuthCode } as never);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const response = await GET(callbackRequest("?insforge_code=code"));

    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?error=exchange_failed",
    );
    expect(mockEnsureProfileForUser).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalledWith(
      "[api/auth/callback] OAuth code exchange failed",
      exchangeError,
    );
  });

  it("completes sign-in when profile provisioning needs protected-page repair", async () => {
    cookieStore.get.mockReturnValue({ value: "verifier" });
    exchangeOAuthCode.mockImplementation(async () => ({
      data: { user: { id: "user-1", email: "ada@example.test" } },
      error: null,
    }));
    mockCreateAuthActions.mockImplementation((options) => {
      options?.responseCookies?.set("insforge_access_token", "access-token");
      return { exchangeOAuthCode } as never;
    });
    mockEnsureProfileForUser.mockResolvedValue({
      success: false,
      error: "profile_provision_failed",
    });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const response = await GET(callbackRequest("?insforge_code=code"));

    expect(response.headers.get("location")).toBe("http://localhost:3000/dashboard");
    expect(consoleError).toHaveBeenCalledWith(
      "[api/auth/callback] Profile provisioning failed",
    );
  });
});
