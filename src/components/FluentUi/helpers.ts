/**
 * Fluent UI Helper Utilities
 */

import { React, createRoot, createPortal, flushSync, type Root } from './React';
import { FluentProvider, adoptHostTheme, defaultTheme, type Theme } from './Provider';
import { createDOMRenderer, RendererProvider, useFocusVisible } from '@fluentui/react-components';
import { getTargetDocument } from '../../utils/dom';
import { UILIB } from '../Logger/Logger';

// React restarts useId in every root, so without a prefix every FluentProvider in every
// uiLib root gets the same id and shares one theme <style> tag. When any root unmounts it
// empties that tag and the other roots lose their theme tokens (no borders, colours or
// spacing). A per-load random part keeps prefixes unique when uiLib is loaded in several
// frames that render into the same document.
const ROOT_PREFIX = `uilib${Math.random().toString(36).slice(2, 8)}`;
let rootCount = 0;

/** Creates a React root whose useId values can't collide with any other root's. */
export function createUiLibRoot(container: Element | DocumentFragment): Root {
  rootCount += 1;
  return createRoot(container, { identifierPrefix: `${ROOT_PREFIX}x${rootCount}` });
}

/**
 * Cache for DOM renderers by document
 * This ensures all FluentProviders targeting the same document share the same style renderer
 */
const rendererCache = new WeakMap<Document, ReturnType<typeof createDOMRenderer>>();

/**
 * Marker ID used to detect if our Griffel style injection is still in the DOM.
 * D365 UCI SPA navigation can tear down/rebuild the <head>, removing Griffel's
 * injected <style> elements while keeping the cached renderer object alive.
 * This sentinel lets us detect that scenario and create a fresh renderer.
 */
const GRIFFEL_SENTINEL_ID = 'uilib-griffel-sentinel';

/**
 * Get or create a shared Griffel renderer for a specific document.
 * Includes staleness detection: if our sentinel marker is missing from the
 * document head, the previously cached renderer's styles were removed
 * (e.g., by D365 SPA navigation) and we need a fresh one.
 */
function getSharedRenderer(targetDocument: Document): ReturnType<typeof createDOMRenderer> {
  let renderer = rendererCache.get(targetDocument);

  // Check if cached renderer's styles are still in the DOM
  if (renderer) {
    const sentinel = targetDocument.getElementById(GRIFFEL_SENTINEL_ID);
    if (!sentinel) {
      // Sentinel was removed — D365 navigation likely cleared the head.
      // Discard cached renderer so a fresh one re-injects all styles.
      rendererCache.delete(targetDocument);
      renderer = undefined;
    }
  }

  if (!renderer) {
    renderer = createDOMRenderer(targetDocument);
    rendererCache.set(targetDocument, renderer);

    // Plant a sentinel element so we can detect if D365 removes our styles later
    if (!targetDocument.getElementById(GRIFFEL_SENTINEL_ID)) {
      const sentinel = targetDocument.createElement('meta');
      sentinel.id = GRIFFEL_SENTINEL_ID;
      sentinel.setAttribute('name', 'uilib-griffel');
      sentinel.setAttribute('content', 'active');
      targetDocument.head.appendChild(sentinel);
    }
  }

  return renderer;
}

/**
 * Reset the Griffel renderer cache for a document.
 * Called by init() on each D365 form load to ensure CSS-in-JS state is valid.
 * If the sentinel is missing (indicating D365 navigation cleared our styles),
 * this forces re-creation on the next mountFluentComponent call.
 */
export function resetRendererIfStale(targetDocument?: Document): void {
  const doc = targetDocument || getTargetDocument();
  const sentinel = doc.getElementById(GRIFFEL_SENTINEL_ID);
  if (!sentinel && rendererCache.has(doc)) {
    rendererCache.delete(doc);
  }
}

/**
 * Helper function to create a FluentProvider wrapper
 * Uses targetDocument and a shared RendererProvider to ensure styles are injected
 * into the correct document (critical for D365 iframe scenarios where Modal
 * renders to window.top.document but components are mounted separately)
 */
