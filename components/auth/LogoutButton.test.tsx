import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { signOut } from "@/actions/auth";
import { LogoutButton } from "@/components/auth/LogoutButton";

const { reset, push } = vi.hoisted(() => ({ reset: vi.fn(), push: vi.fn() }));

vi.mock("@/actions/auth", () => ({
  signOut: vi.fn(),
}));

vi.mock("posthog-js", () => ({
  default: { reset },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

const mockSignOut = vi.mocked(signOut);

describe("LogoutButton", () => {
  beforeEach(() => {
    mockSignOut.mockReset();
    reset.mockReset();
    push.mockReset();
  });

  it("resets PostHog after a successful sign-out", async () => {
    mockSignOut.mockResolvedValue({ success: true });
    const user = userEvent.setup();

    render(<LogoutButton />);
    await user.click(screen.getByRole("button", { name: "Sign out" }));

    expect(reset).toHaveBeenCalledOnce();
    expect(push).toHaveBeenCalledWith("/");
  });

  it("keeps the PostHog identity when sign-out fails", async () => {
    mockSignOut.mockResolvedValue({ success: false, error: "sign_out_failed" });
    const user = userEvent.setup();

    render(<LogoutButton />);
    await user.click(screen.getByRole("button", { name: "Sign out" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not sign you out. Please try again.",
    );
    expect(reset).not.toHaveBeenCalled();
  });
});
