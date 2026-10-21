/**
 * Prism Editor Store (Phase 2 point-and-click editor)
 * ---------------------------------------------------------------------------
 * Pure-TS state layer for `src/pages/styleguide/editor.astro`.
 *
 * Shared state (DC-50): the four Prism axes (mode, hue, mixing model,
 * contrast) are NOT owned here. They live in the runtime
 * (`prism-runtime.ts`), the same source of truth the Prism panel uses:
 *   - reads go through `loadState()` + `resolveState()` (the effective
 *     state, seasonal schedule included) with no side effects, so opening
 *     the editor never changes the active palette;
 *   - writes go through `setUserSelection()` (see `selectShared`), so a
 *     change made in the editor persists across the site.
 *
 * This store owns only the editor's per-token overrides, keyed by CSS
 * custom-property name and layered on top of the runtime palette. Those
 * are the only thing persisted under `prism-editor-state`.
 *
 * Migration: older saves also stored `mode` and `generator` here. Those
 * values are ignored on load and stripped on the next write, so they can
 * never override the visitor's saved site selection.
 *
 * Pure module: no DOM access at import time; DOM calls are guarded by
 * `typeof document !== "undefined"`.
 */

import type {
  ContrastLevel,
  MixingModel,
  ThemeMode,
} from "./prism-palette";
import {
  applyState as runtimeApplyState,
  computePalette,
  DEFAULTS as RUNTIME_DEFAULTS,
  loadState as runtimeLoadState,
  resolveState as runtimeResolveState,
  setUserSelection as runtimeSetUserSelection,
  type PrismState,
} from "./prism-runtime";

// ─── Public types ────────────────────────────────────────────────────────

export interface EditorGeneratorState {
  hue: number;          // 0-360 integer
  model: MixingModel;
  contrast: ContrastLevel;
}

/**
 * The editor's view model. `mode` and `generator` mirror the shared runtime
 * state (read via `readSharedAxes`); only `tokenOverrides` is owned and
 * persisted by this store. Export files still carry all fields so a
 * snapshot is self-describing.
 */
export interface EditorState {
  mode: ThemeMode;
  generator: EditorGeneratorState;
  /** CSS custom property name -> raw value (any CSS color / length / time). */
  tokenOverrides: Record<string, string>;
  /** Versioned so future migrations can be detected on import. */
  schemaVersion: 1;
}

// ─── Constants ───────────────────────────────────────────────────────────

export const STORAGE_KEY = "prism-editor-state";
export const EXPORT_FILENAME = "prism-overrides.json";
export const CURRENT_SCHEMA_VERSION = 1 as const;

export const FACTORY_DEFAULT: EditorState = {
  mode: RUNTIME_DEFAULTS.mode,
  generator: {
    hue: RUNTIME_DEFAULTS.hue,
    model: RUNTIME_DEFAULTS.model,
    contrast: RUNTIME_DEFAULTS.contrast,
  },
  tokenOverrides: {},
  schemaVersion: CURRENT_SCHEMA_VERSION,
};

/**
 * Token names the editor may legally override. The set is the union of:
 *   - every palette-emitted custom property (from prism-palette.ts)
 *   - effect tokens (glass blur / saturate, motion duration) that the
 *     palette generator doesn't touch but the editor's Effects panel does.
 * Used by validation on import so a hand-edited file can't smuggle in
 * arbitrary inline-style overrides.
 */
export const EDITABLE_TOKENS: readonly string[] = [
  "--bg-1", "--bg-2", "--bg-3", "--bg-4", "--bg-overlay-1", "--bg-overlay-2",
  "--accent-royal", "--accent-royal-bright", "--accent-royal-deep",
  "--accent-emerald", "--accent-emerald-bright", "--accent-emerald-deep",
  "--color-fg-primary", "--color-fg-secondary", "--color-fg-tertiary", "--color-fg-muted",
  "--brand-color", "--brand-glow",
  "--glass-bg", "--glass-bg-hover", "--glass-border", "--glass-border-strong",
  "--glass-blur", "--glass-saturate",
  "--duration-fast", "--duration-base", "--duration-slow",
] as const;

