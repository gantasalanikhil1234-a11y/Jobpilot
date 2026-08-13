import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PostHogIdentifier } from "@/components/PostHogIdentifier";

const { identify } = vi.hoisted(() => ({ identify: vi.fn() }));

vi.mock("posthog-js", () => ({
  default: { identify },
}));

describe("PostHogIdentifier", () => {
  beforeEach(() => {
    identify.mockReset();
  });

  it("identifies the authenticated user", () => {
    render(<PostHogIdentifier userId="user-123" />);

    expect(identify).toHaveBeenCalledWith("user-123");
  });
});
