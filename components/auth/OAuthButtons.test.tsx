import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { initiateOAuth } from "@/actions/auth";
import { OAuthButtons } from "@/components/auth/OAuthButtons";

vi.mock("@/actions/auth", () => ({
  initiateOAuth: vi.fn(),
}));

const mockInitiateOAuth = vi.mocked(initiateOAuth);

describe("OAuthButtons", () => {
  beforeEach(() => {
    mockInitiateOAuth.mockReset();
  });

  it("starts Google OAuth when the user chooses Google", async () => {
    mockInitiateOAuth.mockReturnValue(new Promise(() => undefined));
    const user = userEvent.setup();

    render(<OAuthButtons />);
    await user.click(screen.getByRole("button", { name: "Continue with Google" }));

    expect(mockInitiateOAuth).toHaveBeenCalledWith("google");
  });

  it("shows a human readable error when OAuth cannot start", async () => {
    mockInitiateOAuth.mockResolvedValue({ success: false, error: "oauth_failed" });
    const user = userEvent.setup();

    render(<OAuthButtons />);
    await user.click(screen.getByRole("button", { name: "Continue with GitHub" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not start sign in. Please try again.",
    );
  });

  it("disables both choices while an OAuth request is pending", async () => {
    let resolveRequest: (value: Awaited<ReturnType<typeof initiateOAuth>>) => void = () => undefined;
    mockInitiateOAuth.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const user = userEvent.setup();

    render(<OAuthButtons />);
    await user.click(screen.getByRole("button", { name: "Continue with Google" }));

    const [googleButton, githubButton] = screen.getAllByRole("button");
    expect(googleButton).toBeDisabled();
    expect(githubButton).toBeDisabled();

    resolveRequest!({ success: false, error: "oauth_failed" });
  });
});