const EDITABLE_TOKEN_SET = new Set<string>(EDITABLE_TOKENS);

// ─── Validation ──────────────────────────────────────────────────────────

const VALID_MODES: ThemeMode[] = ["dark", "light", "hybrid", "system", "neomorphic"];
const VALID_MODELS: MixingModel[] = ["analogous", "split-complementary", "complementary"];
const VALID_CONTRAST: ContrastLevel[] = ["AA", "AAA"];

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Type-safe coercion of an unknown blob into an EditorState. Returns null
 *  if the input is structurally invalid. Unknown fields are dropped; only
 *  recognised CSS custom properties survive into `tokenOverrides`. */
export function parseEditorState(raw: unknown): EditorState | null {
  if (!isPlainObject(raw)) return null;
  const out: EditorState = { ...FACTORY_DEFAULT, tokenOverrides: {} };

  if (typeof raw.mode === "string" && VALID_MODES.includes(raw.mode as ThemeMode)) {
    out.mode = raw.mode as ThemeMode;
  }
  if (isPlainObject(raw.generator)) {
    const g = raw.generator;
    if (typeof g.hue === "number" && Number.isFinite(g.hue) && g.hue >= 0 && g.hue <= 360) {
      out.generator.hue = Math.round(g.hue);
    }
    if (typeof g.model === "string" && VALID_MODELS.includes(g.model as MixingModel)) {
      out.generator.model = g.model as MixingModel;
    }
    if (typeof g.contrast === "string" && VALID_CONTRAST.includes(g.contrast as ContrastLevel)) {
      out.generator.contrast = g.contrast as ContrastLevel;
    }
  }
  if (isPlainObject(raw.tokenOverrides)) {
    for (const [k, v] of Object.entries(raw.tokenOverrides)) {
      if (typeof v !== "string") continue;
      if (!EDITABLE_TOKEN_SET.has(k)) continue;
      out.tokenOverrides[k] = v;
    }
  }
  return out;
}

// ─── localStorage I/O ────────────────────────────────────────────────────

function readLS(key: string): string | null {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function writeLS(key: string, value: string): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(key, value);
  } catch {
    /* best-effort */
  }
}

function removeLS(key: string): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.removeItem(key);
  } catch {
    /* best-effort */
  }
}

/**
 * Read the four shared axes from the runtime: the persisted selection,
 * reconciled with today's schedule exactly as the runtime boot does. Pure
 * read; writes nothing and touches no DOM.
 */
export function readSharedAxes(now: Date = new Date()): PrismState {
  return runtimeResolveState(runtimeLoadState(), now);
}

/** Overlay the shared axes onto an editor state (overrides untouched). */
export function withSharedAxes(state: EditorState, shared: PrismState = readSharedAxes()): EditorState {
  return {
    ...state,
    mode: shared.mode,
    generator: {
      hue: Math.round(shared.hue),
      model: shared.model,
      contrast: shared.contrast,
    },
  };
}

/**
 * Build the editor state: shared axes from the runtime, token overrides
 * from `prism-editor-state`. Legacy `mode` / `generator` fields in that
 * key are ignored (migration) and stripped from storage here.
 */
export function loadFromLocalStorage(): EditorState {
  let overrides: Record<string, string> = {};
  const raw = readLS(STORAGE_KEY);
  if (raw) {
    try {
      const blob = JSON.parse(raw);
      const parsed = parseEditorState(blob);
      if (parsed) overrides = parsed.tokenOverrides;
      if (isPlainObject(blob) && ("mode" in blob || "generator" in blob)) {
        writeLS(STORAGE_KEY, JSON.stringify(toStored(overrides)));
      }
    } catch {
      /* corrupt value: fall through with no overrides */
    }
  }
  return withSharedAxes({ ...structuredCloneSafe(FACTORY_DEFAULT), tokenOverrides: overrides });
}

