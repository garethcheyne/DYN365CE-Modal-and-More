# Field Types Reference

Every field type supported by `uiLib.Modal`, with full configuration, examples, and the value shape returned by `getFieldValue()`.

---

## Common Properties (All Field Types)

```typescript
{
  id: string;                         // Required — unique identifier
  label?: string;                     // Display label
  type?: string;                      // Field type (see sections below)
  value?: any;                        // Initial value
  placeholder?: string;               // Hint text
  tooltip?: string;                   // Tooltip on hover
  disabled?: boolean;                 // Disable field (default: false)
  readOnly?: boolean;                 // Read-only mode (default: false)
  required?: boolean;                 // Required validation (default: false)
  labelPosition?: 'left' | 'top';    // Label placement
  orientation?: 'horizontal' | 'vertical';  // Field layout
  visibleWhen?: VisibilityCondition;  // Show/hide based on another field
  requiredWhen?: RequiredCondition;   // Conditionally required
  onChange?: (value: any) => void;    // Called when value changes
  validation?: ValidationConfig;      // Custom validation rules
  extraAttributes?: Record<string, string | number>;  // Pass-through HTML attributes
}
```

---

## Text Input (`type: 'text'`)

Standard single-line text input.

```javascript
{ id: 'name', type: 'text', label: 'Full Name', required: true, placeholder: 'Enter name...' }
```

**Value type:** `string`

---

## Email (`type: 'email'`)

Email input. The format is checked as the user types (`name@domain.tld`); an
invalid address shows "Please enter a valid email address" and keeps buttons with
`requiresValidation: true` disabled. `type: 'tel'` (at least 7 digits) and
`type: 'url'` are checked the same way.

```javascript
{ id: 'email', type: 'email', label: 'Email', placeholder: 'user@example.com', required: true }
```

**Value type:** `string`

---

## Telephone (`type: 'tel'`)

Phone number input. Shows numeric keyboard on mobile/touch devices.

```javascript
{ id: 'phone', type: 'tel', label: 'Phone', placeholder: '+1 (555) 123-4567' }
```

**Value type:** `string`

---

## Password (`type: 'password'`)

Masked character input.

```javascript
{ id: 'password', type: 'password', label: 'Password', required: true }
```

**Value type:** `string`

---

## URL (`type: 'url'`)

URL input with browser-level validation hint.

```javascript
{ id: 'website', type: 'url', label: 'Website', placeholder: 'https://example.com' }
```

**Value type:** `string`

---

## Search (`type: 'search'`)

Search input with built-in clear button.

```javascript
{ id: 'search', type: 'search', label: 'Search', placeholder: 'Search records...' }
```

**Value type:** `string`

---

## Number (`type: 'number'`)

Numeric input with increment/decrement buttons.

```javascript
{ id: 'quantity', type: 'number', label: 'Quantity', value: 1,
  extraAttributes: { min: 1, max: 100, step: 1 } }
```

**Value type:** `number`

---

## Textarea (`type: 'textarea'`)

Multi-line text input.

```javascript
{ id: 'notes', type: 'textarea', label: 'Notes', rows: 5, placeholder: 'Enter details...' }
```

**Value type:** `string`  
**Extra properties:** `rows` (number of visible text lines)

---

## Date (`type: 'date'`)

Fluent UI DatePicker. Inside Dynamics 365 it follows the user's date settings:
the short date format (for example `d/MM/yyyy`), the first day of the week, and
month and day names. Outside D365 it uses the browser locale.

```javascript
{ id: 'startDate', type: 'date', label: 'Start Date', value: new Date() }

// Choose the display format per field
{ id: 'installDate', type: 'date', label: 'Install date',
  dateFormat: 'dd MMM yyyy',      // 05 Jan 2027
  firstDayOfWeek: 1,              // Monday (0 = Sunday ... 6 = Saturday)
  allowTextInput: true,           // let users type "15/3/2027" or "15 March 2027"
  startDate: new Date(),          // earliest selectable date
  value: '2027-01-05' }           // a Date, or 'yyyy-MM-dd' (taken as a local date)
```

`dateFormat` tokens (the .NET tokens D365 uses): `d` `dd` (day), `ddd` `dddd` (day
name), `M` `MM` (month), `MMM` `MMMM` (month name), `yy` `yyyy` (year), and
`'quoted text'`. `'short'` (default) and `'long'` use the user's D365 short and
long date formats. With a numeric format the placeholder shows the format, as
D365 does.