export function createFluentProvider(
  children: React.ReactElement,
  theme: Theme = defaultTheme,
  targetDocument?: Document,
  providerStyle?: React.CSSProperties,
  providerRef?: React.Ref<HTMLDivElement>
): React.ReactElement {
  const doc = targetDocument || getTargetDocument();
  // Take the host's own token values before the first uiLib provider renders
  adoptHostTheme(doc);
  const renderer = getSharedRenderer(doc);

  // Wrap with RendererProvider first, then FluentProvider
  // Both need targetDocument - RendererProvider for style injection, FluentProvider for portals
  // See: https://griffel.js.org/react/api/create-dom-renderer/
  // providerStyle is forwarded to FluentProvider's root div, which lets callers
  // make the provider participate in a parent flex layout (e.g. table fields
  // that need the provider div to be flex:1 / min-height:0 so the inner DataGrid
  // can compute a bounded height and scroll instead of overflowing).
  const fluentProviderElement = React.createElement(FluentProvider, {
    theme,
    targetDocument: doc,
    style: providerStyle,
    ref: providerRef
  }, children);

  return React.createElement(
    RendererProvider,
    { renderer, targetDocument: doc, children: fluentProviderElement }
  );
}

/**
 * Dynamics 365 creates its own, older tabster core on window.__tabsterInstance
 * before this library loads. Fluent's tabster reuses that core, and its
 * getModalizer/getRestorer/getMover/getGroupper/getDeloser register handlers in
 * core.attrHandlers, which the older core does not have. The first component
 * that needs one of them (a date picker, for example) then throws while
 * rendering. Giving the older core an empty map lets those calls succeed; the
 * older core keeps processing tabster attributes its own way, as it does once
 * the APIs exist.
 */
export function ensureTabsterCompat(targetDocument?: Document | null): void {
  const win = (targetDocument?.defaultView ?? undefined) as (Window & { __tabsterInstance?: { attrHandlers?: unknown } }) | undefined;
  const core = win?.__tabsterInstance;
  if (core && typeof core === 'object' && !(core.attrHandlers instanceof Map)) {
    try {
      core.attrHandlers = new Map();
    } catch {
      // A frozen or proxied core: leave it alone.
    }
  }
}

/**
 * Helper function to mount a React component with FluentProvider
 * Automatically targets the correct document for D365 compatibility
 */
export function mountFluentComponent(
  container: HTMLElement,
  component: React.ReactElement,
  theme: Theme = defaultTheme,
  providerStyle?: React.CSSProperties
): Root {
  const root = createUiLibRoot(container);
  // Get the owner document of the container to ensure styles go to the same document
  const targetDoc = container.ownerDocument || getTargetDocument();
  ensureTabsterCompat(targetDoc);

  // Ensure Griffel renderer is ready before rendering
  // This prevents race conditions where components render before CSS is injected
  getSharedRenderer(targetDoc);

  // Use flushSync to force synchronous DOM updates - critical for cross-document rendering
  flushSync(() => {
    root.render(createFluentProvider(component, theme, targetDoc, providerStyle));
  });
  
  // Force a reflow to ensure styles are applied before returning
  // This is critical for preventing unstyled button flashes
  if (container.offsetHeight !== undefined) {
    // Reading offsetHeight triggers layout/reflow
  }
  
  return root;
}

/**
 * Helper to unmount a React component
 */
export function unmountFluentComponent(root: Root): void {
  root.unmount();
}

/**
 * A handle for one component mounted through a FluentPortalHost.
 * It has the same render/unmount shape as a React Root.
 */
export interface FluentPortalHandle {
  render(component: React.ReactElement): void;
  unmount(): void;
}

/**
 * One React root and one FluentProvider that render any number of components
 * into separate DOM containers through portals.
 */
export interface FluentPortalHost {
  readonly theme: Theme;
  mount(
    container: HTMLElement,
    component: React.ReactElement,
    providerStyle?: React.CSSProperties
  ): FluentPortalHandle;
  unmount(): void;
}

