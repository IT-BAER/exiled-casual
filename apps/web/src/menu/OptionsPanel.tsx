/**
 * The Options window.
 *
 * Shaped after `reference-screenshots/options.png` (PoE 1): a carved header with
 * the name band on it, a strip of tabs, label-left/control-right rows whose
 * controls line up as one column, and a footer. Drawn over whatever is behind
 * it, which is the same component in the menu and in the game.
 *
 * Presentational on purpose. It takes a `Settings` and emits the next WHOLE one;
 * it never writes to storage and never imports the renderer, so it renders in
 * jsdom and the screen that mounts it owns applying and persisting.
 *
 * There is no SAVE button. A graphics knob's whole value is turning it while
 * looking at the frame it changes, and a setting you have to confirm cannot do
 * that. The plate has a SAVE, drawn dark; ours is the lit CLOSE alone.
 */
import React from "react";
import { DISPLAY, SERIF, Divider, FramedPanel, GOLD, GOLD_DIM, MENU_ART, MenuButton, PARCHMENT } from "./frames";
import { GUARD_FLOOR_FPS } from "../fps-guard";
import { CURSORS } from "../cursor";
import { DEFAULT_KEYBINDS_BY_MODE, DEFAULT_SETTINGS, MOVE_ACTIONS, controlModeOf, keyCap, type CompareKey, type ControlMode, type CursorSize, type CursorStyle, GRAPHICS_PRESETS, MIN_RESOLUTION_SCALE, presetForRenderer, presetOf, type GraphicsPreset, type KeybindAction, type Keybinds, type Settings, type ShadowQuality } from "../settings";
import { gpuRenderer } from "../gpu";
import { playSoundPreview, type SoundPreviewCategory } from "../audio/bus";
// hud/layout.ts imports nothing, so the menu bundle gains two numbers, not the HUD.
import { PANEL_W } from "../hud/layout";
// Imports nothing either: a rebind on a Russian layout must store "w", not "ц".
import { latinKey } from "../input/latin-key";

type TabId = "graphics" | "sound" | "ui" | "keybinds";
const TABS: readonly { id: TabId; label: string }[] = [
  { id: "graphics", label: "Graphics" },
  { id: "sound", label: "Sound" },
  { id: "ui", label: "UI" },
  { id: "keybinds", label: "Keybinds" },
];

/** Row order and reading names for the rebindable actions. */
const KEYBIND_ROWS: readonly { action: KeybindAction; label: string }[] = [
  { action: "moveUp", label: "Move Up" },
  { action: "moveDown", label: "Move Down" },
  { action: "moveLeft", label: "Move Left" },
  { action: "moveRight", label: "Move Right" },
  { action: "skill1", label: "Skill 1" },
  { action: "skill2", label: "Skill 2" },
  { action: "skill3", label: "Skill 3" },
  { action: "skill4", label: "Skill 4" },
  { action: "skill5", label: "Skill 5" },
  { action: "flaskLife", label: "Life Flask" },
  { action: "flaskMana", label: "Mana Flask" },
  { action: "portal", label: "Portal to Hideout" },
  { action: "pickup", label: "Pick Up Item" },
  { action: "dodge", label: "Dodge Roll" },
  { action: "overlayMap", label: "Overlay Map" },
  { action: "inventory", label: "Inventory" },
  { action: "character", label: "Character Sheet" },
  { action: "passives", label: "Passive Tree" },
];

/** Escape closes the panel: it is not for taking. */
const UNBINDABLE = new Set(["escape"]);

/** Click to move has no movement keys to show; the left mouse button walks. */
const MOUSE_HIDDEN: ReadonlySet<KeybindAction> = new Set(MOVE_ACTIONS);

/** How a stored key reads on the button. */
export function keyLabel(key: string): string {
  return key === "" ? "Unbound" : keyCap(key);
}

