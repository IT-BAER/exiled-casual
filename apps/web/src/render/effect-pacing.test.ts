import { describe, it, expect } from "vitest";
import { Effect } from "@babylonjs/core/Materials/effect";
import { paceEffectProcessing } from "./effect-pacing";

/** A stand-in for Babylon's Effect: processing costs `cost` ms on the fake clock. */
function rig(budgetMs = 40) {
  let clock = 0;
  const tasks: (() => void)[] = [];
  const log: string[] = [];
  class FakeEffect {
    isDisposed = false;
    constructor(private readonly engine: object, readonly name: string, private readonly cost: number) {}
    getEngine(): object { return this.engine; }
    async _processShaderCodeAsync(): Promise<void> {
      clock += this.cost;
      log.push(this.name);
    }
  }
  const engine = {};
  const plate = { up: true };
  paceEffectProcessing(engine, () => plate.up, { budgetMs, now: () => clock, defer: (run) => { tasks.push(run); }, proto: FakeEffect.prototype });
  const make = (name: string, cost: number, on: object = engine) => {
    const effect = new FakeEffect(on, name, cost);
    const done = effect._processShaderCodeAsync();
    return { effect, done };
  };
  const nextTask = () => tasks.shift()?.();
  return { make, nextTask, log, plate };
}

describe("paceEffectProcessing", () => {
  it("wraps a method Babylon still has", () => {
    expect(typeof (Effect.prototype as unknown as Record<string, unknown>)._processShaderCodeAsync).toBe("function");
  });

  it("under the plate, processes a task's budget and leaves the rest, in order, to later tasks", async () => {
    const { make, nextTask, log } = rig();
    make("a", 30);
    make("b", 30);
    const c = make("c", 30);
    make("d", 5);
    expect(log).toEqual(["a", "b"]);
    nextTask();
    expect(log).toEqual(["a", "b", "c", "d"]);
    await expect(c.done).resolves.toBeUndefined();
  });

  it("holds nothing once the plate is down, nor for an engine that never asked", () => {
    const { make, nextTask, log, plate } = rig();
    make("a", 50);
    make("b", 10);
    make("other", 10, {});
    expect(log).toEqual(["a", "other"]);
    plate.up = false;
    make("c", 10);
    expect(log).toEqual(["a", "other", "c"]);
    nextTask();
    expect(log).toEqual(["a", "other", "c", "b"]);
  });

  it("skips an effect disposed while it waited", async () => {
    const { make, nextTask, log } = rig();
    make("a", 50);
    const b = make("b", 10);
    b.effect.isDisposed = true;
    nextTask();
    expect(log).toEqual(["a"]);
    await expect(b.done).resolves.toBeUndefined();
  });
});