**Value type:** `Date | null` (local midnight of the chosen day)
**Extra properties:** `dateFormat`, `firstDayOfWeek`, `allowTextInput`, `startDate`, `endDate`

---

## Select / Dropdown (`type: 'select'`)

Dropdown selector with optional badge display mode.

### Simple string options

```javascript
{ id: 'status', type: 'select', label: 'Status',
  options: ['Draft', 'Active', 'Inactive'] }
```

### Label/value object options

The label is shown; the value is what `getFieldValues()`, `onChange` and
`visibleWhen` see. `value` and `setFieldValue()` accept the value or the label.

```javascript
{ id: 'priority', type: 'select', label: 'Priority',
  options: [
    { label: 'High', value: '1' },
    { label: 'Medium', value: '2' },
    { label: 'Low', value: '3' }
  ] }
```

### Badge display mode (pill-style buttons)

```javascript
{ id: 'priority', type: 'select', label: 'Priority',
  displayMode: 'badges',
  options: ['Low', 'Medium', 'High', 'Critical'],
  value: 'Medium' }
```

### D365 Option Set auto-fetch

```javascript
{ id: 'industrycode', type: 'select',
  optionSet: {
    entityName: 'account',
    attributeName: 'industrycode',
    includeNull: true,    // Include blank option
    sortByLabel: true     // Sort alphabetically
  } }
```

**Value type:** `string`  
### Multiple selection

```javascript
{ id: 'groups', type: 'select', label: 'Groups', multiSelect: true,
  options: [{ label: 'Kitchen', value: 'k' }, { label: 'Laundry', value: 'l' }],
  value: ['k'] }                       // returns ['k', 'l'] etc.

// Works with badges too: each badge toggles
{ id: 'rooms', type: 'select', label: 'Rooms', multiSelect: true, displayMode: 'badges',
  options: ['Kitchen', 'Laundry', 'Outdoor'] }
```

**Value type:** `string` (the option value; option set values as strings, e.g. `'2'`), or `string[]` with `multiSelect`  
**Display modes:** `'dropdown'` (default), `'badges'`  
**Extra properties:** `options`, `displayMode`, `optionSet`, `multiSelect`

---

## Checkbox (`type: 'checkbox'`)

Boolean checkbox in D365 native style.

```javascript
{ id: 'acceptTerms', type: 'checkbox', label: 'I accept the terms', value: false }
```

A **required** checkbox must be ticked: until it is, buttons with
`requiresValidation: true` stay disabled. Use it for confirmations.

**Value type:** `boolean`

---

## Switch (`type: 'switch'`)

Modern toggle switch.

```javascript
{ id: 'active', type: 'switch', label: 'Active', value: true }
```

**Value type:** `boolean`

---

## Range / Slider (`type: 'range'`)

Horizontal slider control.

```javascript
{ id: 'rating', type: 'range', label: 'Rating', value: 50,
  showValue: true,    // Display current value next to slider
  extraAttributes: { min: 0, max: 100, step: 5 } }
```

**Value type:** `number`  
**Extra properties:** `showValue`, `extraAttributes: { min, max, step }`

---

## Lookup — Inline Dropdown (`type: 'lookup'`)

D365-style record search and select dropdown.

### Basic lookup

```javascript
{ id: 'accountLookup', type: 'lookup', label: 'Account',
  entityName: 'account',
  lookupColumns: ['name', 'accountnumber'],
  filters: 'statecode eq 0',
  placeholder: 'Search accounts...',
  required: true }
```

### Lookup with labeled columns

```javascript
{ id: 'addressLookup', type: 'lookup', label: 'Address',
  entityName: 'customeraddress',
  lookupColumns: [
    { attribute: 'line1', label: 'Address' },
    { attribute: 'city', label: 'City' },
    { attribute: 'postalcode', label: 'Postal Code' }
  ],
  placeholder: 'Search addresses...' }
```

### Pre-fill from D365 form field

```javascript
// D365 lookup values are natively supported
const ownerLookup = formContext.getAttribute('ownerid')?.getValue();

{ id: 'salesperson', type: 'lookup',
  entityName: 'systemuser',
  lookupColumns: ['fullname', 'internalemailaddress'],
  value: ownerLookup }  // Accepts D365 array format directly

// Also works with setFieldValue at runtime
modal.setFieldValue('salesperson', formContext.getAttribute('ownerid')?.getValue());
```

**Value type:** `{ id: string, name: string, subtitle?: string, entityType: string, record?: any } | null`

