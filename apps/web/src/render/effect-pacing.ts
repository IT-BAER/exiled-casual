/**
 * New shader effects processed a task's worth at a time while `holding()`.
 *
 * Every new Babylon `Effect` preprocesses its shader source (includes, defines) and links
 * its program synchronously in its constructor. Under the plate a warm-up or a first render
 * makes dozens at once: about 0.4 s inside one frame. Past `budgetMs` in a task, processing
 * waits for a later task, as if the shader were still downloading: the effect is simply not
 * ready yet. The queue drains on timers, never on the render loop, because warm-ups await
 * readiness before the loop starts.
 *
 * Wraps `Effect.prototype._processShaderCodeAsync` (a Babylon internal) once per page; an
 * engine that never registered is left alone.
 */
import { Effect } from "@babylonjs/core/Materials/effect";

interface Processable {
  getEngine(): object;
  isDisposed?: boolean;
  _processShaderCodeAsync?: (...args: unknown[]) => Promise<void>;
}

interface Waiting {
  effect: Processable;
  args: unknown[];
  resolve: () => void;
  reject: (error: unknown) => void;
}

const held = new WeakMap<object, () => boolean>();
const wrapped = new WeakSet<object>();

export function paceEffectProcessing(
  engine: object,
  holding: () => boolean,
  {
    budgetMs = 40,
    now = () => performance.now(),
    defer = (run: () => void) => { setTimeout(run, 0); },
    proto = Effect.prototype as unknown as object,
  }: { budgetMs?: number; now?: () => number; defer?: (run: () => void) => void; proto?: object } = {},
): void {
  held.set(engine, holding);
  const target = proto as Processable;
  const process = target._processShaderCodeAsync;
  if (wrapped.has(proto) || typeof process !== "function") return;
  wrapped.add(proto);

  const queue: Waiting[] = [];
  /** Processing time this task; the next drain resets it. */
  let spent = 0;
  let scheduled = false;
  const holdingFor = (effect: Processable): boolean => held.get(effect.getEngine())?.() ?? false;

  const schedule = (): void => {
    if (scheduled) return;
    scheduled = true;
    defer(drain);
  };
  const run = (effect: Processable, args: unknown[]): Promise<void> => {
    const t = now();
    try {
      return process.apply(effect, args);
    } finally {
      spent += now() - t;
      schedule();
    }
  };
  function drain(): void {
    scheduled = false;
    spent = 0;
    while (queue.length > 0 && (spent < budgetMs || !holdingFor(queue[0]!.effect))) {
      const { effect, args, resolve, reject } = queue.shift()!;
      if (effect.isDisposed) resolve();
      else run(effect, args).then(resolve, reject);
    }
    if (queue.length > 0) schedule();
  }

  target._processShaderCodeAsync = function (this: Processable, ...args: unknown[]): Promise<void> {
    if (!holdingFor(this) || (queue.length === 0 && spent < budgetMs)) return run(this, args);
    return new Promise<void>((resolve, reject) => {
      queue.push({ effect: this, args, resolve, reject });
      schedule();
    });
  };
}
