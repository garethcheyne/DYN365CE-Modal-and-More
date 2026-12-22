/**
 * Theme guard: keeps Fluent providers on the page painted when their theme rule goes missing.
 *
 * Every bundled copy of Fluent v9 numbers its providers from 1 and writes each
 * provider's theme into `<style id="fui-FluentProviderN">`, found by id. Dynamics
 * loads several copies (the shell, and controls such as the option-set wrapper),
 * so two of them can own `fui-FluentProvider2` at once. When one unmounts it
 * removes the tag, and the other's elements are left with no theme variables: an
 * out-of-the-box choice dropdown then opens with a transparent background, no
 * shadow and no padding. Nothing in uiLib causes it, but a page that loads uiLib
 * can mend it.
 *
 * The guard keeps a copy of each provider's theme rule while it is there. When a
 * provider element is on the page and its rule is not, it writes the copy (or,
 * failing that, the shell's theme) into a style tag of its own. That tag goes
 * first in `<head>`, so a real rule written later always wins over it, and its
 * copy of a rule is dropped as soon as the real one is back.
 */

import { UILIB } from '../Logger/Logger';

const GUARD_ID = 'uilib-fluent-theme-guard';
const PROVIDER_CLASS = /(?:^|\s)(fui-FluentProvider[^\s]+)/;
const started = new WeakSet<Document>();

interface GuardState {
  /** Last seen theme rule text per provider class, kept while the real rule exists */
  saved: Map<string, string>;
  /** The tag each saved copy came from: a new tag for the same class is read again */
  savedFrom: Map<string, Element>;
  /** Classes whose rule the guard is currently standing in for */
  patched: Set<string>;
  scheduled: boolean;
  repairs: number;
}

const states = new WeakMap<Document, GuardState>();

/** Whether a provider's theme tag is there and holds a rule. Cheap: no text is built. */
function hasRule(doc: Document, cls: string): boolean {
  const sheet = (doc.getElementById(cls) as HTMLStyleElement | null)?.sheet as CSSStyleSheet | null | undefined;
  try {
    return !!sheet && sheet.cssRules.length > 0;
  } catch {
    return false;
  }
}

/** The rule text of a provider's theme tag, or '' when it has none. */
function ruleText(doc: Document, cls: string): string {
  const tag = doc.getElementById(cls) as HTMLStyleElement | null;
  const sheet = tag?.sheet as CSSStyleSheet | null | undefined;
  if (!sheet) return '';
  try {
    return Array.from(sheet.cssRules)
      .map((rule) => rule.cssText)
      .filter((text) => text.includes('--color'))
      .join('\n');
  } catch {
    return '';
  }
}

/** The shell's own theme, rewritten for `cls`: the fallback when no copy was ever seen. */
function shellRuleFor(doc: Document, state: GuardState, cls: string): string {
  const shell = doc.querySelector<HTMLElement>('.fui-FluentProvider[class*="ApplicationShell"]');
  const shellCls = shell?.className.match(PROVIDER_CLASS)?.[1];
  if (!shellCls || shellCls === cls) return '';
  const text = ruleText(doc, shellCls) || state.saved.get(shellCls) || '';
  return text.split(`.${shellCls}`).join(`.${cls}`);
}

function guardTag(doc: Document): HTMLStyleElement {
  let tag = doc.getElementById(GUARD_ID) as HTMLStyleElement | null;
  if (!tag) {
    tag = doc.createElement('style');
    tag.id = GUARD_ID;
  }
  // First in <head>, so any real theme rule, wherever it is written, overrides it
  if (doc.head.firstChild !== tag) doc.head.insertBefore(tag, doc.head.firstChild);
  return tag;
}

function check(doc: Document, state: GuardState): void {
  state.scheduled = false;
  if (!doc.head || !doc.body) return;

  const live = new Set<string>();
  doc.querySelectorAll<HTMLElement>('.fui-FluentProvider').forEach((el) => {
    const cls = el.className.match(PROVIDER_CLASS)?.[1];
    if (cls) live.add(cls);
  });

  const blocks: string[] = [];
  const nowPatched = new Set<string>();
  live.forEach((cls) => {
    if (hasRule(doc, cls)) {
      // Copy the rule once per tag; reading it every frame would be wasted work
      const tag = doc.getElementById(cls)!;
      if (state.savedFrom.get(cls) !== tag) {
        const text = ruleText(doc, cls);
        if (text) {
          state.saved.set(cls, text);
          state.savedFrom.set(cls, tag);
        }
      }
      return;
    }
    const copy = state.saved.get(cls) || shellRuleFor(doc, state, cls);
    if (!copy) return;
    blocks.push(copy);
    nowPatched.add(cls);
  });

  const changed =
    nowPatched.size !== state.patched.size ||
    Array.from(nowPatched).some((cls) => !state.patched.has(cls));
  if (!changed) return;

  const added = Array.from(nowPatched).filter((cls) => !state.patched.has(cls));
  state.patched = nowPatched;
  const tag = guardTag(doc);
  tag.textContent = blocks.join('\n');
  if (added.length) {
    state.repairs += added.length;
    console.debug(...UILIB, '[ThemeGuard] Restored a Fluent theme another component removed', added);
  }
}

/**
 * Start the guard on `doc`, once. Cheap to call again.
 *
 * It watches `<head>` for theme tags coming and going and `<body>` for new
 * providers (a dropdown's portal is one), and checks once per frame at most.
 */
export function startThemeGuard(doc: Document): void {
  if (started.has(doc) || !doc.head || !doc.body || typeof MutationObserver === 'undefined') return;
  started.add(doc);

  const state: GuardState = { saved: new Map(), savedFrom: new Map(), patched: new Set(), scheduled: false, repairs: 0 };
  states.set(doc, state);
  const view = doc.defaultView ?? window;
  const schedule = () => {
    if (state.scheduled) return;
    state.scheduled = true;
    view.requestAnimationFrame(() => check(doc, state));
  };

  const observer = new view.MutationObserver(schedule);
  observer.observe(doc.head, { childList: true });
  observer.observe(doc.body, { childList: true, subtree: true });
  check(doc, state);
}

/** For `uiLib.debug()`: what the guard has seen and mended on `doc`. */
export function themeGuardStatus(doc: Document): { running: boolean; saved: number; patched: string[]; repairs: number } {
  const state = states.get(doc);
  return {
    running: !!state,
    saved: state?.saved.size ?? 0,
    patched: state ? Array.from(state.patched) : [],
    repairs: state?.repairs ?? 0,
  };
}