**Extra properties:**
- `entityName` — entity logical name
- `entityDisplayName` — display name override (auto-fetched from D365 metadata if omitted)
- `lookupColumns` — `string[]` or `{ attribute, label?, visible? }[]`
- `filters` — OData filter string or FetchXML fragment
- `newRecord` — footer **+ New** (off by default). `true` opens the table's quick create form and selects the saved record; `{ label, onClick }` sets the label and/or replaces the action
- `advancedLookup` — footer **Advanced** (off by default; `true` to show it): opens the full lookup dialog (`uiLib.Lookup`). Not shown when `filters` is FetchXML, which the dialog cannot apply

**Column display behavior:**
- String format (`['name', 'city']`): shows values only
- Object with label (`[{ attribute: 'name', label: 'Name' }]`): shows "Label: value"
- First column = primary text (regular, 14px); second column = subtitle (gray, 12px)
- The typed search text is shown in **bold** in both, as in Dynamics
- Columns with `visible: false` appear when the row's chevron is expanded

### Lookup header and footer

The dropdown matches a native Dynamics lookup:

- **No header.** A single-table lookup in Dynamics has none, so the inline lookup shows none.
- **Footer:** **+ New** on the left (with `newRecord`) and an underlined **Advanced** on the right (with `advancedLookup: true`), above a full-width divider. There is no result count, and no footer when neither is on.
- With no matches it says "No records found." ("No records found. Create a new record." when New is on).

```javascript
{
  id: 'endCustomer', type: 'lookup', label: 'End customer',
  entityName: 'contact',
  lookupColumns: [
    { attribute: 'fullname', label: 'Name' },
    { attribute: 'emailaddress1', label: 'Email' }
  ],
  filters: 'statecode eq 0',
  newRecord: { label: 'New Contact' },  // or true for "New"; omit for no New
  advancedLookup: true                  // show Advanced; omit for no Advanced
}
```

**New:** with `newRecord: true` (or only a `label`), uiLib opens `Xrm.Navigation.openForm({ entityName, useQuickCreateForm: true })` and selects the saved record. To do something else, give `onClick(searchText)`; return the record to select (`{ id, name, entityType }`), or nothing to leave the value as it is:

```javascript
newRecord: {
  label: 'New Contact',
  onClick: async (searchText) => {
    const result = await Xrm.Navigation.openForm({
      entityName: 'contact', useQuickCreateForm: true
    }, { lastname: searchText });
    const ref = result?.savedEntityReference?.[0];
    return ref ? { id: ref.id, name: ref.name, entityType: 'contact' } : null;
  }
}
```

**Advanced:** opens `uiLib.Lookup` titled "Look up <entityDisplayName or label>", with the field's `lookupColumns` as its columns (each `label` becomes the column header), its OData `filters`, and the typed text as the search. The chosen record fills the field.

Either action closes the dropdown first, and the selection fires the field's `onChange` as a normal pick does.

**Loading:** the lookup queries D365 the first time its dropdown opens (not when the modal opens), and then on typing (300 ms after the last key). If a query fails inside D365 it shows no records and logs an error; sample records appear only outside D365 (local pages without `Xrm`).

**Polymorphic lookups (Account OR Contact):**

The inline lookup supports ONE entity at a time. For multi-entity (Customer-type) lookups, use conditional visibility:

```javascript
[
  { id: 'customerType', type: 'select', options: ['Account', 'Contact'] },
  { id: 'accountLookup', type: 'lookup', entityName: 'account',
    visibleWhen: { field: 'customerType', operator: 'equals', value: 'Account' } },
  { id: 'contactLookup', type: 'lookup', entityName: 'contact',
    visibleWhen: { field: 'customerType', operator: 'equals', value: 'Contact' } }
]
```

---

## Lookup — Modal Dialog (`uiLib.Lookup`)

Full-screen lookup modal with search, table, pagination, and optional preFilters.

The Lookup uses the same `TableColumn` shape as `type: 'table'` fields for column configuration. Columns are defined via the `tableColumns` property.

```javascript
new uiLib.Lookup({
  entity: 'account',
  tableColumns: [
    { id: 'name', header: 'Account', sortable: true, elastic: true },
    { id: 'telephone1', header: 'Phone', width: '150px' },
    { id: 'emailaddress1', header: 'Email', minWidth: '200px' }
  ],
  filters: 'statecode eq 0',
  multiSelect: true,
  onSelect: (records) => console.debug(records)
}).show();
```