interface PortalEntry {
  key: number;
  container: HTMLElement;
  component: React.ReactElement;
  providerStyle?: React.CSSProperties;
}

interface PortalSlotProps {
  entry: PortalEntry;
  className: string;
  dir: string;
  targetDocument: Document;
}

/**
 * Keeps an error in one mounted component inside its own container, so the
 * other components sharing the portal host keep rendering.
 */
class PortalErrorBoundary extends React.Component<{ component: React.ReactElement }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error(...UILIB, 'A component failed to render', error);
  }
  componentDidUpdate(prev: { component: React.ReactElement }) {
    if (this.state.failed && prev.component !== this.props.component) this.setState({ failed: false });
  }
  render() {
    return this.state.failed ? null : this.props.component;
  }
}

/**
 * Renders one portal. The wrapper div copies the host FluentProvider's classes,
 * so the content gets the same theme variables and typography as a FluentProvider
 * of its own, without inserting another theme <style> tag. Each wrapper is also
 * a focus-visible scope, as a FluentProvider root is.
 */
const PortalSlot = React.memo(function PortalSlot({ entry, className, dir, targetDocument }: PortalSlotProps) {
  const focusVisibleRef = useFocusVisible<HTMLDivElement>({ targetDocument });
  return createPortal(
    React.createElement('div', { ref: focusVisibleRef, className, dir, style: entry.providerStyle },
      React.createElement(PortalErrorBoundary, { component: entry.component })),
    entry.container
  );
});

/**
 * Create a portal host: one React root and one FluentProvider for a group of
 * components (for example every field of a modal) instead of a root and a
 * FluentProvider each. Every FluentProvider inserts a <style> tag with the whole
 * theme (about 460 CSS variables), so one provider per group saves that per field.
 *
 * mount() renders synchronously, as mountFluentComponent does, so the component's
 * DOM exists when it returns. Like a new React root, it clears the container first.
 */
export function createFluentPortalHost(
  targetDocument: Document,
  theme: Theme = defaultTheme
): FluentPortalHost {
  ensureTabsterCompat(targetDocument);
  const hostElement = targetDocument.createElement('div');
  const root = createUiLibRoot(hostElement);
  const providerRef = React.createRef<HTMLDivElement>();
  let entries: PortalEntry[] = [];
  let setEntries: ((next: PortalEntry[]) => void) | null = null;
  let nextKey = 0;
  let disposed = false;

  const Host = () => {
    const [list, setList] = React.useState(entries);
    setEntries = setList;
    // The provider div has rendered before any entry is added, so its classes are known.
    const provider = providerRef.current;
    const className = provider?.className || '';
    const dir = provider?.getAttribute('dir') || 'ltr';
    return React.createElement(
      React.Fragment,
      null,
      list.map(entry =>
        React.createElement(PortalSlot, { key: entry.key, entry, className, dir, targetDocument })
      )
    );
  };

  flushSync(() => {
    root.render(createFluentProvider(React.createElement(Host), theme, targetDocument, { display: 'none' }, providerRef));
  });

  const update = (next: PortalEntry[]) => {
    entries = next;
    if (disposed || !setEntries) return;
    const set = setEntries;
    flushSync(() => set(next));
  };

  return {
    theme,
    mount(container, component, providerStyle) {
      if (disposed) {
        throw new Error('FluentPortalHost has been unmounted');
      }
      // A new React root clears its container on first render; do the same.
      container.replaceChildren();
      let entry: PortalEntry = { key: nextKey++, container, component, providerStyle };
      update([...entries, entry]);
      return {
        render(nextComponent) {
          const replacement = { ...entry, component: nextComponent };
          update(entries.map(e => (e === entry ? replacement : e)));
          entry = replacement;
        },
        unmount() {
          update(entries.filter(e => e !== entry));
        }
      };
    },
    unmount() {
      if (disposed) return;
      disposed = true;
      entries = [];
      root.unmount();
    }
  };
}
