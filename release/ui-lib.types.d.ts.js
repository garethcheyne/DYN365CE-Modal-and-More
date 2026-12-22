export { QueryBuilder, serializeQueryBuilderState } from 'fluentui-extended';
import { Theme } from '@fluentui/react-components';
export { FluentProvider } from '@fluentui/react-components';

interface ToastOptions {
    title: string;
    message?: string;
    duration?: number;
    sound?: boolean;
}

/**
 * Custom Toast Notification System with slide-out animations
 * Full control over appearance and animations
 */

/**
 * Toast API
 */
declare const Toast: {
    success(titleOrOptions: string | ToastOptions, message?: string, duration?: number): {
        show: () => void;
        close: () => void;
    };
    error(titleOrOptions: string | ToastOptions, message?: string, duration?: number): {
        show: () => void;
        close: () => void;
    };
    warn(titleOrOptions: string | ToastOptions, message?: string, duration?: number): {
        show: () => void;
        close: () => void;
    };
    info(titleOrOptions: string | ToastOptions, message?: string, duration?: number): {
        show: () => void;
        close: () => void;
    };
    default(titleOrOptions: string | ToastOptions, message?: string, duration?: number): {
        show: () => void;
        close: () => void;
    };
};

/**
 * Modal component type definitions
 */
type ModalSize = 'small' | 'medium' | 'large' | 'fullscreen' | 'custom' | {
    width?: number | string;
    height?: number | string;
};
type ModalIcon = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'QUESTION';
type ButtonAlignment = 'left' | 'center' | 'right' | 'space-between';
interface ModalOptions {
    id?: string;
    title: string;
    message?: string;
    content?: string;
    customContent?: HTMLElement;
    icon?: ModalIcon;
    size?: ModalSize;
    width?: number | string;
    height?: number | string;
    padding?: number;
    preventClose?: boolean;
    allowDismiss?: boolean;
    allowEscapeClose?: boolean;
    draggable?: boolean;
    buttonAlignment?: ButtonAlignment;
    autoSave?: boolean;
    autoSaveKey?: string;
    debug?: boolean;
    progress?: ProgressConfig;
    sideCart?: SideCartConfig;
    fields?: FieldConfig[];
    buttons?: ModalButton[];
}
interface ProgressConfig {
    enabled: boolean;
    type?: 'bar' | 'steps-left' | 'steps-right' | 'step';
    currentStep?: number;
    totalSteps?: number;
    steps?: StepConfig[];
    allowStepNavigation?: boolean;
}
interface StepConfig {
    id?: string;
    label?: string;
    name?: string;
    description?: string;
    message?: string;
    content?: string;
    size?: {
        width?: number | string;
        height?: number | string;
    };
    width?: number | string;
    height?: number | string;
    completed?: boolean;
    fields?: FieldConfig[];
    validate?: () => boolean;
}
interface SideCartConfig {
    enabled: boolean;
    attached?: boolean;
    position?: 'left' | 'right';
    width?: number;
    content?: string;
    imageUrl?: string;
    backgroundColor?: string;
}
/**
 * Supported column format types. Used by both Modal `type: 'table'` and
 * `uiLib.Lookup` — a single rendering pipeline in TableFluentUi.
 *
 * Numeric formats render with colour: green (positive), red (negative),
 * grey (zero / null placeholder em-dash).
 */