function toStored(overrides: Record<string, string>): { tokenOverrides: Record<string, string>; schemaVersion: number } {
  return { tokenOverrides: overrides, schemaVersion: CURRENT_SCHEMA_VERSION };
}

/** Persist ONLY the token overrides. The shared axes belong to the runtime. */
export function saveToLocalStorage(state: EditorState): void {
  writeLS(STORAGE_KEY, JSON.stringify(toStored(state.tokenOverrides)));
}

/** Axes the editor may write through to the shared runtime state. */
export type SharedSelection = Partial<Pick<PrismState, "mode" | "hue" | "model" | "contrast" | "swatchId">>;

/**
 * Write a shared-axis change through the runtime, the same entry point the
 * Prism panel uses, so it persists site-wide. Re-layers the editor's token
 * overrides afterwards (the runtime clears palette tokens on apply) and
 * returns the refreshed editor state.
 */
export function selectShared(state: EditorState, partial: SharedSelection): EditorState {
  const { state: shared } = runtimeSetUserSelection(partial);
  const next = withSharedAxes(state, shared);
  applyOverrides(next);
  return next;
}

// ─── Export / Import ─────────────────────────────────────────────────────

/**
 * Trigger a browser file save of the current state as
 * `prism-overrides.json`. No-ops in non-browser contexts.
 */
