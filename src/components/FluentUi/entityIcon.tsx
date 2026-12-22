/**
 * Table icons for lookups, drawn the way Dynamics draws them.
 *
 * A native lookup shows the table's icon on the selected record and on every
 * result. Dynamics draws it in one of three ways, and uiLib uses the same one:
 *
 * 1. A custom table with its own vector icon: that SVG web resource.
 * 2. A standard table: a glyph of the page's "Dyn CRM Symbol" font, chosen by
 *    `crmSymbolFont entity-symbol <Name>`. The name is not consistent: it is the
 *    schema name for some tables (`PriceLevel`) and the logical name with a
 *    capital for others (`Systemuser`, `Salesorder`), so both are tried.
 * 3. Any other table: the generic glyph, `symbolFont CustomEntity-symbol`.
 *
 * The glyphs come from Dynamics' own stylesheet, which is on the page uiLib
 * renders into. Where it is not (the harness, a page outside Dynamics), a
 * Fluent icon of the same meaning is used instead.
 */

import React from 'react';
import {
  BoxRegular,
  BuildingRegular,
  DocumentTextRegular,
  MoneyRegular,
  PeopleRegular,
  PersonRegular,
  PersonStarRegular,
  ReceiptRegular,
  TableRegular,
} from '@fluentui/react-icons';

export interface EntityIconSource {
  /** The table's logical name, e.g. `account` */
  logicalName: string;
  /** The table's schema name, e.g. `Account`, which names its symbol-font glyph */
  schemaName?: string | null;
  /** A custom table's vector icon: the name of an SVG web resource */
  iconVectorName?: string | null;
  /** The organisation's URL, for the web resource */
  clientUrl?: string | null;
}

const ruleCache = new WeakMap<Document, Map<string, boolean>>();

/**
 * Whether the page has a glyph for `className`: its `::before` has content.
 * Measured on a throwaway element, once per class per document.
 */
function hasGlyph(doc: Document, className: string): boolean {
  let cache = ruleCache.get(doc);
  if (!cache) {
    cache = new Map();
    ruleCache.set(doc, cache);
  }
  const known = cache.get(className);
  if (known !== undefined) return known;

  let found = false;
  const view = doc.defaultView;
  if (view && doc.body) {
    const probe = doc.createElement('span');
    probe.className = className;
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    doc.body.appendChild(probe);
    const content = view.getComputedStyle(probe, '::before').content;
    found = !!content && content !== 'none' && content !== 'normal' && content !== '""';
    probe.remove();
  }
  cache.set(className, found);
  return found;
}

/** Fluent stand-ins for common tables, used only where Dynamics' glyphs are not on the page */
const FALLBACK: Record<string, React.ComponentType> = {
  account: BuildingRegular,
  contact: PersonRegular,
  systemuser: PersonRegular,
  lead: PersonStarRegular,
  team: PeopleRegular,
  opportunity: MoneyRegular,
  quote: DocumentTextRegular,
  salesorder: ReceiptRegular,
  invoice: ReceiptRegular,
  product: BoxRegular,
};

const glyphStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '14px',
  lineHeight: 1,
};

/**
 * The icon for a table, as an element ready for a lookup's `entityIcon` and its
 * options' `icon`. Always returns something: the generic glyph or icon at worst.
 */
export function resolveEntityIcon(doc: Document, source: EntityIconSource): React.ReactElement {
  if (source.iconVectorName) {
    const base = (source.clientUrl ?? '').replace(/\/$/, '');
    return (
      <img
        src={`${base}/WebResources/${source.iconVectorName}`}
        alt=""
        aria-hidden
        style={{ width: '16px', height: '16px', objectFit: 'contain' }}
      />
    );
  }

  const capitalised = source.logicalName.charAt(0).toUpperCase() + source.logicalName.slice(1);
  const names = Array.from(new Set([source.schemaName, capitalised].filter(Boolean) as string[]));
  for (const name of names) {
    const standard = `crmSymbolFont entity-symbol ${name}`;
    if (hasGlyph(doc, standard)) return <span className={standard} style={glyphStyle} aria-hidden />;
  }

  const custom = 'symbolFont CustomEntity-symbol';
  // A standard table the font has no glyph for gets the Fluent stand-in first
  const Fallback = FALLBACK[source.logicalName];
  if (!Fallback && hasGlyph(doc, custom)) return <span className={custom} style={glyphStyle} aria-hidden />;

  const Icon = Fallback ?? TableRegular;
  return <Icon aria-hidden />;
}

/**
 * Tables whose records native lookups show as a person's initials rather than
 * the table's glyph, as the Owner and Estimator fields do.
 */
export const PERSONA_TABLES = new Set(['systemuser']);