export function OptionsPanel({
  settings,
  onChange,
  onClose,
  dock,
  characterId,
}: {
  settings: Settings;
  onChange: (next: Settings) => void;
  onClose: () => void;
  /**
   * Where the game's furniture leaves room. `bottom` is the bottom bar's height,
   * which is what makes this pane the same pane as the character sheet; `clear`
   * is how far the globes rise over that foot, which the footer has to stay
   * above. Undefined means there is no bar, and so no game: this one prop is
   * what tells the window which of its two lives it is living.
   */
  dock?: { bottom: string; clear: string };
  /** The character being played. Its control mode is what the keymap switch sets. */
  characterId?: string;
}): React.ReactElement {
  const inGame = dock !== undefined;
  const [tab, setTab] = React.useState<TabId>("graphics");
  // Which keymap the Keybinds tab edits. In the game it opens on the character's
  // own mode and switching it changes how he moves; on the menu it only picks a map.
  const [shownMode, setShownMode] = React.useState<ControlMode>(
    characterId !== undefined ? controlModeOf(settings, characterId) : "mouse",
  );
  const previewTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  React.useEffect(() => () => {
    if (previewTimer.current !== null) window.clearTimeout(previewTimer.current);
  }, []);

  const setGraphics = (patch: Partial<Settings["graphics"]>): void =>
    onChange({ ...settings, graphics: { ...settings.graphics, ...patch } });
  // A knob a preset sets, turned by hand: the player owns the preset from here.
  const setCost = (patch: Partial<Settings["graphics"]>): void => setGraphics({ ...patch, auto: false });
  const pickPreset = (p: GraphicsPreset | "auto"): void =>
    p === "auto"
      ? setGraphics({ ...GRAPHICS_PRESETS[presetForRenderer(gpuRenderer())], auto: true })
      : setCost(GRAPHICS_PRESETS[p]);
  const setSound = (patch: Partial<Settings["sound"]>): void =>
    onChange({ ...settings, sound: { ...settings.sound, ...patch } });
  const setUi = (patch: Partial<Settings["ui"]>): void =>
    onChange({ ...settings, ui: { ...settings.ui, ...patch } });
  const preview = (category: SoundPreviewCategory): void => {
    if (previewTimer.current !== null) window.clearTimeout(previewTimer.current);
    previewTimer.current = window.setTimeout(() => {
      previewTimer.current = null;
      playSoundPreview(category);
    }, 80);
  };

  return (
    <div
      data-testid="options-panel"
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        // Left edge, foot on the bar: PoE docks this window, it does not float
        // it (reference-screenshots/options.png). Still a full-screen catcher,
        // so nothing behind it can be clicked while it is open.
        alignItems: "flex-end",
        justifyContent: "flex-start",
        // In the game it is furniture, so it sits with the other panes at 2 and
        // the globes and the bar (3) paint over its corner, exactly as they do
        // over the inventory and the character sheet. In the menu it is a
        // dialog: above everything, over a wash dark enough that it reads.
        zIndex: inGame ? 2 : 40,
        ...(inGame ? {} : { background: "rgba(0,0,0,0.55)" }),
      }}
    >
      <FramedPanel
        // The character sheet's own stone. The default fill is 94% dark, which
        // let the life globe's "100/100" read straight through the window.
        fill="linear-gradient(180deg, rgba(8,7,5,0.55), rgba(8,7,5,0.78)), url(/textures/ui/char_stone_v1.webp)"
        style={{
          backgroundSize: "auto, 256px 256px",
          // The character sheet's pane, to the pixel: same width, same top line,
          // same foot on the bottom bar (hud/layout.ts, hud/InventoryPanel.tsx).
          width: PANEL_W,
          height: dock ? `calc(100vh - ${dock.bottom})` : "100vh",
          marginBottom: dock?.bottom,
          padding: "14px 20px 16px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Header onClose={onClose} />
        <Tabs current={tab} onPick={setTab} />
        <Divider style={{ margin: "8px 0 12px" }} />

        {/* The window's height is the screen's, so the short tab no longer
            resizes it under the pointer; the body just scrolls inside it. */}
        <div style={{ overflowY: "auto", flex: 1, paddingRight: 6, scrollbarWidth: "none" }}>
          {tab === "graphics" ? (
            <>
              <Group>Detail</Group>
              <Row label="Preset" note={settings.graphics.auto ? `Steps down by itself if a place runs under ${GUARD_FLOOR_FPS} fps.` : undefined}>
                <Choice<GraphicsPreset | "auto" | "custom">
                  label="Preset"
                  value={settings.graphics.auto ? "auto" : presetOf(settings.graphics) ?? "custom"}
                  options={[
                    { value: "auto", label: "Auto" },
                    { value: "low", label: "Low" },
                    { value: "medium", label: "Medium" },
                    { value: "high", label: "High" },
                    { value: "ultra", label: "Ultra" },
                  ]}
                  onPick={(p) => { if (p !== "custom") pickPreset(p); }}
                />
              </Row>
              <Row label="Shadows">
                <Choice<ShadowQuality>
                  label="Shadows"
                  value={settings.graphics.shadows}
                  options={[
                    { value: "off", label: "Off" },
                    { value: "low", label: "Low" },
                    { value: "medium", label: "Medium" },
                    { value: "high", label: "High" },
                  ]}
                  onPick={(shadows) => setCost({ shadows })}
                />
              </Row>
              <Row label="Ambient Occlusion">
                <Gem
                  label="Ambient Occlusion"
                  on={settings.graphics.ambientOcclusion}
                  onToggle={(ambientOcclusion) => setCost({ ambientOcclusion })}
                />
              </Row>
              <Row label="Bloom">
                <Gem
                  label="Bloom"
                  on={settings.graphics.bloom}
                  onToggle={(bloom) => setCost({ bloom })}
                />
              </Row>

              <Group>Atmosphere</Group>
              <Row label="Haze">
                <Choice<Settings["graphics"]["atmosphere"]>
                  label="Haze"
                  value={settings.graphics.atmosphere}
                  options={[
                    { value: "soft", label: "Soft" },
                    { value: "heavy", label: "Heavy" },
                  ]}
                  onPick={(atmosphere) => setGraphics({ atmosphere })}
                />
              </Row>

              <Row label="Torch Warmth" note="The colour of the light you carry.">
                <Slider
                  label="Torch Warmth"
                  value={settings.graphics.torchWarmth}
                  min={0}
                  max={1}
                  step={0.05}
                  format={(v) => `${Math.round(v * 100)}%`}
                  onSet={(torchWarmth) => setGraphics({ torchWarmth })}
                />
              </Row>

              <Group>Performance</Group>
              <Row label="Resolution Scale" note="Buys frames with sharpness.">
                <Slider
                  label="Resolution Scale"
                  value={settings.graphics.resolutionScale}
                  min={MIN_RESOLUTION_SCALE}
                  max={1}
                  step={0.05}
                  format={(v) => `${Math.round(v * 100)}%`}
                  onSet={(resolutionScale) => setCost({ resolutionScale })}
                />
              </Row>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
                <MenuButton
                  height={34}
                  style={{ minWidth: 190 }}
                  onClick={() => onChange({ ...settings, graphics: { ...DEFAULT_SETTINGS.graphics } })}
                >
                  Reset to Default
                </MenuButton>
              </div>
            </>
          ) : tab === "sound" ? (
            <>
              <Group>Volume</Group>
              <Row label="Master Volume">
                <Slider
                  label="Master Volume"
                  value={settings.sound.master}
                  min={0}
                  max={1}
                  step={0.05}
                  format={(v) => `${Math.round(v * 100)}%`}
                  onSet={(master) => { setSound({ master }); preview("master"); }}
                />
              </Row>
              {([
                ["Music", "music"],
                ["Ambience", "ambience"],
                ["Interface", "interface"],
                ["Skills", "skills"],
                ["Loot", "loot"],
                ["Environment", "environment"],
              ] as const).map(([label, key]) => (
                <Row key={key} label={`${label} Volume`}>
                  <Slider
                    label={`${label} Volume`}
                    value={settings.sound[key]}
                    min={0}
                    max={1}
                    step={0.05}
                    format={(v) => `${Math.round(v * 100)}%`}
                    onSet={(value) => { setSound({ [key]: value }); preview(key); }}
                  />
                </Row>
              ))}
              <Row label="Mute">
                <Gem
                  label="Mute"
                  on={settings.sound.muted}
                  onToggle={(muted) => setSound({ muted })}
                />
              </Row>
            </>
          ) : tab === "keybinds" ? (
            <>
              <Group>Keybinds</Group>
              <Row
                label={characterId !== undefined ? "Movement" : "Keymap"}
                note={characterId !== undefined
                  ? "How this character moves. Each has its own keymap."
                  : "Each way of moving has its own keymap."}
              >
                <Choice<ControlMode>
                  label="Movement"
                  value={shownMode}
                  options={[
                    { value: "mouse", label: "Click to move" },
                    { value: "wasd", label: "WASD" },
                  ]}
                  onPick={(mode) => {
                    setShownMode(mode);
                    if (characterId !== undefined) {
                      setUi({ controls: { ...settings.ui.controls, [characterId]: mode } });
                    }
                  }}
                />
              </Row>
              {KEYBIND_ROWS.filter(({ action }) => shownMode === "wasd" || !MOUSE_HIDDEN.has(action)).map(({ action, label }) => (
                <Row key={action} label={label}>
                  <KeyButton
                    label={label}
                    value={settings.ui.keybinds[shownMode][action]}
                    onSet={(key) => {
                      const binds: Keybinds = { ...settings.ui.keybinds[shownMode] };
                      // A key can serve one action: the action that held it
                      // takes this one's old key, so nothing goes silently dead.
                      for (const other of Object.keys(binds) as KeybindAction[]) {
                        if (other !== action && binds[other] === key) binds[other] = binds[action];
                      }
                      binds[action] = key;
                      setUi({ keybinds: { ...settings.ui.keybinds, [shownMode]: binds } });
                    }}
                  />
                </Row>
              ))}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
                <MenuButton
                  height={34}
                  style={{ minWidth: 190 }}
                  onClick={() => setUi({
                    keybinds: { ...settings.ui.keybinds, [shownMode]: { ...DEFAULT_KEYBINDS_BY_MODE[shownMode] } },
                  })}
                >
                  Reset to Default
                </MenuButton>
              </div>
              <Group>Items</Group>
              <Row label="Compare Items" note="Hold over an item to see what you wear in its slot beside it.">
                <Choice<CompareKey>
                  label="Compare Items"
                  value={settings.ui.compareKey}
                  options={[
                    { value: "ctrl", label: "Ctrl" },
                    { value: "shift", label: "Shift" },
                  ]}
                  onPick={(compareKey) => setUi({ compareKey })}
                />
              </Row>
            </>
          ) : (
            <>
              <Group>Heads-up Display</Group>
              <Row label="Show Minimap" note="The corner map of the area you are in.">
                <Gem
                  label="Show Minimap"
                  on={settings.ui.minimap}
                  onToggle={(minimap) => setUi({ minimap })}
                />
              </Row>
              <Row label="Overlay Map Opacity" note="The big Tab map, made to be left open while running.">
                <Slider
                  label="Overlay Map Opacity"
                  value={settings.ui.overlayMapOpacity}
                  min={0.15}
                  max={1}
                  step={0.05}
                  format={(v) => `${Math.round(v * 100)}%`}
                  onSet={(overlayMapOpacity) => setUi({ overlayMapOpacity })}
                />
              </Row>
              <Row label="Show Life and Mana Numbers" note="The globes still show the level.">
                <Gem
                  label="Show Life and Mana Numbers"
                  on={settings.ui.orbNumbers}
                  onToggle={(orbNumbers) => setUi({ orbNumbers })}
                />
              </Row>
              <Row label="Show Loot Labels" note="Drops still chime, and still hover.">
                <Gem
                  label="Show Loot Labels"
                  on={settings.ui.lootLabels}
                  onToggle={(lootLabels) => setUi({ lootLabels })}
                />
              </Row>
              <Row label="Show Monster Health Bars" note="A small bar over a monster once it takes damage.">
                <Gem
                  label="Show Monster Health Bars"
                  on={settings.ui.monsterHealthBars}
                  onToggle={(monsterHealthBars) => setUi({ monsterHealthBars })}
                />
              </Row>
              <Row label="Cursor" note="The pointer, in the menus and the game.">
                <CursorPicker value={settings.ui.cursor} onPick={(cursor) => setUi({ cursor })} />
              </Row>
              <Row label="Cursor Size">
                <Choice<CursorSize>
                  label="Cursor Size"
                  value={settings.ui.cursorSize}
                  options={[
                    { value: "small", label: "Small" },
                    { value: "medium", label: "Medium" },
                    { value: "large", label: "Large" },
                    { value: "huge", label: "Huge" },
                  ]}
                  onPick={(cursorSize) => setUi({ cursorSize })}
                />
              </Row>
              <Group>Troubleshooting</Group>
              <Row
                label="Debug Logging"
                note="Writes what the sim is doing to the browser console (F12). Noisy."
              >
                <Gem
                  label="Debug Logging"
                  on={settings.ui.debugLogging}
                  onToggle={(debugLogging) => setUi({ debugLogging })}
                />
              </Row>
            </>
          )}
        </div>

        <Divider style={{ margin: "12px 0 10px" }} />
        {/* The globes rise over the pane's foot, and may cover only the bare
            corner: CLOSE is the one control down here (see ORB_RISE in Hud.tsx). */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: dock?.clear }}>
          <MenuButton height={40} style={{ minWidth: 200 }} onClick={onClose} autoFocus>
            Close
          </MenuButton>
        </div>
      </FramedPanel>
    </div>
  );
}

