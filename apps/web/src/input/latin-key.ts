/**
 * The `KeyboardEvent.key` to match binds against, whatever the OS layout.
 *
 * Binds are stored as `key` values ("w", "q", "i"), which is what a Latin layout
 * types. On a non-Latin one (Russian, Ukrainian, Greek, Hebrew…) the same physical
 * W types "ц", so no bind matched and the game ignored the keyboard until the
 * player switched layouts. There a letter key falls back to the Latin letter its
 * `code` names (KeyW → "w").
 *
 * A key that already types a Latin letter is returned as typed, so AZERTY, Dvorak
 * and the like keep the letters their keycaps show, and nothing changes for them.
 * Only a letter key that types a non-Latin letter is remapped: digits, and
 * punctuation that sits on a letter key (AZERTY "," on KeyM), are left alone.
 *
 * The number row is the other case: AZERTY types "&é\"'(" there without Shift,
 * so with no modifier held a Digit key acts as its digit. Shift+1 stays "!" and
 * AltGr characters stay as typed.
 */
export function latinKey(
  e: Pick<KeyboardEvent, "key" | "code"> & Partial<Pick<KeyboardEvent, "shiftKey" | "ctrlKey" | "altKey">>,
): string {
  const letter = /^Key([A-Z])$/.exec(e.code ?? "")?.[1];
  if (letter && /^\p{L}$/u.test(e.key) && !/\p{Script=Latin}/u.test(e.key)) return letter.toLowerCase();
  const digit = /^Digit([0-9])$/.exec(e.code ?? "")?.[1];
  if (digit && e.key.length === 1 && !e.shiftKey && !e.ctrlKey && !e.altKey) return digit;
  return e.key;
}

/**
 * `latinKey`, unless a saved bind names the key as typed: a bind recorded before
 * the Latin fallback ("&" on AZERTY's 1, "ц" on a Russian W) keeps its action.
 */
export function boundKey(
  e: Parameters<typeof latinKey>[0],
  isBound: (key: string) => boolean,
): string {
  const latin = latinKey(e);
  return latin !== e.key && isBound(e.key.toLowerCase()) ? e.key : latin;
}