type TableColumnFormat = 'currency' | 'percent' | 'number' | 'decimal' | 'integer' | 'date' | 'datetime' | 'boolean' | 'boolean-check' | 'badge' | 'text';
interface TableColumn {
    id: string;
    header: string;
    visible?: boolean;
    sortable?: boolean;
    width?: string;
    minWidth?: string;
    elastic?: boolean;
    align?: 'left' | 'center' | 'right';
    format?: TableColumnFormat;
}
interface FieldConfig {
    id: string;
    label?: string;
    labelPosition?: 'left' | 'top';
    orientation?: 'horizontal' | 'vertical';
    type?: 'text' | 'email' | 'number' | 'date' | 'textarea' | 'select' | 'checkbox' | 'switch' | 'lookup' | 'file' | 'addressLookup' | 'table' | 'range' | 'custom' | 'group' | string;
    border?: boolean;
    content?: string;
    collapsible?: boolean;
    defaultCollapsed?: boolean;
    value?: any;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    readOnly?: boolean;
    rows?: number;
    options?: Array<string | {
        label: string;
        value: string;
    }>;
    multiSelect?: boolean;
    displayMode?: 'dropdown' | 'badges';
    optionSet?: {
        entityName: string;
        attributeName: string;
        includeNull?: boolean;
        sortByLabel?: boolean;
    };
    addressLookup?: {
        provider: 'google' | 'azure';
        apiKey?: string;
        onSelect?: (address: AddressResult) => void;
        placeholder?: string;
        componentRestrictions?: {
            country: string | string[];
        };
        fields?: {
            street?: string;
            city?: string;
            state?: string;
            postalCode?: string;
            country?: string;
            latitude?: string;
            longitude?: string;
        };
    };
    fileUpload?: {
        accept?: string;
        maxFiles?: number;
        maxSize?: number;
        multiple?: boolean;
        showFileList?: boolean;
        onFilesSelected?: (files: File[]) => void;
        dragDropText?: string;
        browseText?: string;
    };
    entityName?: string;
    entityDisplayName?: string;
    lookupColumns?: Array<string | {
        attribute: string;
        label?: string;
        visible?: boolean;
    }>;
    filters?: string;
    /**
     * Lookup footer "+ New", as in a native Dynamics lookup. `true` opens the table's
     * quick create form and selects the saved record. An object sets the label and/or
     * replaces the action: `onClick(searchText)` returns the record to select
     * (`{ id, name, entityType }`) or nothing. Off by default.
     */
    newRecord?: boolean | {
        label?: string;
        onClick?: (searchText: string) => any;
    };
    /**
     * Lookup footer "Advanced": opens the full lookup dialog (uiLib.Lookup) with the
     * same table, columns and OData filter. Off by default; not shown for FetchXML filters.
     */
    advancedLookup?: boolean;
    /**
     * Opening the selected record from a lookup field's value, as a native lookup. Default:
     * double-click opens it in a Dynamics dialog over the page, with this dialog hidden until it
     * closes. `target: 'newTab'` opens a new tab and `'sameWindow'` leaves the page (and this
     * dialog). `on: 'click'` opens on a single click. `false` turns it off.
     */
    openRecord?: false | {
        on?: 'doubleClick' | 'click';
        target?: 'dialog' | 'newTab' | 'sameWindow';
    };
    startDate?: Date;
    endDate?: Date;
    dateFormat?: string;
    firstDayOfWeek?: number;
    allowTextInput?: boolean;
    entityTypes?: string[];
    allowMultiSelect?: boolean;
    callback?: (selected: any[]) => void;
    render?: () => HTMLElement;
    html?: string;
    fields?: FieldConfig[];
    asTabs?: boolean;
    divider?: boolean;
    extraAttributes?: Record<string, string | number>;
    showValue?: boolean;
    tooltip?: string;
    validation?: ValidationConfig;
    visibleWhen?: VisibilityCondition;
    requiredWhen?: RequiredCondition;
    onChange?: (value: any) => void;
    tableColumns?: TableColumn[];
    data?: any[];
    selectionMode?: 'none' | 'single' | 'multiple';
    showSelectAll?: boolean;
    onRowSelect?: (selectedRows: any[]) => void;
    onRowDoubleClick?: (row: any) => void;
    isRowSelectable?: (row: any) => boolean;
    groupBy?: string;
}
interface ValidationConfig {
    rules?: ValidationRule[];
    showErrors?: boolean;
}
interface ValidationRule {
    type: 'required' | 'email' | 'minLength' | 'maxLength' | 'pattern' | 'custom';
    value?: any;
    message: string;
    validate?: (value: any) => boolean;
}
interface VisibilityCondition {
    field: string;
    operator?: 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan' | 'truthy' | 'falsy';
    value?: any;
}
type RequiredCondition = VisibilityCondition;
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
interface ModalButtonConfig {
    label: string;
    callback: () => void | false | Promise<void | false>;
    setFocus?: boolean;
    preventClose?: boolean;
    isDestructive?: boolean;
    id?: string;
    requiresValidation?: boolean;
    validateAllSteps?: boolean;
}
declare class ModalButton {
    id: string;
    label: string;
    callback: () => void | false | Promise<void | false>;
    setFocus: boolean;
    preventClose: boolean;
    isDestructive: boolean;
    requiresValidation: boolean;
    validateAllSteps: boolean;
    /** Set by getButton().hide()/show(); kept so a call made before the footer renders still applies. */
    hidden: boolean;
    /** Set by getButton().setDisabled(); kept so a call made before the footer renders still applies. */
    disabled: boolean;
    constructor(labelOrConfig: string | ModalButtonConfig, callback?: () => void | false | Promise<void | false>, setFocus?: boolean, preventClose?: boolean, isDestructive?: boolean, id?: string, requiresValidation?: boolean, validateAllSteps?: boolean);
    private isButtonConfig;
    private validateLabel;
    private validateCallback;
}
interface ModalResponse {
    button: ModalButton;
    data: Record<string, any>;
}
type QueryBuilderDataType = 'string' | 'number' | 'datetime' | 'boolean' | 'optionset' | 'lookup';
interface QueryBuilderOption {
    label: string;
    value: string | number;
}
/** Target entity for lookup fields */
interface QueryBuilderLookupTarget {
    /** Logical name of the target entity (e.g., "contact") */
    entityLogicalName: string;
    /** Entity set name for OData queries (e.g., "contacts") */
    entitySetName?: string;
    /** Display name of the entity (e.g., "Contact") */
    displayName?: string;
    /** Primary name attribute for searching (e.g., "fullname") */
    primaryNameAttribute?: string;
}
interface QueryBuilderField {
    id: string;
    label: string;
    dataType: QueryBuilderDataType;
    options?: QueryBuilderOption[];
    /** Schema name (PascalCase attribute name, e.g., "CreatedOn") */
    schemaName?: string;
    /** Target entities for lookup fields (which entities can be referenced) */
    targets?: QueryBuilderLookupTarget[];
}
/**
 * FetchXML condition operators.
 * Common operators are explicitly listed for IDE autocomplete.
 * Additional FetchXML operators are supported via the string type.
 */