/** The name band, and the X on its right end. */
function Header({ onClose }: { onClose: () => void }): React.ReactElement {
  return (
    <div style={{ position: "relative", display: "grid", placeItems: "center", marginBottom: 8 }}>
      <div
        style={{
          fontFamily: DISPLAY,
          fontSize: 20,
          letterSpacing: 5,
          textTransform: "uppercase",
          color: GOLD,
          textShadow: "0 1px 2px rgba(0,0,0,0.9)",
        }}
      >
        Options
      </div>
      <button
        type="button"
        aria-label="Close options"
        onClick={onClose}
        style={{
          position: "absolute",
          right: -6,
          top: -2,
          width: 26,
          height: 26,
          borderRadius: "50%",
          border: "1px solid #6d2a1c",
          background: "radial-gradient(circle at 40% 35%, #b4402a, #5d1c12)",
          color: "#f0d3c6",
          fontFamily: SERIF,
          fontSize: 14,
          lineHeight: 1,
          cursor: "pointer",
        }}
      >
        X
      </button>
    </div>
  );
}

function Tabs({
  current,
  onPick,
}: {
  current: TabId;
  onPick: (id: TabId) => void;
}): React.ReactElement {
  return (
    // Four tabs fill the pane's width; on a pane too narrow for one row they wrap.
    <div role="tablist" aria-label="Options sections" style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
      {TABS.map((t) => {
        const on = t.id === current;
        return (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onPick(t.id)}
            style={{
              appearance: "none",
              border: "none",
              flex: "1 1 auto",
              padding: "8px 10px 10px",
              backgroundColor: "transparent",
              backgroundImage: `url(${MENU_ART}/tab_plate.webp)`,
              backgroundSize: "100% 100%",
              backgroundRepeat: "no-repeat",
              fontFamily: DISPLAY,
              fontSize: 13,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: on ? "#f6e6bd" : "#9a8f7e",
              // One plate, tinted. Two renders of the same tab are never the
              // same tab, and a tab that changes shape reads as a glitch.
              filter: on ? "brightness(1.3) saturate(1.1)" : "brightness(0.62) saturate(0.7)",
              transform: on ? "none" : "translateY(2px)",
              cursor: "pointer",
            }}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

function Group({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <div
      style={{
        fontFamily: DISPLAY,
        fontSize: 13,
        letterSpacing: 3,
        textTransform: "uppercase",
        color: GOLD,
        margin: "12px 0 8px",
      }}
    >
      {children}
    </div>
  );
}

/**
 * Label left, control right. The pane is 27vw wide, so a control that leaves
 * the label under 110px drops to its own line, still right-aligned.
 */
function Row({
  label,
  note,
  children,
}: {
  label: string;
  note?: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        columnGap: 12,
        rowGap: 4,
        minHeight: 40,
      }}
    >
      <div style={{ flex: "1 1 110px" }}>
        <div style={{ fontFamily: SERIF, fontSize: 14, color: PARCHMENT }}>{label}</div>
        {note !== undefined && (
          <div style={{ fontFamily: SERIF, fontSize: 11, color: GOLD_DIM }}>{note}</div>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", marginLeft: "auto" }}>
        {children}
      </div>
    </div>
  );
}

/** The round gem checkbox. Two plates, swapped; the art carries the state. */
function Gem({
  label,
  on,
  onToggle,
}: {
  label: string;
  on: boolean;
  onToggle: (next: boolean) => void;
}): React.ReactElement {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      onClick={() => onToggle(!on)}
      style={{
        appearance: "none",
        border: "none",
        padding: 0,
        width: 28,
        height: 28,
        backgroundColor: "transparent",
        backgroundImage: `url(${MENU_ART}/${on ? "gem_check_on" : "gem_check_off"}.webp)`,
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
        cursor: "pointer",
      }}
    />
  );
}

/** A short row of exclusive plates, for a setting with a handful of states. */
function Choice<T extends string>({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onPick: (next: T) => void;
}): React.ReactElement {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: "flex", gap: 4 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            type="button"
            aria-checked={on}
            onClick={() => onPick(o.value)}
            style={{
              appearance: "none",
              padding: "5px 12px",
              border: `1px solid ${on ? GOLD : "#3a352c"}`,
              background: on ? "rgba(200,164,77,0.16)" : "rgba(0,0,0,0.45)",
              fontFamily: SERIF,
              fontSize: 12,
              letterSpacing: 1.4,
              color: on ? "#f6e6bd" : "#9a8f7e",
              cursor: "pointer",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * A dropdown whose entries are pictures: a cursor is chosen by how it looks, and
 * a native select can only show its name. Clicking anywhere else folds it.
 */
function CursorPicker({
  value,
  onPick,
}: {
  value: CursorStyle;
  onPick: (next: CursorStyle) => void;
}): React.ReactElement {
  const [open, setOpen] = React.useState(false);
  const current = CURSORS.find((c) => c.id === value) ?? CURSORS[0]!;

  React.useEffect(() => {
    if (!open) return;
    const fold = () => setOpen(false);
    window.addEventListener("pointerdown", fold);
    return () => window.removeEventListener("pointerdown", fold);
  }, [open]);

  const plate = (on: boolean): React.CSSProperties => ({
    appearance: "none",
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    padding: "4px 12px 4px 6px",
    border: `1px solid ${on ? GOLD : "#3a352c"}`,
    background: on ? "rgba(200,164,77,0.16)" : "rgba(0,0,0,0.45)",
    fontFamily: SERIF,
    fontSize: 12,
    letterSpacing: 1.4,
    color: on ? "#f6e6bd" : "#d8c9a8",
    cursor: "pointer",
  });
  const picture = (src: string) => (
    <img src={src} alt="" width={26} height={26} style={{ display: "block", objectFit: "contain" }} />
  );

  return (
    <div style={{ position: "relative", minWidth: 150 }} onPointerDown={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label="Cursor"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        style={plate(open)}
      >
        {picture(current.src)}
        <span style={{ flex: 1, textAlign: "left" }}>{current.label}</span>
        <span aria-hidden style={{ color: GOLD_DIM }}>▾</span>
      </button>
      {open && (
        <div
          role="listbox"
          aria-label="Cursor"
          style={{
            position: "absolute",
            top: "100%",
            right: 0,
            left: 0,
            zIndex: 1,
            background: "rgba(8,7,5,0.96)",
            border: "1px solid #3a352c",
          }}
        >
          {CURSORS.map((c) => (
            <div
              key={c.id}
              role="option"
              aria-selected={c.id === value}
              onClick={() => { onPick(c.id); setOpen(false); }}
              style={{ ...plate(c.id === value), border: "none" }}
            >
              {picture(c.src)}
              <span>{c.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * The key plate: shows the bound key, and on click waits for the next press.
 *
 * The capture listener goes on window so it beats every bubble-phase handler in
 * the app — the panel's own Escape-to-close and the game's panel hotkeys both
 * live there, and a press meant as a binding must reach neither. Escape cancels
 * the listen (and stays unbindable for exactly that reason); so does clicking
 * anywhere else, since the listener leaves with the blur.
 */
function KeyButton({
  label,
  value,
  onSet,
}: {
  label: string;
  value: string;
  onSet: (key: string) => void;
}): React.ReactElement {
  const [listening, setListening] = React.useState(false);

  React.useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setListening(false);
      const key = latinKey(e).toLowerCase();
      if (!UNBINDABLE.has(key) && key.length <= 24) onSet(key);
    };
    const onClickAway = () => setListening(false);
    window.addEventListener("keydown", onKey, { capture: true });
    window.addEventListener("pointerdown", onClickAway);
    return () => {
      window.removeEventListener("keydown", onKey, { capture: true });
      window.removeEventListener("pointerdown", onClickAway);
    };
  }, [listening, onSet]);

  return (
    <button
      type="button"
      aria-label={`${label} key`}
      onClick={() => setListening(true)}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        appearance: "none",
        minWidth: 120,
        padding: "6px 14px",
        border: `1px solid ${listening ? GOLD : "#3a352c"}`,
        background: listening ? "rgba(200,164,77,0.16)" : "rgba(0,0,0,0.45)",
        fontFamily: SERIF,
        fontSize: 12,
        letterSpacing: 1.4,
        color: listening ? "#f6e6bd" : value === "" ? "#6d655a" : "#d8c9a8",
        cursor: "pointer",
      }}
    >
      {listening ? "Press a key…" : keyLabel(value)}
    </button>
  );
}

/**
 * The painted track with a real range input laid invisibly over it.
 *
 * The native input is what carries the drag: pointer capture, keyboard and the
 * accessible name all come free, and the game's own pointer handlers cannot eat
 * a drag that never leaves the input. The art is the background under it, and
 * the handle stands proud of the track the way the plate's does.
 */
function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onSet,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onSet: (next: number) => void;
}): React.ReactElement {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    // Sized off the viewport like the pane it sits in, so the label keeps its share.
    <div style={{ display: "flex", alignItems: "center", gap: 10, width: "clamp(160px, 12vw, 260px)" }}>
      <div
        style={{
          position: "relative",
          flex: 1,
          height: 20,
          backgroundImage: `url(${MENU_ART}/slider_track.webp)`,
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: -7,
            height: 34,
            // Inset by a whole handle across the travel so the block stays on
            // the track at both ends rather than hanging off them.
            left: `calc(${pct}% - ${pct * 0.16}px)`,
            width: 16,
            backgroundImage: `url(${MENU_ART}/slider_handle.webp)`,
            backgroundSize: "100% 100%",
            backgroundRepeat: "no-repeat",
            pointerEvents: "none",
          }}
        />
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onSet(Number(e.target.value))}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            opacity: 0,
            cursor: "pointer",
            margin: 0,
          }}
        />
      </div>
      <span
        style={{ fontFamily: SERIF, fontSize: 12, color: GOLD_DIM, width: 44, textAlign: "right" }}
      >
        {format(value)}
      </span>
    </div>
  );
}