### Additional Lookup properties

- `message` — informational text displayed above the results table.
- `content` — custom HTML content area above the results table.
- Viewport-relative sizing — `width` and `height` accept `%`, `vw`, and `vh` units (e.g. `width: '80vw'`, `height: '70vh'`).
- Column resizing — users can drag column borders to resize columns at runtime.

### Column configuration with `tableColumns`

Columns are defined using the `TableColumn` interface (shared with `type: 'table'` fields):

```typescript
interface TableColumn {
    id: string;              // Attribute / field logical name
    header: string;          // Column header text
    visible?: boolean;       // Show/hide column (default: true)
    sortable?: boolean;      // Allow sorting on this column
    width?: string;          // Fixed width (e.g. '150px')
    minWidth?: string;       // Flexible floor (e.g. '100px')
    elastic?: boolean;       // Absorbs all remaining space (one per table)
    align?: 'left' | 'center' | 'right';
    format?: TableColumnFormat;
}

type TableColumnFormat =
  | 'currency' | 'percent' | 'number' | 'decimal' | 'integer'
  | 'date' | 'datetime'
  | 'boolean' | 'boolean-check'
  | 'badge' | 'text';
```

### Column format types

By default `Lookup` auto-formats each column from D365 entity metadata --
`Money` renders as colored currency, `Boolean` as a Switch, `Picklist` as a
badge, etc. Use `format` on a `TableColumn` to **override** the format on a
per-column basis when the metadata is missing/wrong, or when you want a
`Decimal` field shown as currency or percent, or a Boolean shown as a check icon.

```javascript
new uiLib.Lookup({
  entity: 'product',
  tableColumns: [
    { id: 'name', header: 'Product Name', sortable: true, elastic: true },
    { id: 'contoso_fx_basecostex', header: 'Base Cost Ex', format: 'currency', width: '140px' },
    { id: 'contoso_localcorerange', header: 'Core Range', format: 'percent', width: '120px' },
    { id: 'contoso_corestocked', header: 'Core Stocked', format: 'boolean-check', width: '120px', align: 'center' }
  ],
  onSelect: (records) => console.debug(records)
});
```

**Available `TableColumn.format` values:**

| Value            | Render                                                                                                  |
|------------------|---------------------------------------------------------------------------------------------------------|
| `currency`       | `$1,234.56` with thousands separator; green if positive, red if negative, grey if zero; right-aligned   |
| `percent`        | `25.00%` -- auto-detects fraction (`0.25 -> 25%`) vs whole (`25 -> 25%`); green/red; right-aligned       |
| `number`         | locale-formatted number with thousands separator, right-aligned                                         |
| `decimal`        | 2-decimal locale-formatted number, right-aligned                                                        |
| `integer`        | rounded locale-formatted integer, right-aligned                                                         |
| `date`           | date only                                                                                               |
| `datetime`       | date + time                                                                                             |
| `boolean`        | disabled Fluent Switch (default for `Boolean` attributes)                                               |
| `boolean-check`  | Fluent Checkmark icon when true, Subtract icon when false                                               |
| `badge`          | pill/badge wrapper around the text                                                                      |
| `text`           | raw string, skips D365 `FormattedValue` annotation                                                      |

> `currency` is hard-coded `USD` because the forced path has no transaction-currency
> context. Real `Money` attributes (no override) keep using D365's per-row
> `FormattedValue` annotation, so they show the user's regional currency.

### PreFilters

Add dropdown / lookup filters in a horizontal row between the search box and the results table. Data is re-fetched server-side when a filter value changes.

```javascript
new uiLib.Lookup({
  entity: 'opportunity',
  tableColumns: [
    { id: 'name', header: 'Opportunity', sortable: true, elastic: true },
    { id: 'estimatedvalue', header: 'Est. Value', format: 'currency', align: 'right', width: '140px' }
  ],
  preFilters: [
    // Option set — auto-populated from D365 metadata
    { type: 'optionset', attribute: 'statecode', label: 'Status' },
    // Static dropdown
    { type: 'select', attribute: 'prioritycode', label: 'Priority',
      options: [{ label: 'High', value: '1' }, { label: 'Normal', value: '2' }] },
    // Lookup — filter by related record
    { type: 'lookup', attribute: 'parentaccountid', label: 'Account',
      entityName: 'account', lookupColumns: ['name'] }
  ],
  onSelect: (records) => console.debug(records)
}).show();
```

