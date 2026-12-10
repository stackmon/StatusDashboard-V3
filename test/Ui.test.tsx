import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { cn } from "~/Components/Ui/cn";
import { DotBadge } from "~/Components/Ui/DotBadge";

describe("Ui primitives", () => {
  it("merges conflicting Tailwind utilities, last one wins", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-ods-text", false && "hidden", "mt-1")).toBe("text-ods-text mt-1");
  });

  it("renders the dot as decorative by default", () => {
    const html = renderToString(<DotBadge />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("bg-ods-accent");
  });

  it("names the dot when it carries meaning", () => {
    const html = renderToString(<DotBadge label="Planned maintenance" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Planned maintenance"');
    expect(html).not.toContain("aria-hidden");
  });
});
