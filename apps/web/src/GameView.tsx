import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Engine, Vector3 } from "@babylonjs/core";
import type { Scene } from "@babylonjs/core";
import { applyGraphics, capMaterialLights, createScene, setMapFill } from "./render/engine";
import { drawAllCasters } from "./render/shadow-cull";
import { warmFireFlames } from "./render/flames";
import { canvasProjector } from "./render/projector";
import { buildLevel, applyBiomeTint, applyTilesetFloor, tilesetDir } from "./render/level";
import { setGroundPatch } from "./render/ground-patch";
import { buildSea, stirSea } from "./render/sea";
import type { WakeBody } from "./render/wake";
import { Presence } from "./presence";
import { ErrorBoundary, PanelBoundary } from "./ErrorBoundary";
import { buildHideoutDecor, clearHideoutDecor } from "./render/hideout";
import { updateAtlasModel } from "./render/atlas-model";
import { attachHideoutEdit, type HideoutEditState } from "./input/hideout-edit";
import { SnapshotRenderer, PROP_YAW_SHIFT } from "./render/renderer";
import { loadProps, resetProps } from "./render/props";
import { loadMonsters, resetMonsters } from "./render/monsters";
import { loadPet, resetPet } from "./render/pet";
import { enablePhysics, resetPhysics } from "./render/ragdoll";
import { clearGallery, spawnAsset } from "./render/gallery";
import { AssetSpawner } from "./hud/AssetSpawner";
import { resetFireLights } from "./render/lights";
import { loadRocks, resetRocks } from "./render/rocks";
import { loadPlayerRig, resetPlayerRig, type Body } from "./render/rig";
import {
  buildSkyEnvironment,
  ENVIRONMENT_INTENSITY,
  GROUND_COLOR,
  SKY_COLOR,
} from "./render/environment";
import { attachBindings } from "./input/bindings";
import { portalIntent } from "./input/intents";
import { latinKey } from "./input/latin-key";
import { isTextEntry } from "./input/text-entry";
import { ALL_SFX, CORE_SFX, playSfx, preloadSfx, setAmbient, stopAmbient } from "./audio/sfx";
import { setMusic, setMusicDead, stopMusic } from "./audio/music";
import { createSoundscape } from "./audio/soundscape";
import { createPlayerVoice, playerVoiceSfx, speakerFor } from "./audio/player-voice";
import { telemetry } from "./telemetry/client";
import { reportError } from "./telemetry/errors";
import { createGameObserver } from "./telemetry/observe";
import { createNpcVoice, MAREN, MAREN_SFX, VARKIS, VARKIS_SFX } from "./audio/npc-voice";
import { createDebugSnapshotLog, dlog } from "./debug";
import { preloadUiArt } from "./ui-art";
import { preloadWorldArt } from "./render/world-art";
import { setTitle } from "./title";
import { FeedbackDialog, type FeedbackKind } from "./menu/FeedbackDialog";
import { Hud, BAR_H, ORB_RISE } from "./hud/Hud";
import { share } from "./share";
import { PreparationPanel } from "./hud/PreparationPanel";
import { InventoryPanel } from "./hud/InventoryPanel";
import { CharacterPanel } from "./hud/CharacterPanel";
import { PassiveTreePanel } from "./hud/PassiveTreePanel";
import { LootLabels } from "./hud/LootLabels";
import { NpcLabels } from "./hud/NpcLabels";
import { MonsterHealthBars } from "./hud/MonsterHealthBars";
import { warmSkillFx } from "./render/skill-fx";
import { warmKit } from "./render/skills/kit";
import { warmSkillLooks } from "./render/skills/warm-looks";
import { CLASS_LOOKS, SKILL_LOOKS } from "./render/skills";
import { warmBossFx } from "./render/boss-fx";
import { warmEntityLooks, warmProjectiles } from "./render/meshes";
import { paceShaderLinks } from "./render/link-pacing";
import { paceMrtFirstDraws } from "./render/mrt-pacing";
import { paceEffectProcessing } from "./render/effect-pacing";
import { Minimap } from "./hud/Minimap";
import { BuffBar } from "./hud/BuffBar";
import { DebugStats } from "./hud/DebugStats";
import { DeathRecap } from "./hud/DeathRecap";
import { Divider, FramedPanel, GOLD, MenuButton, DISPLAY, SERIF } from "./menu/frames";
import { LoadingScreen, LOADING_ART, FADE_MS } from "./LoadingScreen";
import { READY_CAP_MS, SETTLE_CAP_MS, settleGate, warmDoneGate } from "./settle";
import { createLoadClock } from "./load-phases";
import { reloadPage } from "./chunk-reload";
import { beginLoad, setLoadPart } from "./load-progress";
import { pickTip } from "./tips";
import { hasEnteredMap, useObjective } from "./hud/first-map";
import { OptionsPanel } from "./menu/OptionsPanel";
import { DEFAULT_SETTINGS, MOUSE_SLOT_BASE, MOVE_SOCKET, SKILL_SLOT_COUNT, controlModeOf, presetOf, stepDown, type ControlMode, type Settings } from "./settings";
import { enforceMode, socketForKey } from "./controls";
import { ControlsDialog } from "./menu/ControlsDialog";
import { FpsGuard } from "./fps-guard";
import { createDevApi } from "./dev/dev-api";
import { recordFrames } from "./dev/frame-recorder";
import type { FrameHook, Projector } from "./hud/LootLabels";
import { brazierSpotsFor, fnv1a32, type AreaLayout } from "@exiled/mapgen";
import { BIOMES, characterClass, defaultAttackFor, mapBase } from "@exiled/content-runtime";
import type { Snapshot, FromWorker, Intent, ShopId, ToWorker, SpawnKind } from "@exiled/protocol";
import { atlasGraph, atlasNodeTier, isNodeReachable, mapBaseIdForNode, DEFAULT_CLASS_ID } from "@exiled/rules";

/** The lab and harness world, which has no character to seed from. */
const LAB_SEED = 42;
/** A new character's Atlas, starting stones and vendor derive from its own id; a saved one restores its seed. */
const worldSeed = (characterId: string): number => (characterId === "" ? LAB_SEED : fnv1a32(characterId));
const MS_PER_TICK = 1000 / 30;

export interface GameViewProps {
  /**
   * The roster entry being played. Empty means the pre-roster single save, which
   * is what the lab and the tests boot; the worker keeps both paths.
   */
  characterId?: string;
  /** Its class, known before the first snapshot, so the rig loads its body up front. */
  classId?: string;
  /** Leave the game and go back to character select. */
  onExit?: () => void;
  /** The worker could not load this character's save; nothing ran and nothing was saved. */
  onLoadFailed?: () => void;
  /** What the player has set. Defaulted so the lab and the tests can boot bare. */
  settings?: Settings;
  /** Report a change up; App is what applies sound and persists. */
  onSettingsChange?: (next: Settings) => void;
  /** Never played before: a character with no control mode yet is asked for one. */
  fresh?: boolean;
  /**
   * DEV `?play&lab&class=<id>`: a never-saved session of a fresh level-30 character
   * of this class, every skill granted, dummies standing. Touches no save.
   */
  lab?: string;
}

/**
 * What `scene.isReady` is still waiting on, in its own order: pending loads, meshes,
 * the per-mesh stages (glow layer), particle systems, the camera. Reads Babylon
 * internals, so every field is optional and a stub scene yields "".
 */
function readinessBlockers(scene: Scene): string {
  const s = scene as unknown as {
    _pendingData?: { url?: string; name?: string }[];
    _isReadyForMeshStage?: { action: (mesh: unknown, instanced: boolean) => boolean }[];
    meshes?: Scene["meshes"];
    particleSystems?: Scene["particleSystems"];
    activeCamera?: Scene["activeCamera"];
  };
  const names = (xs: { name?: string }[]) => xs.slice(0, 12).map((x) => x.name ?? "?").join(",");
  const meshes = (s.meshes ?? []).filter((m) => m.subMeshes?.length);
  const out = [
    `pending=${names((s._pendingData ?? []).map((p) => ({ name: p.url ?? p.name ?? "?" })))}`,
    `meshes=${names(meshes.filter((m) => !m.isReady(true)))}`,
    `stages=${names(meshes.filter((m) => !(s._isReadyForMeshStage ?? []).every((st) => {
      try { return st.action(m, m.hasInstances || m.hasThinInstances); } catch { return false; }
    })))}`,
    `particles=${names((s.particleSystems ?? []).filter((p) => !p.isReady()))}`,
    `camera=${s.activeCamera ? s.activeCamera.isReady(true) : "none"}`,
  ];
  return out.join(" ");
}