type QueryBuilderOperator = 'eq' | 'ne' | 'gt' | 'ge' | 'lt' | 'le' | 'null' | 'not-null' | 'notnull' | 'contains' | 'not-contain' | 'begins-with' | 'not-begin-with' | 'ends-with' | 'not-end-with' | 'like' | 'not-like' | 'notcontains' | 'startswith' | 'endswith' | 'containsdata' | 'in' | 'not-in' | 'between' | 'not-between' | 'contain-values' | 'not-contain-values' | 'on' | 'on-or-before' | 'on-or-after' | 'not-on' | 'today' | 'yesterday' | 'tomorrow' | 'this-week' | 'last-week' | 'next-week' | 'this-month' | 'last-month' | 'next-month' | 'this-year' | 'last-year' | 'next-year' | 'last-seven-days' | 'next-seven-days' | 'last-x-hours' | 'next-x-hours' | 'last-x-days' | 'next-x-days' | 'last-x-weeks' | 'next-x-weeks' | 'last-x-months' | 'next-x-months' | 'last-x-years' | 'next-x-years' | 'olderthan-x-minutes' | 'olderthan-x-hours' | 'olderthan-x-days' | 'olderthan-x-weeks' | 'olderthan-x-months' | 'olderthan-x-years' | 'this-fiscal-year' | 'this-fiscal-period' | 'last-fiscal-year' | 'last-fiscal-period' | 'next-fiscal-year' | 'next-fiscal-period' | 'last-x-fiscal-years' | 'last-x-fiscal-periods' | 'next-x-fiscal-years' | 'next-x-fiscal-periods' | 'in-fiscal-year' | 'in-fiscal-period' | 'in-fiscal-period-and-year' | 'in-or-before-fiscal-period-and-year' | 'in-or-after-fiscal-period-and-year' | 'eq-userid' | 'ne-userid' | 'eq-userteams' | 'eq-useroruserteams' | 'eq-useroruserhierarchy' | 'eq-useroruserhierarchyandteams' | 'eq-businessid' | 'ne-businessid' | 'eq-userlanguage' | 'above' | 'eq-or-above' | 'under' | 'eq-or-under' | 'not-under' | (string & {});
interface QueryBuilderCondition {
    id: string;
    kind?: 'field' | 'relatedEntity';
    fieldId: string;
    operator: QueryBuilderOperator;
    /** Single value or array of values (for in/not-in operators) */
    value?: string | number | boolean | (string | number)[];
    value2?: string | number | boolean;
    /** Display name for lookup values (the GUID is stored in value) */
    valueDisplayName?: string;
    /** Entity alias when condition references a link-entity */
    entityAlias?: string;
    /** The lookup field ID that creates this relationship */
    relatedEntityName?: string;
    /** The target entity logical name */
    relatedEntityTarget?: string;
    /** Alias for the link-entity */
    relatedEntityAlias?: string;
    /** Nested conditions for related entity (link-entity filter) */
    nestedConditions?: QueryBuilderCondition[];
    /** Logic operator for nested conditions */
    nestedLogic?: 'and' | 'or';
    /** Fields available for the related entity (loaded dynamically) */
    nestedFields?: QueryBuilderField[];
}
interface QueryBuilderGroup {
    id: string;
    logic: 'and' | 'or';
    conditions: QueryBuilderCondition[];
}
interface QueryBuilderState {
    groups: QueryBuilderGroup[];
}
interface QueryBuilderApplyResult {
    state: QueryBuilderState;
    fetchXmlFilter: string;
    fetchXml: string;
    odataFilter: string;
    /** Full OData query URL (e.g., "accounts?$filter=...") - requires entitySetName */
    odataQuery?: string;
}
interface QueryBuilderRelatedEntity {
    /** Unique identifier - typically the lookup field name (e.g., "primarycontactid") */
    id: string;
    /** Display label for the relationship (e.g., "Primary Contact (Contact)") */
    label: string;
    /** The lookup field that creates this relationship */
    lookupField?: string;
    /** The target entity logical name (e.g., "contact") */
    targetEntity?: string;
    /** The target entity set name for OData (e.g., "contacts") */
    targetEntitySetName?: string;
}
interface QueryBuilderLookupOption {
    /** Unique identifier (typically a GUID) */
    key: string;
    /** Display text */
    text: string;
    /** Optional secondary text */
    secondaryText?: string;
}
interface QueryBuilderOpenOptions {
    title?: string;
    entityName: string;
    /** Entity set name for OData queries (e.g., "accounts"). If not provided, will be fetched from Xrm metadata. */
    entitySetName?: string;
    entityDisplayName?: string;
    fields?: QueryBuilderField[];
    /** Related entities for filtering. If not provided, will be auto-detected from lookup fields. */
    relatedEntities?: QueryBuilderRelatedEntity[];
    /** Initial query state object */
    initialState?: QueryBuilderState;
    /** Initial FetchXML string - will be parsed to populate the query builder */
    initialFetchXml?: string;
    defaultState?: QueryBuilderState;
    allowGroups?: boolean;
    allowRelatedEntity?: boolean;
    showODataPreview?: boolean;
    showFetchXmlPreview?: boolean;
    showResetToDefaultButton?: boolean;
    showDownloadFetchXmlButton?: boolean;
    showUploadFetchXmlButton?: boolean;
    showDeleteAllFiltersButton?: boolean;
    showValidateButton?: boolean;
    showDataSourceToggle?: boolean;
    liveDataLabel?: string;
    retainedDataLabel?: string;
    changeToRetainedDataLabel?: string;
    changeToLiveDataLabel?: string;
    initialDataSource?: 'live' | 'retained';
    width?: number;
    height?: number;
    applyButtonText?: string;
    cancelButtonText?: string;
    onApply?: (result: QueryBuilderApplyResult) => void | Promise<void>;
    onCancel?: () => void;
    onResetToDefault?: (state: QueryBuilderState) => void;
    onDeleteAllFilters?: () => void;
    onDataSourceChange?: (source: 'live' | 'retained') => void;
    onStateChange?: (state: QueryBuilderState) => void;
    /** Callback for lookup field search - returns options for the lookup dropdown */
    onLookupSearch?: (fieldId: string, searchText: string) => Promise<QueryBuilderLookupOption[]> | QueryBuilderLookupOption[];
}
interface QueryBuilderOpenResult {
    opened: boolean;
    reason: 'applied' | 'cancelled' | 'closed' | 'error';
    elapsedMs: number;
    result?: QueryBuilderApplyResult;
    error?: string;
}
interface ModalInstance {
    show(): Promise<void>;
    showAsync(): Promise<ModalResponse>;
    close(): void;
    setLoading(loading: boolean, message?: string): void;
    updateProgress(step: number, skipValidation?: boolean): void;
    nextStep(): void;
    previousStep(): void;
    goToStep(stepId: string): void;
    getFieldValue(fieldId: string): any;
    getFieldValues(): Record<string, any>;
    setFieldValue(fieldId: string, value: any): void;
    validateCurrentStep(): boolean;
    validateAllFields(): boolean;
    updateSideCart(content: string | {
        imageUrl: string;
    }): void;
    clearAutoSave(): void;
    getElement(selector?: string): HTMLElement | HTMLElement[] | null;
    title(title: string): this;
    message(message: string): this;
    content(content: string): this;
    width(width: number): this;
    height(height: number): this;
    showWebResource(webResourcePath: string): void;
}

