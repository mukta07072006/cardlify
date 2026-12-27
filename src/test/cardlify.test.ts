import { describe, expect, it } from "vitest";
import { buildCsv, csvCell } from "@/lib/csv";
import { emptyAnswer, isAnswerEmpty, normalizeFormField } from "@/lib/forms";
import { closedReasonOf, parseAvailability, spotsLeft } from "@/lib/formWindow";
import { createSerialCode, EMAIL_PATTERN, isSerialField, SERIAL_FIELD_NAME } from "@/lib/email";
import { extractProjectId, generateProjectSlug } from "@/lib/urlUtils";

describe("csv export", () => {
  it("quotes, doubles quotes and keeps commas inside cells", () => {
    expect(csvCell('a,"b"')).toBe('"a,""b"""');
    expect(csvCell(null)).toBe('""');
    expect(csvCell(["x", "y"])).toBe('"x, y"');
  });
  it("neutralises spreadsheet formula injection", () => {
    expect(csvCell("=SUM(A1:A9)")).toBe('"\'=SUM(A1:A9)"');
    expect(csvCell("@cmd")).toBe('"\'@cmd"');
  });
  it("builds a full document", () => {
    expect(buildCsv(["Name"], [["Mashud"]])).toBe('"Name"\n"Mashud"');
  });
});

describe("form fields", () => {
  it("normalises a database row", () => {
    const field = normalizeFormField({
      id: "f1", label: "Email", field_type: "email", required: true,
      placeholder: null, help_text: null, options: [], position: 2,
    });
    expect(field.persisted).toBe(true);
    expect(emptyAnswer(field)).toBe("");
  });
  it("checkbox answers start empty and detect emptiness", () => {
    const field = normalizeFormField({
      id: "f2", label: "Tracks", field_type: "checkbox", required: false,
      placeholder: null, help_text: null, options: ["A"], position: 0,
    });
    expect(emptyAnswer(field)).toEqual([]);
    expect(isAnswerEmpty([])).toBe(true);
    expect(isAnswerEmpty(["A"])).toBe(false);
    expect(isAnswerEmpty("  ")).toBe(true);
  });
});

describe("form window", () => {
  it("parses availability and derives the closed reason", () => {
    const full = parseAvailability({
      status: "active", auto_close_at: null, max_submissions: 10,
      submission_count: 10, closed: true,
    });
    expect(closedReasonOf(full)).toBe("full");
    expect(spotsLeft(full)).toBe(0);
    const open = parseAvailability({
      status: "active", auto_close_at: null, max_submissions: 10,
      submission_count: 3, closed: false,
    });
    expect(closedReasonOf(open)).toBeNull();
    expect(spotsLeft(open)).toBe(7);
  });
});

describe("serial codes and email", () => {
  it("builds a prefixed serial from the project title", () => {
    expect(createSerialCode("Annual Design Summit")).toMatch(/^ADS-[A-Z2-9]{4}$/);
    expect(createSerialCode("Workshop")).toMatch(/^WORKS-[A-Z2-9]{4}$/);
  });
  it("recognises the serial chip field", () => {
    expect(isSerialField({ field_type: "text", field_name: SERIAL_FIELD_NAME })).toBe(true);
    expect(isSerialField({ field_type: "text", field_name: "Name" })).toBe(false);
    expect(isSerialField({ field_type: "photo", field_name: SERIAL_FIELD_NAME })).toBe(false);
  });
  it("validates emails", () => {
    expect(EMAIL_PATTERN.test("a@b.co")).toBe(true);
    expect(EMAIL_PATTERN.test("not-an-email")).toBe(false);
  });
});

describe("urls", () => {
  it("slugs are url-safe with a random suffix", () => {
    expect(generateProjectSlug("Annual Conference 2026!")).toMatch(/^annual-conference-2026-[A-Za-z0-9]{6}$/);
  });
  it("only UUIDs extract as project ids", () => {
    const id = "123e4567-e89b-12d3-a456-426614174000";
    expect(extractProjectId(id)).toBe(id);
    expect(extractProjectId("my-event-abc123")).toBeNull();
  });
});

import { clamp, isLegacyGeometry, legacyToPercent, normalizeGeometry, snap } from "@/lib/cardGeometry";
import { CARD_FONTS, googleFontsHref } from "@/lib/cardFonts";

describe("card geometry", () => {
  it("clamps fields fully inside the card", () => {
    const g = normalizeGeometry({ x_position: 95, y_position: -5, width: 30, height: 10, font_size: 0 });
    expect(g.x_position).toBe(70);
    expect(g.y_position).toBe(0);
    expect(g.font_size).toBe(16);
  });
  it("converts legacy pixel geometry", () => {
    expect(isLegacyGeometry({ x_position: 400 })).toBe(true);
    const g = legacyToPercent({ x_position: 400, y_position: 300, width: 160, height: 60 });
    expect(g.x_position).toBe(50);
    expect(g.y_position).toBe(50);
    expect(g.width).toBe(20);
  });
  it("snaps only when enabled", () => {
    expect(snap(13, 5, true)).toBe(15);
    expect(snap(13, 5, false)).toBe(13);
    expect(clamp(5, 0, 3)).toBe(3);
  });
});

describe("card fonts", () => {
  it("has one shared library incl. Bangla, with a valid Google Fonts URL", () => {
    expect(CARD_FONTS.some((f) => f.category === "Bangla")).toBe(true);
    const href = googleFontsHref();
    expect(href).toContain("family=Inter:wght@300;400;500;600;700;800");
    expect(href).toContain("Noto+Sans+Bengali");
  });
});
