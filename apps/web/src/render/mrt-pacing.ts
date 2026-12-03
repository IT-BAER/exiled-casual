/**
 * First draws into the prepass, one new program per frame while `holding()`.
 *
 * SSAO2 runs Babylon's prepass, so every lit material draws into a framebuffer of three colour
 * targets. ANGLE's D3D11 backend links a program for its first output only and compiles the
 * three-target pixel shader at that program's first draw, synchronously on the GPU process's main
 * thread (~0.4 s each on a cold cache, the page frozen meanwhile). The plate's warm-up drew about
 * 38 of them in one frame: up to 9.5 s frozen. Held to one a frame, a frame waits for one compile,
 * and a second new program's draws are skipped until a later frame, which the plate hides.
 *
 * Wraps the engine's WebGL2 context instance (the four draw calls, `useProgram`,
 * `bindFramebuffer`, `drawBuffers`) before anything draws; a context without `drawBuffers` is left alone.
 */
import type { Engine } from "@babylonjs/core/Engines/engine";

type Draw = (...args: unknown[]) => void;

export function paceMrtFirstDraws(engine: Engine, holding: () => boolean): void {
  const gl = (engine as unknown as { _gl?: WebGL2RenderingContext })._gl;
  if (!gl || typeof gl.drawBuffers !== "function") return;

  let program: WebGLProgram | null = null;
  let framebuffer: WebGLFramebuffer | null = null;
  /** Colour targets each framebuffer draws into, from its last `drawBuffers`. */
  const targets = new WeakMap<WebGLFramebuffer, number>();
  /** Programs that have made their first multi-target draw: ANGLE holds their variant now. */
  const drawn = new WeakSet<WebGLProgram>();
  let firstThisFrame = false;
  engine.onBeginFrameObservable.add(() => { firstThisFrame = false; });

  const useProgram = gl.useProgram.bind(gl);
  gl.useProgram = (p) => { program = p; useProgram(p); };
  const bindFramebuffer = gl.bindFramebuffer.bind(gl);
  gl.bindFramebuffer = (target, fb) => {
    if (target === gl.FRAMEBUFFER || target === gl.DRAW_FRAMEBUFFER) framebuffer = fb;
    bindFramebuffer(target, fb);
  };
  const drawBuffers = gl.drawBuffers.bind(gl);
  gl.drawBuffers = (buffers) => {
    if (framebuffer) targets.set(framebuffer, [...buffers].filter((b) => b !== gl.NONE).length);
    drawBuffers(buffers);
  };

  /** False skips the draw: a second program's first multi-target draw in one held frame. */
  const pass = (): boolean => {
    if (!program || !framebuffer || (targets.get(framebuffer) ?? 1) < 2 || drawn.has(program)) return true;
    if (holding()) {
      if (firstThisFrame) return false;
      firstThisFrame = true;
    }
    drawn.add(program);
    return true;
  };
  for (const name of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"] as const) {
    // WebGL1 has the instanced calls only through ANGLE_instanced_arrays, which Babylon copies onto gl.
    if (typeof gl[name] !== "function") continue;
    const draw = (gl[name] as Draw).bind(gl);
    (gl as unknown as Record<string, Draw>)[name] = (...args) => { if (pass()) draw(...args); };
  }
}