export function exportToFile(state: EditorState): void {
  if (typeof document === "undefined" || typeof URL === "undefined") return;
  const json = JSON.stringify(state, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = EXPORT_FILENAME;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Reason: revoke after the download has been dispatched so the browser
  // can still resolve the blob during the click handler.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/**
 * Open the OS file picker, read the chosen JSON file, validate, and
 * resolve with a clean EditorState. Rejects on cancel, parse error, or
 * structural validation failure.
 */
export function importFromFile(): Promise<EditorState> {
  return new Promise((resolve, reject) => {
    if (typeof document === "undefined") {
      reject(new Error("importFromFile requires a browser environment"));
      return;
    }
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.style.display = "none";
    document.body.appendChild(input);

    let settled = false;
    const cleanup = () => {
      if (input.parentNode) input.parentNode.removeChild(input);
    };

    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (!file) {
        settled = true;
        cleanup();
        reject(new Error("No file selected"));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => {
        settled = true;
        cleanup();
        reject(new Error("Failed to read file"));
      };
      reader.onload = () => {
        settled = true;
        cleanup();
        try {
          const parsed = JSON.parse(String(reader.result ?? ""));
          const state = parseEditorState(parsed);
          if (!state) {
            reject(new Error("File does not contain a valid Prism editor state"));
            return;
          }
          resolve(state);
        } catch {
          reject(new Error("File is not valid JSON"));
        }
      };
      reader.readAsText(file);
    });

    // Reason: some browsers fire `cancel` (newer Chromium) when the user
    // dismisses the picker; we treat that as a reject for callers that
    // want to clear a spinner state. Older browsers never fire it, so the
    // promise simply stays pending and the input gets garbage collected.
    input.addEventListener("cancel", () => {
      if (settled) return;
      cleanup();
      reject(new Error("Import cancelled"));
    });

    input.click();
  });
}

// ─── Reset & apply ───────────────────────────────────────────────────────

/**
 * Clear the editor's token overrides (and their storage). The shared axes
 * are left exactly as the visitor set them; reset those from the Prism
 * panel. Re-applies the current runtime palette so the cleared overrides
 * disappear from the page.
 */
export function resetToFactory(): EditorState {
  removeLS(STORAGE_KEY);
  const shared = readSharedAxes();
  const next = withSharedAxes({ ...structuredCloneSafe(FACTORY_DEFAULT), tokenOverrides: {} }, shared);
  if (typeof document !== "undefined") {
    runtimeApplyState(shared, computePalette(shared));
  }
  applyOverrides(next);
  return next;
}

function structuredCloneSafe<T>(value: T): T {
  // Reason: structuredClone is widely available but fall back to JSON
  // round-trip for the worst-case older runtime. EditorState is plain
  // data so JSON is lossless here.
  try {
    if (typeof structuredClone === "function") return structuredClone(value);
  } catch { /* fall through */ }
  return JSON.parse(JSON.stringify(value));
}

/**
 * Re-apply the shared runtime palette (unchanged selection, so it is not a
 * change to the active palette) and then the editor's overrides. Used by
 * the editor's Generate button.
 */
export function applyState(state: EditorState): void {
  if (typeof document === "undefined") return;
  const shared = readSharedAxes();
  runtimeApplyState(shared, computePalette(shared));
  applyOverrides(state);
}

/**
 * Layer the editor's per-token overrides on top of whatever the runtime
 * has applied, so anything the user explicitly picked beats the generator.
 * Never touches data-theme or the generated palette itself, so calling it
 * with no overrides leaves the active palette exactly as it was.
 *
 * Safe to call in non-browser contexts (no-ops).
 */
export function applyOverrides(state: EditorState): void {
  if (typeof document === "undefined") return;

  const root = document.documentElement;

  // Reason: the editor only knows about its own override list, so on every
  // apply we clear ONLY editor-managed tokens that are no longer in the
  // override set. That way the runtime's freshly-applied generator values
  // remain visible when the user removes an override, but tokens like
  // `--glass-blur` that the runtime never touches still revert to the
  // tokens.css default via removeProperty.
  for (const token of EDITABLE_TOKENS) {
    if (!(token in state.tokenOverrides)) {
      // Only clear effect / spacing-style tokens; palette tokens are
      // already overwritten by the runtime above so leaving them set
      // would mask the runtime output.
      if (!isPaletteToken(token)) {
        root.style.removeProperty(token);
      }
    }
  }

  for (const [token, value] of Object.entries(state.tokenOverrides)) {
    if (!EDITABLE_TOKEN_SET.has(token)) continue;
    if (root.style.getPropertyValue(token) === value) continue;
    root.style.setProperty(token, value);
  }
}

/** True when every override is currently present on <html> as written. */
export function overridesApplied(state: EditorState): boolean {
  if (typeof document === "undefined") return true;
  const root = document.documentElement;
  return Object.entries(state.tokenOverrides).every(
    ([token, value]) => !EDITABLE_TOKEN_SET.has(token) || root.style.getPropertyValue(token) === value,
  );
}

/** Tokens the palette generator owns. Editor overrides win at apply time,
 *  but on clear we don't `removeProperty` these — the runtime already wrote
 *  the canonical value into them and we want to keep that as the floor. */
function isPaletteToken(token: string): boolean {
  return (
    token.startsWith("--bg-") ||
    token.startsWith("--accent-") ||
    token.startsWith("--color-fg-") ||
    token.startsWith("--brand-") ||
    token.startsWith("--glass-bg") ||
    token.startsWith("--glass-border")
  );
}

// ─── Convenience update helpers ──────────────────────────────────────────

export function setOverride(
  state: EditorState,
  token: string,
  value: string | null,
): EditorState {
  const next: EditorState = {
    ...state,
    tokenOverrides: { ...state.tokenOverrides },
  };
  if (value === null || value === "") delete next.tokenOverrides[token];
  else if (EDITABLE_TOKEN_SET.has(token)) next.tokenOverrides[token] = value;
  return next;
}

export function setGenerator(
  state: EditorState,
  patch: Partial<EditorGeneratorState>,
): EditorState {
  return {
    ...state,
    generator: { ...state.generator, ...patch },
  };
}

export function setMode(state: EditorState, mode: ThemeMode): EditorState {
  return { ...state, mode };
}