/**
 * Modal Component
 * Advanced dialog system for D365 CE
 */

/**
 * Modal class
 */
declare class Modal implements ModalInstance {
    private overlay;
    private container;
    private modal;
    /** Set while a Dynamics window (quick create) is open over this dialog: see whileHostWindowOpen */
    private hiddenForHost;
    private header;
    private body;
    private footer;
    private loadingOverlay;
    private resolvePromise;
    private fieldValues;
    private fieldVisibilityMap;
    private fieldRequiredMap;
    private fieldValidationErrors;
    private buttonDisabledSetters;
    private currentStep;
    private totalSteps;
    private stepPanels;
    private stepIndicator;
    private buttonElements;
    private options;
    private isDragging;
    private dragStartX;
    private dragStartY;
    private modalStartX;
    private modalStartY;
    private isFullscreen;
    private fieldSetters;
    private debug;
    private pendingReactMounts;
    private initPromise;
    private updateButtonStatesTimer;
    private reactRoots;
    private portalHost;
    constructor(options: ModalOptions);
    /**
     * Debug logging helper
     */
    private log;
    private getLookupColumnAttributes;
    private normalizeLookupValue;
    /**
     * Mount a React component into a container of the modal.
     * All components of a modal share one React root and one FluentProvider
     * (a portal host), rather than a root and a provider each: every provider
     * inserts a <style> tag with the whole theme. The host is unmounted when the
     * modal closes, which also removes portaled popups such as Lookup's dropdown.
     * A component with a different theme gets a root of its own.
     */
    private mountComponent;
    /** Lookup columns of a field as { attribute, label } */
    private getLookupColumnList;
    /** Turn a record reference into the option shape the inline lookup selects */
    private toLookupOption;
    /** Footer "New" of a lookup field: a custom action, or the table's quick create form */
    private runLookupNew;
    /**
     * Run a Dynamics window, such as the quick create panel, with this dialog out of the way.
     *
     * Dynamics draws its side panels in the page's base layer (no z-index of their own),
     * so no z-index puts this dialog under the panel and still over the form. Instead the
     * dialog and its overlay are hidden while the window is open, Escape is left to the
     * window, and the dialog comes back, with whatever the window returned, when it closes.
     */
    private whileHostWindowOpen;
    /**
     * Open a lookup field's selected record (field.openRecord). A Dynamics dialog is drawn in the
     * page's base layer, under this dialog, so this dialog is hidden until it closes.
     */
    private openLookupRecord;
    /** Advanced lookup is opt-in, and needs a table and an OData filter if any (the dialog cannot apply FetchXML) */
    private canOpenAdvancedLookup;
    /** Footer "Advanced" of a lookup field: the full lookup dialog, resolving to the chosen record */
    private openAdvancedLookup;
    /**
     * Initialize modal asynchronously (for D365 option set fetching)
     */
    private initModal;
    /**
     * Fetch option set values from D365 metadata
     */
    private fetchD365OptionSet;
    /**
     * Create address lookup field with Google Maps or Azure Maps
     */
    private createAddressLookupField;
    private createModal;
    private getModalDimensions;
    private createIconElement;
    private createHeader;
    private createBody;
    private createStepIndicator;
    private updateStepIndicator;
    private createSideCart;
    private createTabs;
    private createFieldGroup;
    private createField;
    private evaluateVisibilityCondition;
    private updateFieldVisibility;
    private getAllFields;
    private createFooter;
    /**
     * Update button states based on validation requirements
     * Disables buttons with requiresValidation=true when required fields are invalid
     *
     * For wizards:
     * - validateAllSteps is false unless set (the Button constructor defaults it): only the current step is validated
     * - Set validateAllSteps: true on a Finish button to validate every step
     *
     * Debounced to prevent validation storms from rapid field updates
     */
    private updateButtonStates;
    /**
     * Execute the actual button state update logic
     */
    private executeButtonStateUpdate;
    /**
     * Validate all fields in the modal (non-wizard)
     */
    validateAllFields(): boolean;
    /**
     * True when every visible field in the list, including fields nested in groups
     * and tabs, is valid: required fields have a value and no field has a format or
     * validation rule error.
     */
    private requiredFieldsFilled;
    /** True when a format or validation rule error is recorded for the field (not "required" errors, which follow requiredWhen). */
    private hasValidationError;
    /** A pattern rule value may be a RegExp or a regular expression string. */
    private matchesPattern;
    /**
     * Empty for a required field: null, undefined, an empty string or array,
     * and for a checkbox anything but ticked (a required checkbox is a confirmation).
     */
    private isRequiredValueMissing;
    private createButton;
    private startDrag;
    private handleDrag;
    private stopDrag;
    private handleEscapeKey;
    private toggleFullscreen;
    show(): Promise<void>;
    showAsync(): Promise<ModalResponse>;
    close(): void;
    setLoading(loading: boolean, options?: string | {
        message?: string;
        progress?: number;
    }): void;
    updateProgress(step: number, _skipValidation?: boolean): void;
    nextStep(): void;
    previousStep(): void;
    goToStep(stepId: string): void;
    /**
     * Returns the current step number (1-indexed).
     */
    getCurrentStep(): number;
    /**
     * Returns the step ID of the current step, or undefined if steps have no IDs.
     */
    getCurrentStepId(): string | undefined;
    /**
     * Validate if a step has all required fields filled
     */
    private validateStep;
    /**
     * Get list of missing required fields for a step
     */
    private getMissingRequiredFields;
    getFieldValue(fieldId: string): any;
    getFieldValues(): Record<string, any>;
    setFieldValue(fieldId: string, value: any): void;
    private findFieldById;
    validateCurrentStep(): boolean;
    updateSideCart(_content: string | {
        imageUrl: string;
    }): void;
    clearAutoSave(): void;
    getElement(selector?: string): HTMLElement | HTMLElement[] | null;
    /**
     * Get button by id, label, or index with chainable methods
     * @param idLabelOrIndex - Button id (string), label (string), or index (number, 0-based)
     * @returns Chainable button controller or null if not found
     */
    getButton(idLabelOrIndex: string | number): ButtonController | null;
    title(title: string): this;
    message(message: string): this;
    content(content: string): this;
    width(width: number): this;
    height(height: number): this;
    static open(options: ModalOptions): Modal;
    static alert(title: string, message: string, options?: Partial<ModalOptions>): Promise<void>;
    static confirm(title: string, message: string, options?: Partial<ModalOptions>): Promise<boolean>;
    static openQueryBuilder(options: QueryBuilderOpenOptions): Promise<QueryBuilderOpenResult>;
    /**
     * Show a D365 web resource in the modal
     * @param webResourcePath - Path to the web resource (e.g., 'abdg_/html/datagrid.htm?data=ProductQuotedHistory&id=123')
     * @param options - Options for webresource display (optional)
     */
    showWebResource(webResourcePath: string, options?: {
        autoResize?: boolean;
        width?: number | string;
        height?: number | string;
        size?: 'small' | 'medium' | 'large' | 'fullscreen';
    }): void;
}
/**
 * Chainable button controller for manipulating modal buttons
 */
