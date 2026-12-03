import { describe, it, expect } from "vitest";
import { Observable } from "@babylonjs/core/Misc/observable";
import type { Engine } from "@babylonjs/core/Engines/engine";
import { paceMrtFirstDraws } from "./mrt-pacing";

const FRAMEBUFFER = 0x8d40;
const NONE = 0;
const COLOR = [0x8ce0, 0x8ce1, 0x8ce2];

/** The WebGL2 calls the gate wraps, recording which program each draw ran with. */
function fakeEngine() {
  const draws: string[] = [];
  let current: { name: string } | null = null;
  const gl = {
    FRAMEBUFFER, DRAW_FRAMEBUFFER: 0x8ca9, NONE,
    useProgram(p: { name: string } | null) { current = p; },
    bindFramebuffer(_target: number, _fb: object | null) {},
    drawBuffers(_buffers: number[]) {},
    drawElements() { draws.push(current!.name); },
    drawArrays() { draws.push(current!.name); },
    drawElementsInstanced() { draws.push(current!.name); },
    drawArraysInstanced() { draws.push(current!.name); },
  };
  const engine = { _gl: gl, onBeginFrameObservable: new Observable<unknown>() };
  const prepass = { fb: "prepass" };
  const shadow = { fb: "shadow" };
  return {
    engine, gl, draws, prepass, shadow,
    frame: () => engine.onBeginFrameObservable.notifyObservers(null),
    /** Bind a framebuffer, set its draw buffers once, as Babylon does for its MRT. */
    target: (fb: object, n: number) => {
      gl.bindFramebuffer(FRAMEBUFFER, fb);
      gl.drawBuffers(n > 0 ? COLOR.slice(0, n) : [NONE]);
    },
    draw: (name: string) => { gl.useProgram({ name } as never); gl.drawElements(); },
  };
}

describe("paceMrtFirstDraws", () => {
  it("while held, one program a frame makes its first prepass draw; a second waits a frame", () => {
    const f = fakeEngine();
    const programs = new Map<string, { name: string }>();
    const use = (n: string) => { if (!programs.has(n)) programs.set(n, { name: n }); f.gl.useProgram(programs.get(n)!); f.gl.drawElements(); };
    paceMrtFirstDraws(f.engine as unknown as Engine, () => true);
    f.target(f.prepass, 3);
    f.frame();
    use("rock");
    use("rock");
    use("wall");
    expect(f.draws).toEqual(["rock", "rock"]);
    f.frame();
    use("rock");
    use("wall");
    use("floor");
    expect(f.draws).toEqual(["rock", "rock", "rock", "wall"]);
    f.frame();
    use("floor");
    expect(f.draws.at(-1)).toBe("floor");
  });

  it("never holds a draw into a single target, such as a shadow map", () => {
    const f = fakeEngine();
    paceMrtFirstDraws(f.engine as unknown as Engine, () => true);
    f.target(f.shadow, 1);
    f.frame();
    f.draw("a");
    f.draw("b");
    f.draw("c");
    expect(f.draws).toEqual(["a", "b", "c"]);
  });

  it("draws everything once the plate is down", () => {
    const f = fakeEngine();
    let held = true;
    paceMrtFirstDraws(f.engine as unknown as Engine, () => held);
    f.target(f.prepass, 3);
    f.frame();
    held = false;
    f.draw("a");
    f.draw("b");
    expect(f.draws).toEqual(["a", "b"]);
  });

  it("skips draw calls the context lacks (WebGL1 without instancing) and still paces the rest", () => {
    const f = fakeEngine();
    const gl = f.gl as Partial<typeof f.gl>;
    delete gl.drawElementsInstanced;
    delete gl.drawArraysInstanced;
    paceMrtFirstDraws(f.engine as unknown as Engine, () => true);
    expect(gl.drawElementsInstanced).toBeUndefined();
    f.target(f.prepass, 3);
    f.frame();
    f.draw("a");
    f.draw("b");
    expect(f.draws).toEqual(["a"]);
  });

  it("leaves a context without drawBuffers (WebGL1) alone", () => {
    const gl = { drawElements() {} };
    const engine = { _gl: gl, onBeginFrameObservable: new Observable<unknown>() };
    const before = gl.drawElements;
    paceMrtFirstDraws(engine as unknown as Engine, () => true);
    expect(gl.drawElements).toBe(before);
  });
});