export function GameView({
  characterId = "",
  classId: playedClassId = DEFAULT_CLASS_ID,
  onExit,
  onLoadFailed,
  settings = DEFAULT_SETTINGS,
  onSettingsChange,
  fresh = false,
  lab,
}: GameViewProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [hoveredEntityId, setHoveredEntityId] = useState<number | null>(null);
  // Edit Hideout (input/hideout-edit.ts): whether the mode is on, and what it holds.
  const [hideoutEdit, setHideoutEdit] = useState<HideoutEditState>({ active: false, hovered: null, carrying: null, valid: true });
  const hideoutEditRef = useRef<ReturnType<typeof attachHideoutEdit> | null>(null);
  const [targetId, setTargetId] = useState<number | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  // Backpack cell holding the waystone seated in the map-device socket, null while empty.
  const [socketedCell, setSocketedCell] = useState<{ x: number; y: number } | null>(null);
  // PoE opens the stash beside the inventory, never on its own.
  const [stashOpen, setStashOpen] = useState(false);
  // The bench takes the same left-hand slot as the stash, so one closes the other.
  const [vendorOpen, setVendorOpen] = useState(false);
  // Whose counter that window is: the vendor's shelf, or Maren's table of waystones.
  const [shop, setShop] = useState<ShopId | undefined>(undefined);
  // Transfers the panel refuses before any intent: the sim never sees them, so its
  // pickupRefusedTick cannot carry the Inventory Full note.
  const [refusedSeq, setRefusedSeq] = useState(0);
  const onTransferRefused = useCallback(() => setRefusedSeq((n) => n + 1), []);
  const [varkis] = useState(() => createNpcVoice(VARKIS));
  const [maren] = useState(() => createNpcVoice(MAREN));
  // The window's state, not the click: he speaks only for a window that really opened or closed.
  useEffect(() => { varkis.window(vendorOpen && shop === undefined); }, [varkis, vendorOpen, shop]);
  useEffect(() => { maren.window(vendorOpen && shop === "maps"); }, [maren, vendorOpen, shop]);
  // Whoever is talking to him watches him, wherever he stands.
  useEffect(() => {
    rendererRef.current?.setTalkingTo(!vendorOpen ? null : shop === "maps" ? "cartographer" : "vendor");
  }, [vendorOpen, shop]);
  const [characterOpen, setCharacterOpen] = useState(false);
  // The passive tree (P). Fullscreen, like PoE's own, and render-only until a
  // node is clicked — the sim owns whether that click is allowed.
  const [passivesOpen, setPassivesOpen] = useState(false);
  // The Escape menu: the only way back out to character select.
  const [gameMenuOpen, setGameMenuOpen] = useState(false);
  /** Which report dialog is open, if any. Overlays take turns here too. */
  const [feedback, setFeedback] = useState<FeedbackKind | null>(null);

  /**
   * Escape stops the world.
   *
   * The panel said "Paused" and nothing was: monsters kept walking in behind the
   * menu and a burning ground kept burning while the player read it. The sim
   * lives in a worker with its own clock, so pausing is one message and the
   * clock stops — no tick is skipped and the run resumes exactly where it was.
   *
   * The pause menu and the passive tree pause; the tree covers the whole screen,
   * so nothing behind it can be watched. The inventory, the Atlas and the
   * character sheet are things PoE leaves the world running behind.
   */
  // The loading plate pauses too: a map that builds for 15 s must not spend the
  // 10 s spawn grace, or let a pack walk in, before he can see it.
  const [plateHold, setPlateHold] = useState(false);
  const paused = gameMenuOpen || passivesOpen || plateHold;
  useEffect(() => {
    dlog("sim", paused ? "paused" : "resumed");
    workerRef.current?.postMessage({ type: "pause", paused } satisfies ToWorker);
  }, [paused]);
  const [optionsOpen, setOptionsOpen] = useState(false);
  // F3 performance readout. Render-only; toggleable even on the death screen.
  const [statsOpen, setStatsOpen] = useState(false);
  // F4 asset menu, and how many exhibits it has stood up. DEV only.
  const [spawnerOpen, setSpawnerOpen] = useState(false);
  const [spawned, setSpawned] = useState(0);
  // Where a spawned asset is put: in front of wherever the camera is looking,
  // which is the player. The camera is built in the mount effect like the scene.
  const cameraRef = useRef<{ target: Vector3 } | null>(null);
  // Tab's big centred map, meant to be left open while running. Render-only.
  const [overlayMapOpen, setOverlayMapOpen] = useState(false);
  // The Options panel applies graphics to the LIVE scene, and the scene is built
  // inside the mount effect where nothing else can reach it.
  const sceneRef = useRef<Scene | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const rendererRef = useRef<SnapshotRenderer | null>(null);
  // The keydown listener is attached once, so it cannot read these flags
  // directly without reading them as they were on mount. One mirror ref is
  // cheaper than five functional updates that also have to decide something.
  const overlayOpenRef = useRef(false);
  overlayOpenRef.current =
    panelOpen || inventoryOpen || stashOpen || vendorOpen || characterOpen || optionsOpen || passivesOpen;
  /**
   * Stable props for the passive tree, so a snapshot cannot re-render it.
   *
   * The worker builds a NEW `passives` array in every snapshot, thirty a
   * second, and the panel is two thousand SVG elements: handed fresh
   * identities it rebuilt them all each tick, which React time-sliced into
   * ~150ms bursts once a second — the stutter felt while panning the tree.
   * The array reference is kept until its CONTENT changes, and the two
   * callbacks close over refs, so every prop is still except when a point is
   * actually spent.
   */
  const allocRef = useRef<readonly string[]>([]);
  const alloc = snapshot?.player.passives ?? [];
  if (allocRef.current.length !== alloc.length || allocRef.current.some((v, i) => v !== alloc[i])) {
    allocRef.current = alloc;
  }
  const allocatedPassives = allocRef.current;
  // The cursor's world point, published by the bindings for the HUD's Portal button.
  const getAimRef = useRef<(() => { x: number; y: number } | null) | null>(null);
  const sendIntent = useCallback((intent: Intent) => {
    // Logged where it is SENT rather than diffed out of a snapshot: an intent the
    // sim refused leaves no trace in the world, and that is exactly the case the
    // log exists for. See debug.ts.
    dlog("intent", intent.kind, intent);
    workerRef.current?.postMessage({ type: "intent", intent } satisfies ToWorker);
  }, []);
  const sendSpawn = useCallback((what: SpawnKind) => {
    dlog("intent", "spawn", what);
    workerRef.current?.postMessage({ type: "spawn", what } satisfies ToWorker);
  }, []);
  const closePassives = useCallback(() => setPassivesOpen(false), []);
  // Stable, so the memo'd atlas and inventory panels skip the renders their data did not cause.
  const ejectStone = useCallback(() => setSocketedCell(null), []);
  // A node picked on the Atlas; the inventory comes up so a stone can be dragged in.
  const selectNode = useCallback(() => {
    telemetry.track({ k: "device", action: "select" });
    setInventoryOpen(true);
  }, []);
  const closeAtlas = useCallback(() => setPanelOpen(false), []);
  /** The Atlas seed and the seated stone's tier, for telemetry, without unsettling the memo'd panel's callbacks. */
  const atlasRef = useRef({ seed: 0, stone: 0 });
  const activateMap = useCallback((atlasNodeId: string, x: number, y: number) => {
    sendIntent({ kind: "activateMap", atlasNodeId, x, y });
    const { seed, stone } = atlasRef.current;
    telemetry.track({ k: "device", action: "activate" });
    telemetry.track({ k: "atlas", node: atlasNodeId, tier: atlasNodeTier(atlasGraph(seed), atlasNodeId), stone });
    setPanelOpen(false);
  }, [sendIntent]);
  const closeStash = useCallback(() => setStashOpen(false), []);
  const closeVendor = useCallback(() => setVendorOpen(false), []);
  const socketWaystone = useCallback((x: number, y: number) => {
    telemetry.track({ k: "device", action: "socket" });
    setSocketedCell({ x, y });
  }, []);
  const closeInventory = useCallback(() => { setInventoryOpen(false); setStashOpen(false); setVendorOpen(false); }, []);

  /**
   * Down and waiting on the death screen. Same mirror-ref trick as above, and for
   * the same reason: the keydown listener is attached once. While it is set, no
   * hotkey opens anything — the screen has exactly two answers and neither of them
   * is the inventory.
   */
  const deadRef = useRef(false);
  deadRef.current = snapshot !== null && !snapshot.player.alive;
  const isDead = deadRef.current;
  useEffect(() => { setMusicDead(isDead); }, [isDead]);
  /**
   * The skill bar, mirrored for the same reason: `attachBindings` is called once on
   * mount and its key handler has to fire whatever is in the socket NOW, not
   * whatever was in it when the game started.
   */
  const skillBarRef = useRef<(string | null)[]>([]);
  skillBarRef.current = snapshot?.skillBar ?? [];
  // The control mode and its keymap, mirrored for the same reason again.
  const controlMode = controlModeOf(settings, characterId);
  const keybinds = settings.ui.keybinds[controlMode];
  const controlModeRef = useRef<ControlMode>(controlMode);
  controlModeRef.current = controlMode;
  const keybindsRef = useRef(keybinds);
  keybindsRef.current = keybinds;
  // A bar that breaks the mode is put right the moment it arrives: an old
  // character's, and a fresh one's as soon as his mode is chosen.
  const liveBar = snapshot?.skillBar;
  const classId = snapshot?.player.classId ?? DEFAULT_CLASS_ID;
  const sentBarRef = useRef<string | null>(null);
  useEffect(() => {
    if (!liveBar || liveBar.length !== SKILL_SLOT_COUNT) return;
    const fixed = enforceMode(liveBar, controlMode, defaultAttackFor(classId));
    if (fixed === liveBar) { sentBarRef.current = null; return; }
    // Once per distinct fix: a bar the sim refused is not asked for again every tick.
    const key = JSON.stringify(fixed);
    if (sentBarRef.current === key) return;
    sentBarRef.current = key;
    sendIntent({ kind: "setSkillBar", bar: [...fixed] });
  }, [liveBar, controlMode, classId, sendIntent]);
  // The whole settings and their setter, for the Auto graphics guard's timer.
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const onSettingsChangeRef = useRef(onSettingsChange);
  onSettingsChangeRef.current = onSettingsChange;
  /** The inventory's Cosmetics tab switching the cat; stable, so the memoised panel skips the 30 Hz renders. */
  const togglePet = useCallback((pet: boolean) => {
    const s = settingsRef.current;
    onSettingsChangeRef.current?.({ ...s, ui: { ...s.ui, pet } });
  }, []);
  /** One line saying Auto just lowered the preset; cleared after a few seconds. */
  const [graphicsNote, setGraphicsNote] = useState<string | null>(null);
  // The map's layout, kept for the minimap. Null in the hideout, which has none.
  const [areaLayout, setAreaLayout] = useState<AreaLayout | null>(null);
  const [project, setProject] = useState<Projector | null>(null);
  const [afterFrame, setAfterFrame] = useState<FrameHook | null>(null);
  const [entityWorldPos, setEntityWorldPos] =
    useState<((id: number) => { x: number; y: number } | null) | null>(null);
  const [pick, setPick] = useState<((id: number, x: number, y: number) => void) | null>(null);
  const workerRef = useRef<Worker | null>(null);
  /**
   * The loading plate. True from mount, and true again from the moment an `area`
   * message lands until frames for that area arrive at a playable pace (`settle.ts`).
   *
   * There is no timer anywhere in this path on purpose (`docs/09` rule 8). The
   * three other facts — assets loaded, level built, textures ready — are all
   * upstream of the painted frame, so one signal covers them: the render loop
   * only starts after `loadPlayerRig`/`loadProps`/`loadRocks`/`loadMonsters` resolve, and the
   * paint is only armed once `scene.executeWhenReady` says the new area's
   * materials are in. A scene can report every other kind of ready and still
   * draw one black frame, which is the frame the player would have seen, and
   * a GPU compiles a first-seen shader on its first draw, so the frames after it
   * can still take seconds each.
   */
  const [loading, setLoading] = useState(true);
  /** The world is ready and the plate is dissolving off it. Cleared by the next area. */
  const [leaving, setLeaving] = useState(false);
  /** Where we are going, already resolved. The plate names the destination, not the origin. */
  const [area, setArea] = useState<{ name: string; art: string | undefined }>({
    name: "Hideout",
    art: `${LOADING_ART}/hideout.jpg`,
  });

  // The tab names the place the character is standing in.
  useEffect(() => { setTitle(area.name); }, [area.name]);
  /** Chosen when a load STARTS, so a re-render mid-load cannot swap the line being read. */
  const [tip, setTip] = useState(() => pickTip(Math.random, !hasEnteredMap(settings, characterId)));

  // Resolve the socketed item on each render; clear the cell when the item is gone.
  const socketedItem = socketedCell && snapshot
    ? snapshot.inventory.items.find(
        (i) => i.x === socketedCell.x && i.y === socketedCell.y && i.baseId === "map.waystone",
      ) ?? null
    : null;
  // Memoised: a fresh object each render would defeat PreparationPanel's memo.
  const waystone = socketedItem?.waystone;
  const socketedStone = useMemo(
    () => (waystone ? { ...socketedCell!, ...waystone } : null),
    [socketedCell, waystone],
  );
  atlasRef.current = { seed: snapshot?.atlasSeed ?? 0, stone: socketedStone?.tier ?? 0 };
  // Every way the device closes (button, Escape, walking off, activation, area change,
  // revive) hands the stone back, or it sits seated in a node you cannot open.
  useEffect(() => {
    if (!panelOpen) setSocketedCell(null);
  }, [panelOpen]);
  // The device's panel state, not the ways it changes: there are six ways to close it.
  const panelWas = useRef(false);
  const panelOpenedAt = useRef(0);
  useEffect(() => {
    if (panelOpen !== panelWas.current) {
      if (panelOpen) panelOpenedAt.current = performance.now();
      telemetry.track(panelOpen
        ? { k: "device", action: "open" }
        : { k: "device", action: "close", secs: Math.round((performance.now() - panelOpenedAt.current) / 1000) });
    }
    panelWas.current = panelOpen;
  }, [panelOpen]);
  // Clear the cell reference once the item moves away (consumed, moved, or picked up).
  useEffect(() => {
    if (socketedCell && !socketedItem) setSocketedCell(null);
  }, [snapshot]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Spawn sim worker
    const worker = new Worker(
      new URL("./worker/sim-worker.ts", import.meta.url),
      { type: "module" },
    );
    workerRef.current = worker;
    worker.onerror = (e) => reportError("worker", e.message || "worker error", undefined, e.filename);
    worker.onmessageerror = () => reportError("worker", "worker messageerror");
    const mountedAt = performance.now();
    const clock = createLoadClock(mountedAt, (phase, ms) => telemetry.track({ k: "loadPhase", phase, ms }));
    telemetry.setLoading(true);
    let gameMsSent = false;
    const query = new URLSearchParams(window.location.search);
    const bot = import.meta.env?.DEV === true && query.has("bot");
    // `?bot=kit` / `?bot=kit2`: the bot plays its class's whole kit (worker-core's `botKit`).
    const botKit = bot ? ({ kit: 1, kit2: 2 } as Record<string, number>)[query.get("bot") ?? ""] : undefined;
    // `&gems=<n>`: the gem level that kit fights at, for a fight that has to last.
    const botGems = botKit ? Math.trunc(Number(query.get("gems"))) || 0 : 0;
    // ?tour: bot mode's open Atlas and no saving, with the player at the controls.
    const tour = import.meta.env?.DEV === true && query.has("tour");
    // `lab` rides beside the protocol's init: sim-worker reads it in a dev build only.
    const labClass = import.meta.env?.DEV === true ? lab : undefined;
    worker.postMessage({
      type: "init", seed: worldSeed(characterId), characterId, bot, tour, ...(labClass ? { lab: labClass } : {}),
      ...(botKit ? { kit: botKit } : {}), ...(botGems > 0 ? { gems: botGems } : {}),
    } satisfies ToWorker & { lab?: string; kit?: number; gems?: number });
    /** DEV: `window.__lab`, ready once the lab's scene is drawn and its dummies stand in it. */
    const labState: { ready: boolean } | null = labClass ? { ready: false } : null;
    if (import.meta.env?.DEV && labState) (window as unknown as { __lab?: unknown }).__lab = labState;

    let prevSnap: Snapshot | null = null;
    let curSnap: Snapshot | null = null;
    /** What React last rendered; `share` keeps its unchanged branches so `memo` panels skip. */
    let shownSnap: Snapshot | null = null;
    let prevTickTime = performance.now();
    /**
     * Armed by an `area` message once the scene reports ready, fed every frame
     * painted after it, cleared once it says the frames have settled. A local rather than a ref because it is only
     * ever read and written inside this effect, and it must die with the scene
     * it describes — this component's own cleanup is the only correct lifetime
     * for it, StrictMode's second mount included.
     */
    let settled: ((now: number) => boolean) | null = null;
    /** When the current area arrived; the settle arms without `executeWhenReady` READY_CAP_MS after it. */
    let areaAt: number | null = null;
    /** Drops the warm-up copies of every spawnable look. Held until the plate settles. */
    let releaseWarm: (() => void) | null = null;
    /** The models are in and an area is built: the warm-up waits for both, or it warms greyboxes. */
    let modelsIn = false;
    let areaIn = false;
    /** Lets the warm-up copies go once every mesh is ready and drawn. Reset per warm-up. */
    let warmDone = warmDoneGate();
    /** Pending unmount of the plate, one fade after ready. Cancelled by a new area. */
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    /** The plate is up and its bar is following the scene's materials. */
    let plateUp = true;
    /**
     * The fight, heard. Fed every snapshot and reset on every area, since it
     * works by diffing consecutive ones and a rebuilt area shares no entity ids
     * with the one before it. Loading starts here rather than on first use so the
     * opening bolt of a session is not the one that fires in silence.
     */
    const speaker = speakerFor(playedClassId, characterClass(playedClassId).body);
    const soundscape = createSoundscape({ voice: createPlayerVoice(speaker) });
    /** The same snapshots, said out loud, when ui.debugLogging is on. */
    const debugLog = createDebugSnapshotLog();
    /** The same snapshots, counted for telemetry: read-only, never an intent. */
    const watch = createGameObserver();
    // Read once per beat, so the containers opened and monsters killed since the last one ride on it.
    telemetry.setContext(() => {
      const caches = watch.takeCaches(), kills = watch.takeKills();
      return { ...watch.context(), ...(caches > 0 ? { caches } : {}), ...(kills > 0 ? { kills } : {}) };
    });
    const dropBeatHook = telemetry.addBeatHook(() => {
      const l = watch.takeLoot();
      if (l) telemetry.track({ k: "loot", ...l });
    });
    // Core first; the whole library follows once the plate lifts (below). What a
    // cue costs is one fetch, and the only cue that can ever be heard late is the
    // one that is still on the wire when it fires.
    void preloadSfx(CORE_SFX);

    // Babylon engine + render loop
    // Ask for the discrete GPU on dual-GPU laptops; context-loss recovery is a
    // reload anyway, so skip the bookkeeping Babylon does to support it.
    const engine = new Engine(canvas, true, {
      powerPreference: "high-performance",
      doNotHandleContextLost: true,
    });
    // Before any material: first-visit shader finalizes in link order, one wait per task (render/link-pacing.ts).
    const links = paceShaderLinks(engine);
    // Under the plate, one program's first prepass draw per frame (render/mrt-pacing.ts).
    paceMrtFirstDraws(engine, () => plateUp);
    // Under the plate, new effects' shader preprocessing a task's budget at a time (render/effect-pacing.ts).
    paceEffectProcessing(engine, () => plateUp);
    // A lost GL context (GPU reset, driver update, too many live contexts) leaves
    // a dead canvas. We skip Babylon's in-place restore on purpose (the scene
    // rebuilds cleanly from a reload, and the restore machinery is bookkeeping on
    // every frame for a case this rarely hits) and reload instead. The guard
    // stops a reload loop when the loss recurs during load: reload once, then if
    // the session survives, clear the flag so a later loss can try again.
    const onContextLost = (ev: Event) => {
      ev.preventDefault(); // without this the browser never fires a restore
      reportError("webgl", "webglcontextlost");
      if (sessionStorage.getItem("gl-reloaded")) return;
      sessionStorage.setItem("gl-reloaded", "1");
      reloadPage("webgl");
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    const glGuardTimer = window.setTimeout(() => sessionStorage.removeItem("gl-reloaded"), 8000);
    const { scene, camera, detachZoom } = createScene(engine);
    sceneRef.current = scene;
    cameraRef.current = camera;
    /** Every spawnable look drawn once behind the plate, held until it settles. */
    const warmLooks = () => {
      releaseWarm?.();
      // No foe or loot in the hideout and only this class casts there; a map and the lab warm all.
      const home = stoodIn === "hideout" && !labState;
      const entities = warmEntityLooks(scene, { map: !home });
      const skills = warmSkillLooks(scene, home ? CLASS_LOOKS[playedClassId] ?? SKILL_LOOKS : undefined);
      const flames = warmFireFlames();
      releaseWarm = () => { entities(); skills(); flames(); };
      warmDone = warmDoneGate();
      // Before the plate's readiness check readies the warm-up's new materials.
      capMaterialLights(scene);
      // Three frames: every map, the round-robin fire cubes included, gets one.
      drawAllCasters(scene, 3);
    };
    engineRef.current = engine;
    const renderer = new SnapshotRenderer(scene);
    rendererRef.current = renderer;
    // The cat is not on the loading plate's critical path: it attaches itself
    // to its actor whenever the file lands.
    void loadPet(scene);

    // Ground-item name plates live in the DOM, so they need the camera's
    // world -> canvas projection.
    setProject(() => canvasProjector(scene, camera, engine));

    // Monster health bars follow the mesh, not the snapshot: the renderer
    // interpolates positions per frame and a bar pinned to 30 Hz stutters.
    setEntityWorldPos(() => (id: number) => renderer.entityWorldPos(id));

    // Labels are placed after the frame is drawn, never on their own rAF: see
    // FrameHook in hud/LootLabels.tsx for what a frame of lag looks like.
    // Guarded: a test's stub scene has no observables, and the labels fall back
    // to their own frame callback when this stays null.
    if (scene.onAfterRenderObservable) {
      setAfterFrame(() => (cb: () => void) => {
        const observer = scene.onAfterRenderObservable.add(cb);
        return () => { scene.onAfterRenderObservable.remove(observer); };
      });
    }

    // Bindings need the scene for ground picking, and must be attached before the
    // onmessage handler below so onSnapshot exists when the worker starts sending.
    const { detach, onSnapshot, approach, getAim } = attachBindings(
      canvas,
      worker,
      scene,
      (id) => {
        // Both the renderer (mesh highlight) and React (HUD label) must update.
        renderer.setHoveredEntity(id);
        setHoveredEntityId(id);
      },
      // The device opens with a run already open now: activating a different place
      // abandons the old run and starts the new one (systems/interact.ts). This
      // used to refuse, back when the sim refused too, and the result was that an
      // open map made the Atlas unreachable until you finished or died in it.
      (open) => {
        setPanelOpen(open);
        // Opening the device also opens the inventory so the player can drag a waystone.
        if (open) setInventoryOpen(true);
      },
      // Walking up to the furniture opens the inventory with it, so walking off has
      // to take it away again: a panel the player never asked for cannot outlive the
      // thing that raised it. Closing with the X is a different path and still leaves
      // the inventory up, which is the case where it IS the player's own panel.
      (open) => { setStashOpen(open); setInventoryOpen(open); if (open) { setVendorOpen(false); setCharacterOpen(false); } },
      (open, which) => { if (open) setShop(which); setVendorOpen(open); setInventoryOpen(open); if (open) { setStashOpen(false); setCharacterOpen(false); } },
      // The skill keys ARE the bar's order: the first one fires the first socket,
      // whatever the player last dragged into it.
      (key) => skillBarRef.current[socketForKey(key, keybindsRef.current)] ?? null,
      // Returns the raw socket value: MOVE_SOCKET, a skill id, or null (cleared).
      // The bindings layer decides what each means.
      (button) => skillBarRef.current[MOUSE_SLOT_BASE + button] ?? null,
      () => keybindsRef.current,
      () => controlModeRef.current,
      (id) => {
        renderer.setHoveredMonster(id);
        setTargetId(id);
      },
    );

    // Loot plates are DOM, so their click has to reach the same approach-then-act
    // path the canvas picker uses for portals and devices.
    setPick(() => approach);

    // Attached after the bindings, but its listeners sit on the window's capture
    // phase, so while the mode is on it hears every canvas press first.
    const hideoutEditor = attachHideoutEdit({
      canvas, scene, renderer,
      post: (intent) => { dlog("intent", intent.kind, intent); worker.postMessage({ type: "intent", intent } satisfies ToWorker); },
      serviceYawShift: PROP_YAW_SHIFT,
      onChange: setHideoutEdit,
      onExit: () => hideoutEditRef.current?.setActive(false),
    });
    hideoutEditRef.current = hideoutEditor;
    if (import.meta.env?.DEV) (window as unknown as { __hideoutEdit?: unknown }).__hideoutEdit = hideoutEditor;

    // `?play&map` / `?play&map=<node name>`: the driven-browser leg of the ?play
    // harness (App.tsx). Bare `map` opens the device panel on arrival; a name
    // sockets the permanent waystone into that node, activates it, and walks
    // into the first portal — a map session with no clicks a script cannot aim.
    // DEV only, like ?play itself.
    let harness: "panel" | "activate" | "portal" | "done" = "done";
    if (import.meta.env?.DEV && typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.has("map")) harness = params.get("map") ? "activate" : "panel";
    }
    /** The area we are already standing in, so a restore is not a crossing. */
    let stoodIn: string | null = null;
    let harnessTicks = 0;
    /**
     * Snapshots to let pass before the harness touches anything.
     *
     * The worker answers `init` by starting the clock AND kicking off an async
     * `hydrate()` that restores the saved session. Snapshots flow in between: an
     * activateMap accepted in that window is applied to a session the restore
     * then overwrites, so the map opens and is silently forgotten. Every symptom
     * of that is invisible from here — the intent is valid, the sim accepts it,
     * and the hideout just sits there.
     */
    const HARNESS_SETTLE_TICKS = 45;
    /**
     * When to stop waiting and show whatever we are standing in.
     *
     * The loading plate is held up for the whole hideout leg (see `settled`),
     * which is the only way `?play&map=<node>` opens ON the beach instead of
     * showing a hideout, a walk and a portal first. The cost of that is a black
     * screen if the harness ever gets stuck — a node the sim quietly refuses, a
     * portal that never spawns — so it gives up after twenty seconds and lets
     * the hideout through rather than hanging on a plate forever.
     */
    const HARNESS_GIVE_UP_TICKS = 30 * 20;
    const harnessStep = (snap: Snapshot): void => {
      if (harnessTicks++ < HARNESS_SETTLE_TICKS) return;
      if (harnessTicks > HARNESS_GIVE_UP_TICKS) {
        console.warn("?map: gave up waiting; showing the area we are in");
        harness = "done";
        return;
      }
      if (harness === "panel") {
        if (snap.entities.some((e) => e.kind === "mapDevice")) {
          setPanelOpen(true);
          setInventoryOpen(true);
          harness = "done";
        }
      } else if (harness === "activate") {
        // A run already open (the stone is spent) still has portals standing.
        if (snap.mapOpen) {
          harness = "portal";
          return;
        }
        const wanted = `node.${new URLSearchParams(window.location.search).get("map")}`;
        // Which PLACE the URL asks for, and a stone good enough to open it.
        //
        // Both halves need care because the Atlas is seeded PER CHARACTER. The
        // node named on the URL is often unreachable (the sim refuses, silently
        // from here), and a reachable node of the same base may sit further out
        // than a Tier 1 stone can open — the two rules together are why this
        // harness used to strand itself in the hideout after a couple of runs.
        const graph = atlasGraph(snap.atlasSeed);
        const exact = graph.find((n) => n.id === wanted);
        if (!exact) {
          console.warn(`?map: no node "${wanted}"; have`, graph.map((n) => n.id));
          harness = "done";
          return;
        }
        const base = mapBaseIdForNode(exact.id);
        const stones = snap.inventory.items
          .filter((i) => i.baseId === "map.waystone" && i.waystone)
          .sort((a, b) => a.waystone!.tier - b.waystone!.tier);
        if (stones.length === 0) return;
        const candidates = [exact, ...graph.filter((n) => n.id !== exact.id)]
          .filter((n) =>
            mapBaseIdForNode(n.id) === base &&
            isNodeReachable(graph, snap.completedNodes, n.id))
          .sort((a, b) => atlasNodeTier(graph, a.id) - atlasNodeTier(graph, b.id));
        // `&tier=<n>`: a stone of at least that tier, for a place harder than its node asks.
        const floor = Number(new URLSearchParams(window.location.search).get("tier")) || 0;
        const opens = (st: (typeof stones)[number], n: (typeof graph)[number]): boolean =>
          st.waystone!.tier >= Math.max(floor, atlasNodeTier(graph, n.id));
        const node = candidates.find((n) => stones.some((st) => opens(st, n)));
        if (!node) {
          console.warn(`?map: no reachable "${base}" node this character can open`);
          harness = "done";
          return;
        }
        const stone = stones.find((st) => opens(st, node))!;
        console.info("?map: opening", node.id, "tier", atlasNodeTier(graph, node.id), "with stone tier", stone.waystone!.tier);
        // `worker`, not `workerRef.current`: this runs from THIS worker's own
        // message handler, and under StrictMode the ref has already been
        // repointed (or nulled by the first mount's cleanup) by the time a
        // snapshot arrives. `?.` then swallowed the whole intent, which is why
        // the harness sat in the hideout with a perfectly good Waystone in the
        // bag and nothing in the console.
        worker.postMessage({
          type: "intent",
          intent: { kind: "activateMap", atlasNodeId: node.id, x: stone.x, y: stone.y },
        } satisfies ToWorker);
        harness = "portal";
      } else if (harness === "portal") {
        // Re-issued once a second, not fired-and-done: the first snapshots come
        // in behind the loading fade, where an intent can land before the sim
        // is taking them. The area handler below ends it when the map arrives.
        const portal = snap.entities.find((e) => e.kind === "portal");
        if (portal && harnessTicks % 30 === 0) approach(portal.id, portal.x, portal.y);
      }
    };

    /** DEV: where a `__dev.dump()` answer goes; null outside a dev build. */
    let devDumpSink: ((dump: unknown) => void) | null = null;

    worker.onmessage = (e: MessageEvent<FromWorker>) => {
      const msg = e.data;
      if (msg.type === "snapshot") {
        prevSnap = curSnap;
        curSnap = msg.snapshot;
        renderer.observe(msg.snapshot);
        // DEV: the only handle on sim state from the devtools console. The
        // renderer can be read through `__scene`; without this the sim cannot,
        // and "why did the harness not enter the map" has no answer.
        if (import.meta.env?.DEV && typeof window !== "undefined") {
          (window as unknown as { __snap?: unknown }).__snap = msg.snapshot;
        }
        prevTickTime = performance.now();
        soundscape.observe(msg.snapshot);
        for (const ev of watch.observe(msg.snapshot)) telemetry.track(ev);
        varkis.observe(msg.snapshot);
        maren.observe(msg.snapshot);
        hideoutEditor.onSnapshot(msg.snapshot);
        if (msg.snapshot.area === "hideout") updateAtlasModel(scene, msg.snapshot.atlasSeed, msg.snapshot.completedNodes);
        debugLog(msg.snapshot);
        // An idle frame moves only `tick`, which nothing in React reads, so it renders nothing.
        const ticked = shownSnap && { ...shownSnap, tick: msg.snapshot.tick };
        const shown = share(ticked, msg.snapshot);
        if (shown !== ticked) { shownSnap = shown; setSnapshot(shown); }
        // The RISING edge, not the state: the device opens with a run already
        // running now, and a flat `if (mapOpen)` closed that panel again on the
        // very next snapshot.
        if (msg.snapshot.mapOpen && !(prevSnap?.mapOpen ?? false)) {
          setPanelOpen(false);
          setInventoryOpen(false);
        }
        // Let bindings fire the interact intent once the pending target is inRange.
        onSnapshot(msg.snapshot);
        if (harness !== "done") harnessStep(msg.snapshot);
      } else if (msg.type === "devDump") {
        devDumpSink?.(msg.dump);
      } else if (msg.type === "loadFailed") {
        dlog("worker", "loadFailed");
        onLoadFailed?.();
      } else if (msg.type === "ready") {
        dlog("worker", "ready");
      } else if (msg.type === "area") {
        dlog("worker", "area", { area: msg.area, mapBaseId: msg.mapBaseId });
        clock.worker(performance.now());
        // The ?map harness's destination: once a map area arrives, its job is done.
        if (msg.area === "map") harness = "done";
        // Dungeon walls belong to the "map". The hideout is an open lab: pass an
        // empty grid so buildLevel clears any stale walls and draws none.
        const grid = msg.area === "map" ? msg.layout.grid : null;
        // The base says what the place is made of: which stone the walls take,
        // and what colour its light is. The hideout has no base, so it gets the
        // neutral rig back rather than keeping the last map's mood.
        const base = msg.mapBaseId ? mapBase(msg.mapBaseId) : null;
        // Cover the swap before it starts. Disarming first matters: a frame
        // already in flight for the OLD area must not be allowed to report the
        // new one ready.
        settled = null;
        areaAt = performance.now();
        // The one sound the player makes and never hears an entity for: the
        // crossing itself. Every id in the new area is new, so the diff has to
        // start over or the whole old population would be reported dead.
        //
        // Only when there was somewhere to cross FROM. The first area message of
        // a session is a restore, not a journey — the player was already standing
        // there — and in dev that message arrives on every HMR save, which is
        // where this was finally heard: a whoosh, and the portal sweep behind it,
        // in a quiet map nobody had walked into.
        if (stoodIn !== null) {
          playSfx("portal-enter");
          beginLoad("area");
        }
        setLoadPart("worker", 1);
        plateUp = true;
        telemetry.setLoading(true);
        stoodIn = msg.area;
        // The base also says what the floor is, which is what his boots land on.
        soundscape.reset(base?.biomeId ?? null);
        watch.area(msg.area, base?.biomeId ?? null, grid);
        setAmbient(base?.biomeId ?? null, grid?.shore ?? null);
        setMusic(base?.biomeId ?? null);
        // Nothing the player had open belongs to the place they just left. The
        // inventory in particular: opening a map from the device leaves it up, and
        // stepping through the portal used to land you in the map reading a bag.
        setPanelOpen(false);
        setInventoryOpen(false);
        setStashOpen(false);
        setVendorOpen(false);
        setCharacterOpen(false);
        // A place that arrives mid-dissolve takes the plate back at full
        // opacity, and the unmount that dissolve had queued must not fire on it.
        clearTimeout(fadeTimer);
        const biome = base ? BIOMES[base.biomeId] : null;
        flushSync(() => {
          setLoading(true);
          // Not under the ?play&map harness's hideout leg: its walk to the portal is the sim's.
          setPlateHold(harness === "done");
          setLeaving(false);
          setTip(pickTip(Math.random, msg.area === "hideout" && !hasEnteredMap(settingsRef.current, characterId)));
          setArea({
            name: biome?.name ?? "Hideout",
            art: `${LOADING_ART}/${base?.biomeId ?? "hideout"}.jpg`,
          });
        });
        buildLevel(
          scene, grid, base?.tilesetId,
          msg.area === "map" ? msg.layout.objectiveAnchors.filter((a) => a.id.startsWith("reward.")) : [],
          // brazierSpotsFor is the list the sim collides against (areaCollision).
          msg.area === "map" ? brazierSpotsFor(msg.layout) : [],
        );
        // The strand's sea, or the fen pools a swamp marks in `grid.water`.
        buildSea(scene, grid, base && BIOMES[base.biomeId].sea === true ? true : grid?.water && !grid.shore ? "fen" : false);
        setMapFill(scene, msg.area === "map");
        // Furniture, and only in the hideout: a map is a place you pass through.
        if (msg.area === "hideout") { buildHideoutDecor(scene, hideoutEditor.moved()); void preloadSfx([...VARKIS_SFX, ...MAREN_SFX]); }
        else clearHideoutDecor(scene);
        applyTilesetFloor(scene, base?.tilesetId ?? null);
        setGroundPatch(scene, base?.tilesetId ?? null, tilesetDir);
        applyBiomeTint(
          scene,
          base ? BIOMES[base.biomeId].tint : null,
          base ? BIOMES[base.biomeId].light ?? 1 : 1,
          base ? BIOMES[base.biomeId].sea === true : false,
        );
        setAreaLayout(msg.area === "map" ? msg.layout : null);
        // DEV: the layout the client drew, so a map's seed and grid can be read from the console.
        if (import.meta.env?.DEV) (window as unknown as { __layout?: unknown }).__layout = msg.layout;
        // The first hit's one-off shader compiles happen here, under the plate,
        // per area: buildLevel just replaced the level materials, so the flash
        // light's fourth-light recompile has to be paid again for the new set.
        warmSkillFx(scene);
        warmKit(scene);
        warmBossFx(scene);
        warmProjectiles(scene);
        areaIn = true;
        if (modelsIn) warmLooks();
        // Arms the paint only once this area's materials and textures are in.
        // Babylon defers this through a timeout even when nothing is pending, so
        // the plate always gets at least one render to appear in.
        scene.executeWhenReady(() => { if (plateUp) settled = settleGate(performance.now()); });
      }
    };

    getAimRef.current = getAim;
    const wading: WakeBody[] = [];
    let lastFrameMs = 0;
    let readyPolls = 0;
    const renderFrame = () => {
      if (!curSnap) return;
      // ponytail: float alpha for lerp — never fed into sim
      const alpha = Math.min(1, (performance.now() - prevTickTime) / MS_PER_TICK);
      // The aim target updates every frame so the arm and the body track the
      // cursor live, and before `apply` so the body turns to THIS frame's cursor.
      // A bot has no cursor: its arm points where its skill is aimed, else where it runs.
      const h = curSnap.player.facing ?? curSnap.player.heading;
      const aim = bot && h ? { x: curSnap.player.x + h.x * 6, y: curSnap.player.y + h.y * 6 } : getAim();
      if (aim) renderer.setAim(aim.x, aim.y);
      renderer.apply(prevSnap, curSnap, alpha);
      const frameMs = performance.now();
      stirSea(scene, renderer.wadingBodies(wading), lastFrameMs ? (frameMs - lastFrameMs) / 1000 : 0);
      lastFrameMs = frameMs;
      // Camera follows the player (interpolated) so they stay centred like an ARPG.
      // The 4th arg (cloneAlphaBetaRadius=true) keeps the orbit fixed and moves the
      // camera WITH the target; the default recomputes the angles and drifts.
      const p = curSnap.player;
      const pp = prevSnap?.player ?? p;
      const shake = renderer.cameraShake();
      camera.setTarget(
        new Vector3(pp.x + (p.x - pp.x) * alpha + shake.x, 0, pp.y + (p.y - pp.y) * alpha + shake.z),
        false,
        false,
        true,
      );
      scene.render();
      if (labState && !labState.ready && !plateUp && curSnap.entities.some((e) => e.kind === "monster")) labState.ready = true;
      // The plate's bar while materials compile: the share of meshes Babylon calls
      // ready, by the same test `scene.isReady` applies. Every 8th frame, plate up only.
      if (plateUp && ++readyPolls % 8 === 0) {
        let all = 0;
        let ready = 0;
        // `?? []`: a test's stub scene has no mesh list.
        for (const m of scene.meshes ?? []) {
          if (!m.subMeshes?.length) continue;
          all++;
          if (m.isReady(true)) ready++;
        }
        if (all > 0) setLoadPart("ready", ready / all);
        if (releaseWarm && warmDone(ready, all)) {
          releaseWarm();
          releaseWarm = null;
        }
      }
      if (plateUp && settled === null && areaAt !== null && frameMs - areaAt >= READY_CAP_MS) {
        reportError("webgl", "scene not ready at the plate cap", readinessBlockers(scene));
        settled = settleGate(frameMs);
      }
      // The one place the loading plate is allowed to come down: frames for
      // this area are on the glass at a playable pace. Guarded by a local rather
      // than by state, so this costs one call per frame and sets React state once.
      // Held up for the whole `?play&map=<node>` leg: the harness's hideout,
      // its walk and its portal are staging, not a place, and showing them was
      // the difference between "the URL opens the map" and "the URL watches
      // someone else open it". The plate comes down on the MAP's first frame.
      // `harness` is already "done" in normal play, so this costs nothing there,
      // and it gives up on its own after twenty seconds (HARNESS_GIVE_UP_TICKS)
      // rather than hanging on a black plate.
      // A program not yet finalized would finalize after the lift, mid-play; the plate waits for it, never past both caps.
      const linksDone = links.pending() === 0 || (areaAt !== null && frameMs - areaAt >= READY_CAP_MS + SETTLE_CAP_MS);
      if (settled?.(performance.now()) && harness === "done" && linksDone) {
        settled = null;
        plateUp = false;
        setPlateHold(false);
        setLoadPart("ready", 1);
        telemetry.setLoading(false);
        releaseWarm?.();
        releaseWarm = null;
        // Dissolve rather than cut. The world under it is finished either way —
        // this fade costs the player nothing, because the frame behind it is
        // already the one they were waiting for.
        setLeaving(true);
        clock.settled(performance.now());
        if (!gameMsSent) {
          gameMsSent = true;
          telemetry.track({ k: "load", gameMs: Math.round(performance.now() - mountedAt) });
          // Only now, never under the plate: on a slow link the library's 7 MB of
          // sound and the world's textures share the line with the models the first
          // frame waits on, and on a fast one their decoding shares the main thread
          // with the shader compiles. CORE_SFX already holds every cue the first
          // minutes can play. The world art is what the world asks for later (the
          // fire sheet on the first cast, an icon on the first drop; render/world-art.ts),
          // never awaited: a texture that 404s or stalls must not hold anything up.
          void preloadSfx([...ALL_SFX, ...playerVoiceSfx(speaker)]);
          void preloadWorldArt();
        }
        fadeTimer = setTimeout(() => setLoading(false), FADE_MS);
      }
    };

    // Wait for the humanoid and the hideout props before the first frame, so
    // nothing is ever built as a greybox and then swapped for its real asset
    // mid-run. A failed load resolves too and leaves the primitive fallback in
    // place.
    let unmounted = false;
    // The vendor is male and the cartographer female, so both bodies always load.
    const bodies = [...new Set<Body>(["male", "female", characterClass(playedClassId).body])];
    void Promise.all([loadPlayerRig(scene, bodies), loadProps(scene), loadRocks(scene), loadMonsters(scene)]).then(() => {
      clock.models(performance.now());
      setLoadPart("models", 1);
      if (!unmounted) engine.runRenderLoop(renderFrame);
      // The worker's hideout area message usually beats props.glb here, and its
      // dressing pass aborted on the missing container with no retry — a bare
      // hideout while every entity mesh had its art. Dress it again now.
      if (!unmounted && stoodIn === "hideout") buildHideoutDecor(scene, hideoutEditor.moved());
      // Same race: warmed before monsters.glb, every creature was a greybox, compiled
      // twice over, and a first flinch still linked its squashed shader mid-fight.
      modelsIn = true;
      if (!unmounted && areaIn) warmLooks();
      // AFTER the models, never before: these are panels nobody has asked for yet,
      // and the first frame is what the player is actually waiting on. Warming them
      // here is why the first Escape no longer draws a frameless panel — see
      // ui-art.ts for why the request, not the art, was the slow part.
      preloadUiArt();
      // Two megabytes of wasm, and nothing waits on it: the first body to die
      // before it lands simply vanishes the way it always did.
      void enablePhysics(scene);
      // AFTER the wardrobe's glTF import, never during scene construction: a
      // metal has no diffuse term, so plate with no environment renders black,
      // but starting this cube before the import leaves every PBR material in
      // the scene flat instead. Last in the callback, so that nothing the
      // player is waiting on sits behind a decoration.
      if (!unmounted) {
        buildSkyEnvironment(scene, {
          sky: SKY_COLOR,
          ground: GROUND_COLOR,
          intensity: ENVIRONMENT_INTENSITY,
        });
      }
    });

    const onResize = () => engine.resize();
    window.addEventListener("resize", onResize);

    // i = inventory, c = character sheet. Both render-only; the sim never hears
    // about either, and both can be open at once the way PoE2 has them.
    // Escape clears the screen: every overlay at once, not just the topmost. A player
    // who wants the world back should not have to count the panels they opened.
    const onInvKey = (ev: KeyboardEvent) => {
      // Typing is not play: a field's own Escape still closes its dialog.
      if (isTextEntry(ev.target)) return;
      // Before the death gate: a perf readout is diagnostics, not play.
      if (ev.key === "F3") {
        ev.preventDefault();
        setStatsOpen((v) => !v);
        return;
      }
      // F4 opens the asset menu. DEV only, like the ?play harness: it is a way
      // to look at the art, not a cheat, and it has no sim side at all.
      if (ev.key === "F4" && import.meta.env?.DEV) {
        ev.preventDefault();
        setSpawnerOpen((v) => !v);
        return;
      }
      if (deadRef.current) return;
      const k = latinKey(ev).toLowerCase();
      const kb = keybindsRef.current;
      // The overlay map must not walk the browser's focus ring (default Tab).
      if (k === kb.overlayMap && k !== "") {
        ev.preventDefault();
        setOverlayMapOpen((v) => !v);
        return;
      }
      if (k === kb.inventory && k !== "") { setInventoryOpen((v) => !v); setStashOpen(false); }
      // The sheet is cut from the stash's pane and docks where the stash docks, so
      // the three take turns in that slot. Unconditional: the only way the stash is
      // up when `c` is pressed is if the sheet was already down.
      if (k === kb.character && k !== "") { setCharacterOpen((v) => !v); setStashOpen(false); setVendorOpen(false); }
      // The tree covers the screen, so it takes the screen: nothing else stays
      // up behind it. Default is P, PoE1's own key.
      if (k === kb.passives && k !== "") {
        setPassivesOpen((v) => !v);
        setInventoryOpen(false); setStashOpen(false); setVendorOpen(false); setCharacterOpen(false);
      }
      if (k === "escape") {
        // Escape clears the screen first and only raises the game menu once the
        // screen is already clear. The other way round, one stray Escape while
        // the inventory is up would offer to leave the game.
        if (overlayOpenRef.current) {
          setPanelOpen(false);
          setInventoryOpen(false);
          setStashOpen(false);
          setVendorOpen(false);
          setCharacterOpen(false);
          setOptionsOpen(false);
          setPassivesOpen(false);
        } else {
          setGameMenuOpen((open) => !open);
        }
      }
    };
    window.addEventListener("keydown", onInvKey);

    if (import.meta.env?.DEV) {
      const dev = createDevApi({
        post: (m) => worker.postMessage(m),
        stopLoop: () => engine.stopRenderLoop(),
        startLoop: () => engine.runRenderLoop(renderFrame),
        // Read back in the task that drew it: without preserveDrawingBuffer a later read is black.
        grab: () => {
          scene.render(true, true);
          const out = document.createElement("canvas");
          out.width = canvas.width;
          out.height = canvas.height;
          out.getContext("2d")!.drawImage(canvas, 0, 0);
          return new Promise<Blob>((ok, fail) => out.toBlob((b) => (b ? ok(b) : fail(new Error("toBlob"))), "image/png"));
        },
        snapshot: () => curSnap,
        frames: (n, width, quality, onFirst) => recordFrames({
          win: window,
          canvas,
          onFrameEnd: (cb) => {
            const o = engine.onEndFrameObservable.add(cb);
            return () => { engine.onEndFrameObservable.remove(o); };
          },
        }, n, width, quality, onFirst),
      });
      devDumpSink = dev.onDump;
      (window as unknown as { __dev?: unknown }).__dev = dev.api;
    }

    return () => {
      unmounted = true;
      clearTimeout(fadeTimer);
      detach();
      detachZoom(); // the canvas outlives the engine, so its listener must go
      window.removeEventListener("keydown", onInvKey);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.clearTimeout(glGuardTimer);
      dropBeatHook();
      telemetry.setContext(null);
      telemetry.setLoading(false);
      resetPlayerRig(); // containers belong to the scene we are about to dispose
      resetProps();
      resetFireLights();
      resetMonsters();
      resetPet();
      rendererRef.current = null;
      hideoutEditor.detach();
      hideoutEditRef.current = null;
      resetPhysics();
      resetRocks();
      stopAmbient();
      stopMusic();
      sceneRef.current = null;
      engineRef.current = null;
      engine.dispose();
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  /**
   * Graphics apply to the scene the mount effect built. Declared AFTER it on
   * purpose: effects run in declaration order, so the refs are already set on
   * the first pass, which is also what applies the SAVED settings at boot.
   */
  useEffect(() => {
    const scene = sceneRef.current;
    if (scene === null) return;
    applyGraphics(scene, engineRef.current, settings.graphics);
  }, [settings.graphics]);

  /** The companion cat follows the same rule: the first pass applies the saved toggle. */
  useEffect(() => {
    rendererRef.current?.setPet(settings.ui.pet);
  }, [settings.ui.pet]);

  /** First map, then the next one after each clear: an objective line and a breathing device. */
  const objective = useObjective(settings, onSettingsChange, characterId, snapshot);
  const beckon = objective?.beckon ?? false;
  useEffect(() => {
    rendererRef.current?.setMapDeviceBeckon(beckon);
  }, [beckon]);

  /**
   * Auto graphics: from the plate lifting until the next area, one fps reading a
   * second; a slow window steps the preset down once (`FpsGuard`). Never up.
   */
  useEffect(() => {
    if (loading) return;
    const guard = new FpsGuard();
    const timer = window.setInterval(() => {
      const engine = engineRef.current;
      const s = settingsRef.current;
      if (!engine || document.hidden) return;
      telemetry.fps(engine.getFps());
      if (!s.graphics.auto) return;
      if (!guard.sample(engine.getFps())) return;
      const next = stepDown(s.graphics);
      if (!next) return;
      onSettingsChangeRef.current?.({ ...s, graphics: next });
      const name = presetOf(next) ?? "";
      telemetry.track({ k: "gfx", preset: presetOf(next) ?? "custom", auto: true, stepped: true });
      setGraphicsNote(`Graphics lowered to ${name.charAt(0).toUpperCase()}${name.slice(1)} to hold the frame rate.`);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (graphicsNote === null) return;
    const t = window.setTimeout(() => setGraphicsNote(null), 5000);
    return () => window.clearTimeout(t);
  }, [graphicsNote]);

  /**
   * A panel coming up gets one rustle of leather and parchment.
   *
   * Watched as a count rather than hooked at each call site: these open from the
   * keyboard, from walking up to the furniture, and from each other's buttons, and
   * the one thing they all have in common is that there is now one more of them.
   */
  const panelsOpen =
    [panelOpen, inventoryOpen, stashOpen, vendorOpen, characterOpen, passivesOpen].filter(Boolean).length;
  const panelsWere = useRef(0);
  useEffect(() => {
    if (panelsOpen > panelsWere.current) playSfx("ui-panel-open");
    panelsWere.current = panelsOpen;
  }, [panelsOpen]);

  return (
    // Clipped: HUD art bleeding past the edge (the mana orb's statue) otherwise
    // leaves the page a few pixels a find-in-page or focus scroll can slide.
    // translate="no": Safari and Edge translation swap text nodes React still holds,
    // and the next insert beside one throws NotFoundError (three crashes, 0.6-0.7).
    <div translate="no" style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden" }}>
      <canvas
        ref={canvasRef}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
      {/* First in the tree and highest in z: the canvas underneath it is still
          being built, and the HUD below is reading a snapshot from the area the
          player just left. */}
      {loading && (
        <LoadingScreen
          areaName={area.name}
          tip={tip}
          leaving={leaving}
          {...(area.art ? { wallpaper: area.art } : {})}
        />
      )}
      {graphicsNote && (
        <div
          data-testid="graphics-note"
          style={{
            position: "absolute", top: "9%", left: 0, right: 0, textAlign: "center",
            pointerEvents: "none", fontFamily: SERIF, fontSize: 14, color: "#c8b48a",
            textShadow: "0 1px 3px #000",
          }}
        >
          {graphicsNote}
        </div>
      )}
      {/* Stays mounted with the plates off: the drop CUE is played from inside
          LootLabels, and a HUD toggle that also silenced every drop would be a
          bug wearing a setting's clothes. */}
      {/* The canvas sits outside every boundary: one failed HUD part costs that part.
          Layers over the world fail silently (reported); panels leave a note. */}
      <ErrorBoundary name="loot-labels">
        <LootLabels
          snapshot={snapshot}
          project={project}
          afterFrame={afterFrame}
          onPick={pick ?? undefined}
          plates={settings.ui.lootLabels}
        />
      </ErrorBoundary>
      <ErrorBoundary name="npc-labels">
        <NpcLabels snapshot={snapshot} project={project} afterFrame={afterFrame} />
      </ErrorBoundary>
      {settings.ui.monsterHealthBars && (
        <ErrorBoundary name="monster-bars">
          <MonsterHealthBars
            snapshot={snapshot}
            project={project}
            afterFrame={afterFrame}
            worldPos={entityWorldPos}
          />
        </ErrorBoundary>
      )}
      <ErrorBoundary name="buff-bar">
        <BuffBar snapshot={snapshot} />
      </ErrorBoundary>
      <PanelBoundary name="hud">
      <Hud
        snapshot={snapshot}
        hoveredEntityId={hoveredEntityId}
        project={project}
        afterFrame={afterFrame}
        targetId={targetId}
        skillBar={snapshot?.skillBar ?? []}
        orbNumbers={settings.ui.orbNumbers}
        coveredSides={{ left: stashOpen || vendorOpen || characterOpen || panelOpen, right: inventoryOpen }}
        onSkillBarChange={(bar) => sendIntent({ kind: "setSkillBar", bar })}
        onOpenPassives={() => setPassivesOpen(true)}
        onToggleInventory={() => { setInventoryOpen((v) => !v); setStashOpen(false); }}
        inventoryKey={keybinds.inventory}
        onPortal={() => {
          if (!snapshot) return;
          sendIntent(portalIntent(getAimRef.current?.() ?? { x: snapshot.player.x, y: snapshot.player.y }));
        }}
        keybinds={keybinds}
        controlMode={controlMode}
        refusedSeq={refusedSeq}
        objective={objective}
        hideoutEdit={{
          ...hideoutEdit,
          onToggle: (on) => {
            hideoutEditRef.current?.setActive(on);
            // The room is what is being edited: nothing may stand over it.
            if (on) { setPanelOpen(false); setInventoryOpen(false); setStashOpen(false); setVendorOpen(false); setCharacterOpen(false); }
          },
          onReset: () => sendIntent({ kind: "resetHideoutLayout" }),
        }}
      />
      </PanelBoundary>
      {settings.ui.minimap && (
        <ErrorBoundary name="minimap">
          <Minimap
            layout={areaLayout}
            player={snapshot?.player ?? null}
            overlay={overlayMapOpen}
            overlayOpacity={settings.ui.overlayMapOpacity}
          />
        </ErrorBoundary>
      )}
      {statsOpen && <ErrorBoundary name="debug-stats"><DebugStats engineRef={engineRef} sceneRef={sceneRef} /></ErrorBoundary>}
      {spawnerOpen && (
        <ErrorBoundary name="asset-spawner">
        <AssetSpawner
          standing={spawned}
          onSpawn={(id) => {
            const scene = sceneRef.current;
            const at = cameraRef.current?.target;
            if (scene && at && spawnAsset(scene, id, at)) setSpawned((n) => n + 1);
          }}
          onClear={() => {
            if (sceneRef.current) clearGallery(sceneRef.current);
            setSpawned(0);
          }}
          onSim={sendSpawn}
          onClose={() => setSpawnerOpen(false)}
        />
        </ErrorBoundary>
      )}
      <Presence open={panelOpen && !!snapshot}>{snapshot && (
        <PanelBoundary name="atlas" onClose={closeAtlas}>
        <PreparationPanel
          atlasSeed={snapshot.atlasSeed}
          completedNodes={snapshot.completedNodes}
          socketedStone={socketedStone}
          mapOpen={snapshot.mapOpen}
          onEject={ejectStone}
          onNodeSelect={selectNode}
          onClose={closeAtlas}
          onActivate={activateMap}
        />
        </PanelBoundary>
      )}</Presence>
      <Presence open={inventoryOpen && !!snapshot}>{snapshot && (
        <PanelBoundary name="inventory" onClose={closeInventory}>
        <InventoryPanel
          inventory={snapshot.inventory}
          {...(stashOpen ? { stash: snapshot.stash } : {})}
          onCloseStash={closeStash}
          shards={snapshot.shards}
          vendorOpen={vendorOpen}
          {...(shop ? { shop } : {})}
          vendor={shop === "maps" ? snapshot.mapShop : snapshot.vendor}
          buyback={snapshot.buyback}
          gold={snapshot.player.gold}
          onCloseVendor={closeVendor}
          equipment={snapshot.equipment}
          compareKey={settings.ui.compareKey}
          flaskKeys={{ life: keybinds.flaskLife, mana: keybinds.flaskMana }}
          flasks={snapshot.player.flasks}
          level={snapshot.player.level}
          pet={settings.ui.pet}
          onPetToggle={togglePet}
          // socketWanted: panel is open and the socket is empty, so ctrl+click / drag sockets a stone.
          socketWanted={panelOpen && socketedStone === null}
          socketedCell={socketedCell}
          onSocketWaystone={socketWaystone}
          onIntent={sendIntent}
          onRefused={onTransferRefused}
          onClose={closeInventory}
        />
        </PanelBoundary>
      )}</Presence>
      {/* After the inventory so it paints above that panel's backdrop when both are open. */}
      <Presence open={characterOpen && !!snapshot}>{snapshot && (
        <PanelBoundary name="character" onClose={() => setCharacterOpen(false)}>
          <CharacterPanel player={snapshot.player} onClose={() => setCharacterOpen(false)} />
        </PanelBoundary>
      )}</Presence>
      <Presence open={passivesOpen && !!snapshot}>{snapshot && (
        <PanelBoundary name="passives" onClose={closePassives}>
        <PassiveTreePanel
          open={passivesOpen}
          classId={snapshot.player.classId ?? DEFAULT_CLASS_ID}
          allocated={allocatedPassives}
          points={snapshot.player.passivePoints ?? 0}
          onIntent={sendIntent}
          onClose={closePassives}
        />
        </PanelBoundary>
      )}</Presence>
      <Presence open={gameMenuOpen}>
        <PanelBoundary name="game-menu" onClose={() => setGameMenuOpen(false)}>
        <GameMenu
          onResume={() => setGameMenuOpen(false)}
          // Closing the menu first is this file's existing rule: overlays do not
          // stack, they take turns.
          onOptions={() => { setGameMenuOpen(false); setOptionsOpen(true); }}
          onReport={(kind) => { setGameMenuOpen(false); setFeedback(kind); }}
          onExit={onExit}
        />
        </PanelBoundary>
      </Presence>
      <Presence open={feedback !== null}>
        {feedback && (
          <PanelBoundary name="feedback" onClose={() => setFeedback(null)}>
            <FeedbackDialog kind={feedback} onClose={() => setFeedback(null)} />
          </PanelBoundary>
        )}
      </Presence>
      <Presence open={optionsOpen}>
        <PanelBoundary name="options" onClose={() => setOptionsOpen(false)}>
        <OptionsPanel
          settings={settings}
          onChange={onSettingsChange ?? (() => {})}
          onClose={() => setOptionsOpen(false)}
          dock={{ bottom: BAR_H, clear: ORB_RISE }}
          characterId={characterId === "" ? undefined : characterId}
        />
        </PanelBoundary>
      </Presence>
      {fresh && characterId !== "" && !Object.hasOwn(settings.ui.controls, characterId) && (
        <PanelBoundary name="controls">
        <ControlsDialog
          keybinds={settings.ui.keybinds}
          onPick={(mode) => onSettingsChange?.({
            ...settings,
            ui: { ...settings.ui, controls: { ...settings.ui.controls, [characterId]: mode } },
          })}
        />
        </PanelBoundary>
      )}
      {/* Last in the tree, so it paints over every other overlay: nothing behind
          it is a decision the player can still act on. */}
      {snapshot && !snapshot.player.alive && (
        <PanelBoundary name="death">
        <DeathScreen
          portalsLeft={snapshot.portalsLeft}
          inMap={snapshot.area === "map" && snapshot.mapOpen}
          recap={snapshot.deathRecap && <DeathRecap recap={snapshot.deathRecap} stats={snapshot.player.stats}
            inMap={snapshot.area === "map" && snapshot.mapOpen} portalsLeft={snapshot.portalsLeft} />}
          onRevive={(where) => {
            sendIntent({ kind: "revive", where });
            telemetry.track({ k: "respawn", where });
            // Every overlay goes with the body: coming back is a fresh screen.
            setPanelOpen(false);
            setInventoryOpen(false);
            setStashOpen(false);
            setVendorOpen(false);
            setCharacterOpen(false);
            setGameMenuOpen(false);
            setOptionsOpen(false);
          }}
        />
        </PanelBoundary>
      )}
    </div>
  );
}

/**
 * The death screen.
 *
 * PoE2's choice, PoE1's price. You pick where to come back — the checkpoint you
 * came in at, or the hideout — and either answer spends one of the map's six
 * portals, because the map's retry budget is the only thing dying has ever cost
 * in this game. Nothing is spent until a button is pressed, so the screen can sit
 * there as long as he likes.
 *
 * The last portal cannot buy a checkpoint: spending it closes the map, and there
 * is no walking back into a closed map to stand at its door. That is a sim rule
 * (systems/revive.ts) and this only greys the button to say so in advance.
 *
 * No timer, no auto-revive: docs/09 rule 8. The screen after a death is where the
 * player decides whether the run is worth another portal, and taking the decision
 * off him is what turns a loss into an interruption.
 */
function DeathScreen({
  portalsLeft,
  inMap,
  recap,
  onRevive,
}: {
  portalsLeft: number;
  inMap: boolean;
  recap?: React.ReactNode;
  onRevive: (where: "checkpoint" | "hideout") => void;
}) {
  const canCheckpoint = inMap && portalsLeft > 1;
  return (
    <div
      data-testid="death-screen"
      role="dialog"
      aria-modal="true"
      aria-label="You have died"
      style={{
        position: "absolute", inset: 0, display: "grid", placeItems: "center",
        // Heavier than the pause menu's veil: the world behind this one is a
        // corpse on the floor, and the screen is not asking to be dismissed.
        background: "rgba(2,2,3,0.82)",
      }}
    >
      {/* Wide enough for its own longest label. The buttons are the widest thing
          in here and they carry the two longest strings in the game. */}
      <FramedPanel style={{ padding: "20px 30px 24px", minWidth: 420 }}>
        <div style={{
          fontFamily: DISPLAY, fontSize: 22, letterSpacing: 5,
          textTransform: "uppercase", color: "#c1443a", textAlign: "center",
        }}>
          You have died
        </div>
        <Divider style={{ margin: "12px 0 14px" }} />
        {recap}
        <div style={{
          fontFamily: SERIF, fontSize: 13, color: "#9a9187",
          textAlign: "center", marginBottom: 16,
        }}>
          {inMap
            ? `${portalsLeft} ${portalsLeft === 1 ? "portal" : "portals"} left in this map`
            : "No map open"}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <MenuButton
            tone="primary"
            style={{ width: "100%" }}
            onClick={() => onRevive("checkpoint")}
            disabled={!canCheckpoint}
            autoFocus={canCheckpoint}
          >
            Resurrect at Checkpoint
          </MenuButton>
          <MenuButton
            style={{ width: "100%" }}
            onClick={() => onRevive("hideout")}
            autoFocus={!canCheckpoint}
          >
            Resurrect in Hideout
          </MenuButton>
        </div>
        {inMap && !canCheckpoint && (
          <div style={{
            fontFamily: SERIF, fontSize: 12, color: "#7d7469",
            textAlign: "center", marginTop: 12,
          }}>
            Your last portal closes the map behind you.
          </div>
        )}
      </FramedPanel>
    </div>
  );
}

/**
 * The Escape menu.
 *
 * Small on purpose: the one thing it has to offer is the way out, because
 * without it the game is a door that only opens inwards. Progress is already
 * saved on every durable change (`WorkerCore.maybePersist`), so leaving here
 * costs nothing and needs no confirmation.
 */
function GameMenu({
  onResume,
  onOptions,
  onReport,
  onExit,
}: {
  onResume: () => void;
  onOptions: () => void;
  onReport: (kind: FeedbackKind) => void;
  onExit?: () => void;
}) {
  return (
    <div
      data-testid="game-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Game menu"
      style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "rgba(3,4,6,0.7)" }}
    >
      <FramedPanel style={{ padding: "18px 26px 20px", minWidth: 320 }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 18, letterSpacing: 4, textTransform: "uppercase", color: GOLD, textAlign: "center" }}>
          Paused
        </div>
        <Divider style={{ margin: "10px 0 16px" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {/* No autoFocus: the pause menu opens on Escape, and a white focus ring
              around the first button is the browser answering a question nobody
              asked. Tab still reaches it. */}
          <MenuButton tone="primary" onClick={onResume}>Resume</MenuButton>
          <MenuButton onClick={onOptions}>Options</MenuButton>
          <MenuButton onClick={onExit} disabled={onExit === undefined}>Characters</MenuButton>
        </div>
        <Divider style={{ margin: "16px 0 12px" }} />
        {/* Under the rule and shorter than the three above: these are the way to
            talk back, not two more ways to leave. Full width and stacked, because
            the plate does not shrink its label — side by side, "REPORT A BUG" ran
            straight through the button next to it. */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <MenuButton height={34} style={{ width: "100%" }} onClick={() => onReport("bug")}>
            Report a Bug
          </MenuButton>
          <MenuButton height={34} style={{ width: "100%" }} onClick={() => onReport("idea")}>
            Feedback
          </MenuButton>
        </div>
      </FramedPanel>
    </div>
  );
}