declare class ButtonController {
    private button;
    private buttonElements;
    private disabledSetters;
    constructor(button: ModalButton, buttonElements: Map<ModalButton, HTMLElement>, disabledSetters: Map<ModalButton, (disabled: boolean) => void>);
    /**
     * Set button label text
     * @param label - New label text
     * @returns This ButtonController for chaining
     */
    setLabel(label: string): this;
    /**
     * Enable or disable the button
     * @param disabled - True to disable, false to enable
     * @returns This ButtonController for chaining
     */
    setDisabled(disabled: boolean): this;
    /**
     * Show or hide the button
     * @param visible - True to show, false to hide
     * @returns This ButtonController for chaining
     */
    setVisible(visible: boolean): this;
    /**
     * Enable the button (convenience method)
     * @returns This ButtonController for chaining
     */
    enable(): this;
    /**
     * Disable the button (convenience method)
     * @returns This ButtonController for chaining
     */
    disable(): this;
    /**
     * Show the button (convenience method)
     * @returns This ButtonController for chaining
     */
    show(): this;
    /**
     * Hide the button (convenience method)
     * @returns This ButtonController for chaining
     */
    hide(): this;
}

/**
 * Modal helper functions for common dialog patterns
 */

/**
 * Show a simple alert dialog
 */
