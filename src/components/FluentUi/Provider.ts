/**
 * Fluent UI Provider and Theme
 */

import {
  FluentProvider,
  webLightTheme,
  webDarkTheme,
  type Theme,
} from '@fluentui/react-components';

/**
 * Default theme to use across the application.
 *
 * Starts as Fluent's web light theme and, inside Dynamics, takes the host's own
 * token values (see `adoptHostTheme`), so a uiLib dialog uses the same brand,
 * link, stroke and font as the form under it. It is a copy, never Fluent's own
 * `webLightTheme` object, because it is filled in place: callers compare against
 * this object by identity, so it has to stay the same object.
 */
export const defaultTheme: Theme = { ...webLightTheme };

/** Fewer tokens than this read from the host means its theme rule was not there. */
const MIN_HOST_TOKENS = 50;

const adoptedDocs = new WeakSet<Document>();

/**
 * The Dynamics shell's own Fluent provider in `doc`, if there is one.
 *
 * The app shell is preferred; any other provider that is not uiLib's and has its
 * theme variables will do. uiLib's own providers are skipped, or the first
 * dialog would copy itself.
 */
function findHostProvider(doc: Document): HTMLElement | null {
  const providers = Array.from(doc.querySelectorAll<HTMLElement>('.fui-FluentProvider'));
  const isOwn = (el: HTMLElement) => /uilib/i.test(el.className);
  const hasTheme = (el: HTMLElement) =>
    !!doc.defaultView?.getComputedStyle(el).getPropertyValue('--colorBrandBackground').trim();

  return (
    providers.find((el) => /ApplicationShell/.test(el.className) && hasTheme(el)) ??
    providers.find((el) => !isOwn(el) && hasTheme(el)) ??
    null
  );
}

/**
 * Fill `defaultTheme` from the host page's Fluent theme, once per document.
 *
 * Dynamics runs on Fluent v9 with its own brand ramp: its focus underline, link
 * and selected-record colours are not webLightTheme's. Reading the computed
 * custom properties off the shell's provider gives uiLib the exact values the
 * native controls use. Outside Dynamics (the harness, a plain page) there is no
 * host provider and the theme stays webLightTheme.
 *
 * Safe to call on every mount: it stops trying once a document has been read.
 * A host whose theme rule is missing at that moment (see `themeGuard`) is tried
 * again on the next mount instead of being adopted half-empty.
 */
export function adoptHostTheme(doc: Document): void {
  if (adoptedDocs.has(doc)) return;
  const host = findHostProvider(doc);
  const view = doc.defaultView;
  if (!host || !view) return;

  const computed = view.getComputedStyle(host);
  const found: Record<string, string> = {};
  let count = 0;
  for (const key of Object.keys(webLightTheme)) {
    const value = computed.getPropertyValue(`--${key}`).trim();
    if (value) {
      found[key] = value;
      count += 1;
    }
  }
  if (count < MIN_HOST_TOKENS) return;

  Object.assign(defaultTheme, found);
  adoptedDocs.add(doc);
}

// Re-export all
export { FluentProvider, webDarkTheme, type Theme };
