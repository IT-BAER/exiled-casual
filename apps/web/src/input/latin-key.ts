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
 */
export function latinKey(e: Pick<KeyboardEvent, "key" | "code">): string {
  const letter = /^Key([A-Z])$/.exec(e.code ?? "")?.[1];
  if (letter && /^\p{L}$/u.test(e.key) && !/\p{Script=Latin}/u.test(e.key)) return letter.toLowerCase();
  return e.key;
}