declare function alert(title: string, message: string, type?: 'success' | 'info' | 'warning' | 'error', options?: Partial<ModalOptions>): Promise<void>;
/**
 * Show a confirmation dialog
 */
declare function confirm(title: string, message: string, type?: 'success' | 'info' | 'warning' | 'error', options?: Partial<ModalOptions>): Promise<boolean>;
/**
 * Show a prompt dialog
 */
declare function prompt(title: string, message: string, defaultValue?: string, options?: Partial<ModalOptions>): Promise<string | null>;

declare const ModalHelpers_d_alert: typeof alert;
declare const ModalHelpers_d_confirm: typeof confirm;
declare const ModalHelpers_d_prompt: typeof prompt;
declare namespace ModalHelpers_d {
  export {
    ModalHelpers_d_alert as alert,
    ModalHelpers_d_confirm as confirm,
    ModalHelpers_d_prompt as prompt,
  };
}

/**
 * Lookup Component Type Definitions
 *
 * The Lookup uses the same `TableColumn` shape as Modal `type: 'table'` fields.
 * One rendering pipeline (TableFluentUi) handles both — same format types,
 * same width handling, same cell renderer.
 */

interface LookupResult {
    id: string;
    name: string;
    entityType: string;
    attributes: Record<string, any>;
}
interface OrderByOption {
    attribute: string;
    descending?: boolean;
}
/**
 * PreFilter: option-set dropdown auto-populated from D365 entity metadata
 */
interface PreFilterOptionSet {
    type: 'optionset';
    /** The attribute logical name on the main entity (e.g. 'statecode') */
    attribute: string;
    /** Display label shown above the dropdown */
    label?: string;
    /** Include a blank "All" option at the top (default: true) */
    includeAll?: boolean;
    /** Default selected value */
    defaultValue?: string;
    /** Manually provided options (skips D365 metadata fetch) */
    options?: Array<{
        label: string;
        value: string;
    }>;
}
/**
 * PreFilter: lookup field for filtering by a related record
 */