**PreFilter types:**
| Type | Description | Key Properties |
|------|-------------|----------------|
| `optionset` | Auto-populated from D365 metadata | `attribute`, `label`, `includeAll`, `defaultValue` |
| `select` | Static dropdown with manual options | `attribute`, `label`, `options`, `includeAll`, `defaultValue` |
| `lookup` | Related record picker | `attribute`, `label`, `entityName`, `lookupColumns`, `filters` |

---

## Table / Data Grid (`type: 'table'`)

Sortable, filterable, selectable data grid.

```javascript
{ id: 'productsTable', type: 'table', label: 'Products',
  tableColumns: [
    { id: 'name', header: 'Product', visible: true, sortable: true, elastic: true },
    { id: 'price', header: 'Price', visible: true, sortable: true, width: '120px',
      align: 'right', format: 'currency' },
    { id: 'margin', header: 'Margin', visible: true, width: '100px', format: 'percent' }
  ],
  data: [
    { id: 1, name: 'Product A', price: 1299.99, margin: 0.32 },
    { id: 2, name: 'Product B', price: 899.50, margin: 0.45 }
  ],
  selectionMode: 'multiple',
  onRowSelect: (selectedRows) => console.debug(selectedRows),
  onRowDoubleClick: (row) => console.debug('Double-clicked:', row),
  isRowSelectable: (row) => row.price > 0 }
```

**Value type:** Use `onRowSelect` callback -- not `getFieldValue`.

**`TableColumn` properties:**

```typescript
interface TableColumn {
    id: string;              // Field / property name in data rows
    header: string;          // Column header text
    visible?: boolean;       // Show/hide column (default: true)
    sortable?: boolean;      // Allow sorting on this column
    width?: string;          // Fixed width (e.g. '150px')
    minWidth?: string;       // Flexible floor (e.g. '100px')
    elastic?: boolean;       // Absorbs all remaining space (one per table)
    align?: 'left' | 'center' | 'right';
    format?: TableColumnFormat;
}
```

> **`elastic`:** Set `elastic: true` on exactly one column to make it absorb all remaining horizontal space. Other columns keep their `width` or `minWidth`. This avoids empty gaps on wide screens.

**Column resizing:** Users can drag column borders to resize columns at runtime.

**Viewport-relative sizing:** Both `uiLib.Lookup` and Modal `width`/`height` accept viewport-relative units (`%`, `vw`, `vh`) in addition to fixed pixel values.

**Built-in features (no configuration needed):**
- Click column headers to sort
- Right-click header to Filter (Equals, Contains, Greater Than, etc.)
- Right-click header to Group By (a group header checkbox selects every selectable row in the group; the arrow expands or collapses it)
- Right-click header to Show/Hide Columns
- Select All checkbox (respects `isRowSelectable`)
- HTML rendering in cell values (auto-detected)
- Drag column borders to resize

**Dynamic update:**

```javascript
modal.setFieldValue('productsTable', newDataArray);  // Triggers React re-render
```

**Row selectability control:**

```javascript
isRowSelectable: (row) => row.status === 'Active'
// Disabled rows: 50% opacity, grayed checkbox, "not-allowed" cursor
```

**Initial grouping:**

```javascript
{
  id: 'linesTable', type: 'table', selectionMode: 'multiple',
  groupBy: 'category',   // row property to group by when the table first renders
  tableColumns: [
    { id: 'name', header: 'Name' },
    { id: 'category', header: 'Category', visible: false }  // the grouped column can be hidden
  ],
  data: rows
}
```

Groups are sorted A–Z and keep the row order within each group. Users can still change or clear the grouping from the header menu.

**Extra properties:** `tableColumns`, `data`, `selectionMode` (`'none'` | `'single'` | `'multiple'`), `onRowSelect`, `onRowDoubleClick`, `isRowSelectable`, `groupBy`

---

## File Upload (`type: 'file'`)

Drag-and-drop file upload with validation.

```javascript
{ id: 'attachments', type: 'file', label: 'Upload Documents',
  required: true,
  fileUpload: {
    accept: '.pdf,.doc,.docx,.xls,.xlsx',
    maxFiles: 10,
    maxSize: 10485760,       // 10MB per file
    multiple: true,
    showFileList: true,
    dragDropText: 'Drag and drop files here',
    browseText: 'or click to browse',
    onFilesSelected: (files) => console.debug(files.map(f => f.name))
  } }
```

**Value type:** `File[]`

```javascript
const files = modal.getFieldValue('attachments');
files.forEach(file => console.debug(file.name, file.size));
```

