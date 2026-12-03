import { describe, expect, it } from "vitest";
import { oauthReturnPath } from "@/lib/oauth-return-path";

describe("oauthReturnPath", () => {
  it("preserves a same-origin consent path with query and fragment", () => {
    expect(oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc123#approve")).toBe(
      "/.lovable/oauth/consent?authorization_id=abc123#approve",
    );
  });

  it("rejects external and network-path redirects", () => {
    expect(oauthReturnPath("https://outside.invalid/steal")).toBe("/");
    expect(oauthReturnPath("//outside.invalid/steal")).toBe("/");
  });

  it("rejects backslashes and control characters", () => {
    expect(oauthReturnPath("/\\outside.invalid/steal")).toBe("/");
    expect(oauthReturnPath("/safe\n/steal")).toBe("/");
  });

  it("rejects non-string and relative input", () => {
    expect(oauthReturnPath(undefined)).toBe("/");
    expect(oauthReturnPath("admin")).toBe("/");
  });
});
