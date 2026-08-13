import { beforeEach, describe, expect, it, vi } from "vitest";
import { ensureProfileForUser } from "@/lib/profiles";
import { createInsForgeServerClient } from "@/lib/insforge-server";
import { loadAuthenticatedPageContext } from "@/lib/page-context";

vi.mock("@/lib/profiles", () => ({
  ensureProfileForUser: vi.fn(),
}));

vi.mock("@/lib/insforge-server", () => ({
  createInsForgeServerClient: vi.fn(),
}));

const getCurrentUser = vi.fn();
const mockCreateServerClient = vi.mocked(createInsForgeServerClient);
const mockEnsureProfileForUser = vi.mocked(ensureProfileForUser);

function clientWithUser(user: { id: string; email: string | null } | null) {
  getCurrentUser.mockResolvedValue({ data: { user } });
  return { auth: { getCurrentUser } } as never;
}

describe("loadAuthenticatedPageContext", () => {
  beforeEach(() => {
    getCurrentUser.mockReset();
    mockCreateServerClient.mockReset();
    mockEnsureProfileForUser.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("reports the signed-out user so the page can redirect", async () => {
    mockCreateServerClient.mockResolvedValue(clientWithUser(null));

    const context = await loadAuthenticatedPageContext();

    expect(context).toEqual({ status: "unauthenticated" });
    expect(mockEnsureProfileForUser).not.toHaveBeenCalled();
  });

  it("returns the authenticated context once the profile is ready", async () => {
    mockCreateServerClient.mockResolvedValue(
      clientWithUser({ id: "user-1", email: "user@example.com" }),
    );
    mockEnsureProfileForUser.mockResolvedValue({ success: true });

    const context = await loadAuthenticatedPageContext();

    expect(context).toEqual({
      status: "authenticated",
      userId: "user-1",
      profileReady: true,
    });
  });

  it("degrades a thrown InsForge error into a load_failed result", async () => {
    mockCreateServerClient.mockResolvedValue({
      auth: {
        getCurrentUser: vi.fn().mockRejectedValue(new Error("network down")),
      },
    } as never);

    const context = await loadAuthenticatedPageContext();

    expect(context).toEqual({ status: "load_failed" });
  });
});