interface PreFilterLookup {
    type: 'lookup';
    /** The attribute logical name on the main entity (e.g. '_parentaccountid_value') */
    attribute: string;
    /** Display label shown above the lookup */
    label?: string;
    /** Related entity logical name (e.g. 'account') */
    entityName: string;
    /** Display name override for the lookup header */
    entityDisplayName?: string;
    /** Columns to show in the lookup dropdown */
    lookupColumns?: string[];
    /** Optional OData filter for the lookup records */
    filters?: string;
}
/**
 * PreFilter: static dropdown with manually provided options
 */
interface PreFilterSelect {
    type: 'select';
    /** The attribute logical name on the main entity to filter */
    attribute: string;
    /** Display label shown above the dropdown */
    label?: string;
    /** Dropdown options */
    options: Array<{
        label: string;
        value: string;
    }>;
    /** Include a blank "All" option at the top (default: true) */
    includeAll?: boolean;
    /** Default selected value */
    defaultValue?: string;
}
type PreFilter = PreFilterOptionSet | PreFilterLookup | PreFilterSelect;
interface LookupOptions {
    /** D365 entity logical name (e.g. 'product', 'account') */
    entity: string;
    /**
     * Column definitions — same shape as Modal `type: 'table'` fields.
     *
     * `id` is the D365 attribute logical name (used for both OData fetch and display).
     * `header` is the column label. `format` controls rendering (currency, percent,
     * boolean-check, badge, etc.). `width` / `minWidth` control sizing. `align`
     * controls text alignment. `sortable` enables click-to-sort.
     *
     * Columns without an explicit `width` or `minWidth` get auto-sized based on
     * header text width and D365 attribute type.
     *
     * ```js
     * tableColumns: [
     *   { id: 'name', header: 'Product Name', sortable: true },
     *   { id: 'contoso_productcode', header: 'Code (POS)', sortable: true, width: '120px' },
     *   { id: 'contoso_fx_basecostex', header: 'Base Cost Ex', format: 'currency', align: 'right' },
     *   { id: 'contoso_corestocked', header: 'Core Stocked', format: 'boolean-check', align: 'center' }
     * ]
     * ```
     */
    tableColumns: TableColumn[];
    /** OData filter expression */
    filters?: string;
    /** Order-by clauses */
    orderBy?: OrderByOption[];
    /** Allow multi-selection (default: false) */
    multiSelect?: boolean;
    /** Fields to search (defaults to all tableColumns ids) */
    searchFields?: string[];
    /** Additional fields to search but not display */
    additionalSearchFields?: string[];
    /** Pre-populate search box */
    defaultSearchTerm?: string;
    /** PreFilter dropdowns/lookups displayed between search and table */
    preFilters?: PreFilter[];
    /** Modal title */
    title?: string;
    /** Plain-text message rendered above the search box */
    message?: string;
    /** HTML content rendered above the search box (renders via innerHTML) */
    content?: string;
    /**
     * Modal size. Numbers are pixels; strings accept any CSS unit ('98%', '90vw').
     * Viewport-relative units (%, vw, vh) bypass the default 95vw/90vh safety cap.
     */
    size?: {
        width?: number | string;
        height?: number | string;
    };
    width?: number | string;
    height?: number | string;
    /** Records per page (default: 50) */
    pageSize?: number;
    /** Show pagination controls (default: true) */
    showPagination?: boolean;
    /** Show clear/deselect button (default: false) */
    allowClear?: boolean;
    /** Called when user confirms selection */
    onSelect: (records: LookupResult[]) => void;
    /** Called when user cancels */
    onCancel?: () => void;
}

/**
 * Lookup Component
 * Advanced entity record lookup with table display, search, pagination
 * Uses Modal component with Fluent UI SearchBox and Table
 */

declare class Lookup {
    private static activeModal;
    private options;
    /** Column IDs derived from tableColumns — used for OData fetch / search */
    private columnIds;
    private records;
    private filteredRecords;
    private selectedRecords;
    private searchTerm;
    private preFilterValues;
    private currentModal;
    private constructor();
    /** Resolve option-set prefilter options, then load records and create modal */
    private init;
    /** Build the combined filter string (base filter + prefilter values) */
    private buildCombinedFilter;
    private loadRecords;
    /** Re-fetch records with current prefilter + search state and update the table */
    private refreshTable;
    private createModal;
    private select;
    private cancel;
    private openRecord;
    private clear;
    static open(options: LookupOptions): void;
}

/**
 * Logger utility for debugging
 * Provides colored console output for different log levels
 * All ui-Lib logs use consistent purple branding (#9C27B0)
 */
declare const TRACE: string[];
declare const BUG: string[];
declare const WAR: string[];
declare const ERR: string[];
declare const UILIB: string[];
declare const Logger: {
    TRACE: string[];
    BUG: string[];
    WAR: string[];
    ERR: string[];
    UILIB: string[];
};

/**
 * Fluent UI-inspired design tokens
 * Custom theme for D365 CE UI Library
 */
