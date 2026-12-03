import { describe, it, expect } from "vitest";
import { latinKey } from "./latin-key";

describe("latinKey", () => {
  it("a Russian layout's W, A, S, D come back as the Latin letters", () => {
    expect(latinKey({ key: "ц", code: "KeyW" })).toBe("w");
    expect(latinKey({ key: "ф", code: "KeyA" })).toBe("a");
    expect(latinKey({ key: "ы", code: "KeyS" })).toBe("s");
    expect(latinKey({ key: "в", code: "KeyD" })).toBe("d");
  });

  it("Shift or CapsLock on a non-Latin layout still maps", () => {
    expect(latinKey({ key: "Ц", code: "KeyW" })).toBe("w");
  });

  it("other non-Latin scripts map the same way", () => {
    expect(latinKey({ key: "ς", code: "KeyW" })).toBe("w"); // Greek
    expect(latinKey({ key: "ש", code: "KeyA" })).toBe("a"); // Hebrew
  });

  it("a Latin layout keeps what its keycap types (AZERTY Z sits on KeyW)", () => {
    expect(latinKey({ key: "z", code: "KeyW" })).toBe("z");
    expect(latinKey({ key: "W", code: "KeyW" })).toBe("W");
  });

  it("punctuation on a letter key is left alone (AZERTY , and ? sit on KeyM)", () => {
    expect(latinKey({ key: ",", code: "KeyM" })).toBe(",");
    expect(latinKey({ key: "?", code: "KeyM" })).toBe("?");
  });

  it("digits, punctuation and named keys are left alone", () => {
    expect(latinKey({ key: "!", code: "Digit1" })).toBe("!");
    expect(latinKey({ key: "1", code: "Digit1" })).toBe("1");
    expect(latinKey({ key: " ", code: "Space" })).toBe(" ");
    expect(latinKey({ key: "Tab", code: "Tab" })).toBe("Tab");
    expect(latinKey({ key: "ж", code: "Semicolon" })).toBe("ж");
  });

  it("an event with no code (synthetic, some IMEs) keeps its key", () => {
    expect(latinKey({ key: "ц", code: "" })).toBe("ц");
  });
});