---

## Address Lookup (`type: 'addressLookup'`)

Address autocomplete with Google Maps or Azure Maps.

```javascript
{ id: 'address', type: 'addressLookup', label: 'Search Address',
  addressLookup: {
    provider: 'google',           // or 'azure'
    apiKey: 'YOUR_API_KEY',
    placeholder: 'Start typing...',
    componentRestrictions: { country: ['nz', 'au'] },
    fields: {                     // Auto-populate related fields
      street: 'streetField',
      city: 'cityField',
      state: 'stateField',
      postalCode: 'zipField',
      country: 'countryField',
      latitude: 'latField',
      longitude: 'lngField'
    },
    onSelect: (address) => console.debug(address.formattedAddress)
  } }
```

**Value type:** `AddressResult`

```typescript
interface AddressResult {
  formattedAddress: string;
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}
```

---

## Custom (`type: 'custom'`)

Custom HTML or render function.

### HTML string

```javascript
{ id: 'info', type: 'custom', html: '<div style="padding: 10px;"><b>Important:</b> Read carefully.</div>' }
```

### Render function

```javascript
{ id: 'chart', type: 'custom', render: () => {
  const el = document.createElement('canvas');
  el.id = 'myChart';
  return el;
} }
```

**Value type:** N/A — custom fields don't have values.

> **WARNING:** Do NOT use `type: 'html'` (doesn't exist) or `content` property (that's for groups/tabs only).

---

## Group (`type: 'group'`)

Visual grouping container for organizing related fields.

### Simple group

```javascript
{ id: 'personalGroup', type: 'group', label: 'Personal Information',
  content: 'Enter your basic details below.',   // Optional description
  fields: [
    { id: 'firstName', type: 'text', label: 'First Name', required: true },
    { id: 'lastName', type: 'text', label: 'Last Name', required: true }
  ] }
```

### Bordered group (card-style)

```javascript
{ id: 'addressGroup', type: 'group', label: 'Address', border: true,
  fields: [
    { id: 'street', type: 'text', label: 'Street' },
    { id: 'city', type: 'text', label: 'City' }
  ] }
```

### Collapsible group

```javascript
{ id: 'advancedGroup', type: 'group', label: 'Advanced Options',
  border: true, collapsible: true, defaultCollapsed: true,
  fields: [
    { id: 'notes', type: 'textarea', label: 'Notes', rows: 3 }
  ] }
```

**Value type:** N/A — groups are containers. Access child field values via their own IDs.

**Extra properties:** `border`, `collapsible`, `defaultCollapsed`, `content` (description text), `fields` (nested)

**Groups support `visibleWhen`** to hide/show entire sections based on other field values.

---

## Tabs (`asTabs: true`)

Tabbed view — one tab visible at a time.

```javascript
{ id: 'myTabs', asTabs: true,
  fields: [
    {
      id: 'generalTab', label: 'General',
      content: '<p>HTML description for this tab</p>',   // Optional HTML above fields
      fields: [
        { id: 'name', type: 'text', label: 'Name' }
      ]
    },
    {
      id: 'detailsTab', label: 'Details',
      content: '<div>More HTML content</div>',
      fields: [
        { id: 'notes', type: 'textarea', label: 'Notes' }
      ]
    }
  ]
}
```

> **CRITICAL:** There is NO top-level `tabs` property on Modal. Tabs must be defined inside `fields` with `asTabs: true`.

**Tab content:** Use `content` or `html` property for HTML above the fields. Fields are optional.

---

## onChange Callback Value Types

| Field Type | Callback Value |
|------------|---------------|
| `text`, `email`, `tel`, `password`, `url`, `search` | `string` |
| `number` | `number` |
| `textarea` | `string` |
| `date` | `Date \| null` |
| `select` | `string` |
| `checkbox`, `switch` | `boolean` |
| `lookup` | `{ id, name, subtitle, entityType, record } \| null` |
| `file` | `File[]` |
| `addressLookup` | `AddressResult` |
| `range` / slider | `number` |
| `table` | Use `onRowSelect` callback instead |

---

## When to Use Which Container

| Pattern | Use Case | All Visible? |
|---------|----------|-------------|
| **Field Group** (`type: 'group'`) | Visual sections on one form page | Yes |
| **Tabs** (`asTabs: true`) | Alternative views, user picks one | One at a time |
| **Wizard Steps** (`progress.steps`) | Sequential multi-step process | One at a time |