declare const theme: {
    colors: {
        primary: string;
        primaryHover: string;
        primaryPressed: string;
        success: string;
        error: string;
        warning: string;
        info: string;
        neutralPrimary: string;
        neutralSecondary: string;
        neutralTertiary: string;
        neutralLight: string;
        neutralLighter: string;
        neutralLighterAlt: string;
        white: string;
        toast: {
            success: {
                bg: string;
                border: string;
                text: string;
            };
            error: {
                bg: string;
                border: string;
                text: string;
            };
            warn: {
                bg: string;
                border: string;
                text: string;
            };
            info: {
                bg: string;
                border: string;
                text: string;
            };
            default: {
                bg: string;
                border: string;
                text: string;
            };
        };
        modal: {
            background: string;
            text: string;
            textSecondary: string;
            border: string;
            overlay: string;
            headerBackground: string;
            footerBackground: string;
            divider: string;
            primary: string;
            primaryHover: string;
            primaryPressed: string;
            primaryText: string;
            secondary: string;
            secondaryBorder: string;
            secondaryText: string;
            secondaryHover: string;
            secondaryPressed: string;
            danger: string;
            dangerHover: string;
            dangerPressed: string;
            dangerText: string;
            inputBackground: string;
            inputBorder: string;
            inputBorderBottom: string;
            inputBorderHover: string;
            inputBorderFocus: string;
            inputText: string;
            inputPlaceholder: string;
            inputDisabled: string;
            tabBorder: string;
            tabActive: string;
            tabActiveBorder: string;
            tabInactive: string;
            tabInactiveBorder: string;
            tabHover: string;
            tabBackground: string;
            tabSelectedBackground: string;
            progress: {
                bar: string;
                barBackground: string;
                stepActive: string;
                stepCompleted: string;
                stepPending: string;
                stepText: string;
                stepBorder: string;
            };
            sideCart: {
                background: string;
                border: string;
                text: string;
            };
        };
    };
    shadows: {
        toast: string;
        modal: string;
        dropdown: string;
        card: string;
        depth8: string;
        depth16: string;
        depth64: string;
    };
    borderRadius: {
        none: string;
        small: string;
        medium: string;
        large: string;
        circular: string;
    };
    typography: {
        fontFamily: string;
        fontSize: {
            caption: string;
            body: string;
            subtitle: string;
            title: string;
            large: string;
            xLarge: string;
        };
        fontWeight: {
            regular: number;
            semibold: number;
            bold: number;
        };
        lineHeight: {
            caption: string;
            body: string;
            subtitle: string;
            title: string;
        };
    };
    spacing: {
        none: string;
        xxs: string;
        xs: string;
        sNudge: string;
        s: string;
        mNudge: string;
        m: string;
        l: string;
        xl: string;
        xxl: string;
        xxxl: string;
    };
    zIndex: {
        toast: number;
        modal: number;
        modalOverlay: number;
        dropdown: number;
    };
};

/**
 * FluentProvider wrapper for D365 CE UI Library
 * Provides Fluent UI v9 theming and context for all components
 */

/**
 * Custom theme based on D365 design tokens
 * Extends Fluent UI webLightTheme with D365-specific colors
 */
declare const d365Theme: Theme;

/**
 * UI Library for Dynamics 365
 * Main Entry Point
 * Available as: window.uiLib (primary) or window.err403 (backward compatibility)
 */

/**
 * Health state of the UI library
 */
interface HealthState {
    loaded: boolean;
    inWindow: boolean;
    version: string;
    timestamp: string;
    instance?: any;
}
/**
 * D365 Form OnLoad Handler
 * This function is called by D365 when the form loads
 * @param executionContext - The execution context from D365
 * @returns Health state of the library
 */
declare function init(executionContext?: any): HealthState;
/**
 * D365 Form OnLoad Handler (alias)
 * @returns Health state of the library
 */
declare function onLoad(executionContext?: any): HealthState;
/**
 * Find library instance in current or parent windows (iframe support)
 * Checks both uiLib (new) and err403 (backward compatibility)
 * @returns Library instance or null if not found
 */
declare function findInstance(): any;
/**
 * Diagnostic debug output for troubleshooting modal visibility issues.
 * Call `uiLib.debug()` in the browser console to get a full snapshot.
 * Returns the diagnostic object for programmatic use.
 */
declare function debug(): Record<string, any>;

export { BUG, ModalButton as Button, ERR, Logger, Lookup, Modal, ModalButton, ModalHelpers_d as ModalHelpers, TRACE, Toast, UILIB, WAR, d365Theme, debug, findInstance, init, onLoad, theme };
export type { HealthState };

/**
 * Global err403 namespace declarations
 */
export as namespace err403;

declare global {
    interface Window {
        err403: typeof import('./ui-lib.types');
    }
    
    const err403: Window['err403'];
}
