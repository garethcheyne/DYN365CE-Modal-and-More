/**
 * Lookup Field Component using fluentui-extended Lookup
 * Keeps existing props and D365 data mapping for compatibility with Modal field type='lookup'
 */

import React from 'react';
import { Avatar, Button, Field, Tooltip, makeStyles, tokens } from '@fluentui/react-components';
import { AddRegular, Info16Regular, SearchRegular } from '@fluentui/react-icons';
import { Lookup } from 'fluentui-extended';
import { useSharedStyles } from './sharedStyles';
import { UILIB } from '../Logger/Logger';
import { getD365ApiMode, getTargetDocument } from '../../utils/dom';
import { fetchEntityMetadata, getClientUrl, retrieveMultipleRecords as directRetrieve, type D365EntityMeta } from '../../utils/d365-web-api';
import { PERSONA_TABLES, resolveEntityIcon } from './entityIcon';

interface LookupColumn {
    attribute: string;
    label?: string;
    visible?: boolean;
}

interface LookupOption {
    id: string;
    name: string;
    columns: { [key: string]: string };
    entityType: string;
    iconUrl?: string;
    record?: any;
}

interface LookupFluentUiProps {
    id?: string;
    label?: string;
    placeholder?: string;
    tooltip?: string;
    orientation?: 'horizontal' | 'vertical';
    entityName: string;
    entityDisplayName?: string;
    lookupColumns?: (string | LookupColumn)[];
    filters?: string;
    value?: LookupOption | null;
    onChange: (selected: LookupOption | null) => void;
    disabled?: boolean;
    required?: boolean;
    /**
     * Footer "New" action, as in a native Dynamics lookup. Returns the record to select,
     * or nothing to leave the value unchanged. The footer shows it only when this is set.
     */
    onNew?: (searchText: string) => Promise<LookupOption | null | void> | LookupOption | null | void;
    /** Label of the New action (default "New") */
    newLabel?: string;
    /**
     * Footer "Advanced" action: opens a full lookup dialog. Returns the record to select,
     * or nothing to leave the value unchanged. The footer shows it only when this is set.
     */
    onAdvanced?: (searchText: string) => Promise<LookupOption | null | void> | LookupOption | null | void;
    /** What opens the selected record from its value (default double-click); 'none' turns it off */
    openRecordOn?: 'doubleClick' | 'click' | 'none';
    /** Opens the selected record. Without it nothing opens. */
    onOpenRecord?: (option: LookupOption) => void;
}

/**
 * The footer's actions, measured against a native lookup's "New" and "Advanced":
 * 25px high, a 14px glyph in a 30px slot, 12px text with 10px after it.
 */
const useLookupFooterStyles = makeStyles({
    footer: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        gap: tokens.spacingHorizontalS,
    },
    action: {
        minWidth: 0,
        minHeight: '25px',
        height: '25px',
        boxSizing: 'border-box',
        paddingTop: 0,
        paddingBottom: 0,
        paddingLeft: 0,
        paddingRight: '10px',
        borderRadius: tokens.borderRadiusMedium,
        fontSize: tokens.fontSizeBase200,
        lineHeight: '24px',
        fontWeight: tokens.fontWeightRegular,
        color: tokens.colorNeutralForeground1,
        '& .fui-Button__icon': {
            width: '14px',
            height: '14px',
            fontSize: '14px',
            marginLeft: '8px',
            marginRight: '8px',
            color: tokens.colorNeutralForeground2,
        },
    },
    advanced: {
        textDecorationLine: 'underline',
    },
});

/** A label from metadata: the Xrm SDK gives a string, the Web API a label object */
function labelText(value: any): string | null {
    if (!value) return null;
    if (typeof value === 'string') return value;
    return value.UserLocalizedLabel?.Label ?? value.LocalizedLabels?.[0]?.Label ?? null;
}

export const LookupFluentUi: React.FC<LookupFluentUiProps> = ({
    id,
    label,
    placeholder,
    tooltip,
    orientation = 'horizontal',
    entityName,
    entityDisplayName,
    lookupColumns = [],
    filters = '',
    value,
    onChange,
    disabled = false,
    required = false,
    onNew,
    newLabel = 'New',
    onAdvanced,
    openRecordOn = 'doubleClick',
    onOpenRecord
}) => {
    const sharedStyles = useSharedStyles();
    const footerStyles = useLookupFooterStyles();
    const [open, setOpen] = React.useState(false);

    const [options, setOptionsState] = React.useState<LookupOption[]>([]);
    const [loading, setLoading] = React.useState(false);
    const [selectedOption, setSelectedOption] = React.useState<LookupOption | null>(value || null);
    const [searchText, setSearchText] = React.useState('');
    const [resolvedDisplayName, setResolvedDisplayName] = React.useState<string | null>(null);
    // The table's plural name, which a native lookup puts above its results
    const [collectionName, setCollectionName] = React.useState<string | null>(null);
    // The table's icon, on the selected record and on each result, as a native lookup
    const [tableIcon, setTableIcon] = React.useState<React.ReactElement | null>(null);

    /**
     * Resolve the table's icon (and plural name) when the field mounts.
     *
     * Records still wait for the dropdown to open, but a value set up front is
     * shown at rest, and a native lookup shows its icon there. Table metadata is
     * cached per table, so a dialog with several lookups on one table asks once.
     */
    React.useEffect(() => {
        if (!entityName) return;
        let cancelled = false;
        (async () => {
            let schemaName: string | null = null;
            let iconVectorName: string | null = null;
            let plural: string | null = null;
            try {
                const mode = await getD365ApiMode();
                if (mode === 'xrm' && (window as any).Xrm?.Utility?.getEntityMetadata) {
                    const meta = await getXrmEntityMetadata(entityName);
                    schemaName = meta?.SchemaName ?? null;
                    iconVectorName = meta?.IconVectorName ?? null;
                    plural = labelText(meta?.DisplayCollectionName);
                } else if (mode === 'direct') {
                    const meta = await fetchEntityMetadata(entityName);
                    schemaName = meta.SchemaName ?? null;
                    iconVectorName = meta.IconVectorName ?? null;
                    plural = labelText(meta.DisplayCollectionName);
                }
            } catch (error) {
                console.debug(...UILIB, `[Lookup] No table metadata for ${entityName}; using a generic icon`, error);
            }
            if (cancelled) return;
            setTableIcon(resolveEntityIcon(getTargetDocument(), {
                logicalName: entityName,
                schemaName,
                iconVectorName,
                clientUrl: getClientUrl(),
            }));
            if (plural) setCollectionName(plural);
        })();
        return () => { cancelled = true; };
    }, [entityName]);
    // Like a native lookup, nothing is listed until the user types or presses Enter
    // ("Type to search or press Enter to browse"); Enter with no text browses.
    const [browsing, setBrowsing] = React.useState(false);
    // Each search gets an id; only the latest search may update the options.
    const requestIdRef = React.useRef(0);

    React.useEffect(() => {
        setSelectedOption(value || null);
    }, [value]);

    const columnConfigs = React.useMemo(() => {
        if (lookupColumns.length === 0) {
            return [{ attribute: 'name', visible: true }];
        }

        return lookupColumns.map(col => {
            if (typeof col === 'string') {
                return { attribute: col, visible: true };
            }
            return { ...col, visible: col.visible !== false };
        });
    }, [lookupColumns]);

    const visibleColumns = React.useMemo(
        () => columnConfigs.filter(c => c.visible),
        [columnConfigs]
    );

    // Users are shown by their initials, as a native Owner field; other tables by their icon
    const isPersonaTable = PERSONA_TABLES.has(entityName);

    const toExtendedOption = React.useCallback((option: LookupOption) => {
        const text = visibleColumns[0]?.attribute ? (option.columns[visibleColumns[0].attribute] || option.name) : option.name;
        return {
            key: option.id,
            text,
            secondaryText: visibleColumns[1]?.attribute ? option.columns[visibleColumns[1].attribute] : undefined,
            details: visibleColumns
                .slice(2)
                .filter(col => option.columns[col.attribute])
                .map(col => ({
                    label: col.label,
                    value: option.columns[col.attribute]
                })),
            icon: isPersonaTable
                ? <Avatar name={option.name || text} size={16} color="colorful" aria-hidden />
                : (tableIcon ?? undefined),
            // The record, so its value can open it (onOpenRecord)
            entityName: option.entityType || entityName,
            recordId: option.id,
            data: option
        };
    }, [visibleColumns, tableIcon, isPersonaTable, entityName]);

    const selectedExtendedOption = React.useMemo(() => {
        if (!selectedOption) return null;
        return toExtendedOption(selectedOption);
    }, [selectedOption, toExtendedOption]);

    // Run a footer action: close the dropdown, then select the record the action returns.
    const runFooterAction = React.useCallback(async (
        action: (text: string) => Promise<LookupOption | null | void> | LookupOption | null | void
    ) => {
        setOpen(false);
        try {
            const result = await action(searchText);
            if (result) {
                setSelectedOption(result);
                onChange(result);
            }
        } catch (error) {
            console.error(...UILIB, `[Lookup] Footer action failed for ${entityName}`, error);
        }
    }, [searchText, onChange, entityName]);

    // Native Dynamics lookups head their results with the table's plural name, and
    // have a footer with "+ New" on the left and "Advanced" on the right (no result count).
    const footerContent = (onNew || onAdvanced) ? (
        <div className={footerStyles.footer}>
            {onNew ? (
                <Button
                    appearance="transparent"
                    size="small"
                    icon={<AddRegular />}
                    className={footerStyles.action}
                    // Keep focus in the search box so the click is not lost to a blur.
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runFooterAction(onNew)}
                >
                    {newLabel}
                </Button>
            ) : <span />}
            {onAdvanced && (
                <Button
                    appearance="transparent"
                    size="small"
                    icon={<SearchRegular />}
                    className={footerStyles.action}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => runFooterAction(onAdvanced)}
                >
                    <span className={footerStyles.advanced}>Advanced</span>
                </Button>
            )}
        </div>
    ) : undefined;

    const fetchRecords = React.useCallback(async (term: string) => {
        const requestId = ++requestIdRef.current;
        const isLatest = () => requestId === requestIdRef.current;
        const setOptions = (next: LookupOption[]) => {
            if (isLatest()) setOptionsState(next);
        };
        setLoading(true);
        let apiMode: Awaited<ReturnType<typeof getD365ApiMode>> | undefined;

        try {
            apiMode = await getD365ApiMode();

            if (apiMode === 'xrm') {
                // ---- Xrm SDK path (normal D365 context) ----
                const xrmWebApi = (window as any).Xrm.WebApi;
                let primaryId = `${entityName}id`;
                let validColumns: string[] = [];

                try {
                    if ((window as any).Xrm?.Utility?.getEntityMetadata) {
                        const metadata = await getXrmEntityMetadata(entityName);

                        if (metadata?.PrimaryIdAttribute) {
                            primaryId = metadata.PrimaryIdAttribute;
                        }

                        if (metadata?.DisplayName?.UserLocalizedLabel?.Label) {
                            setResolvedDisplayName(metadata.DisplayName.UserLocalizedLabel.Label);
                        } else if (metadata?.DisplayName?.LocalizedLabels?.length > 0) {
                            setResolvedDisplayName(metadata.DisplayName.LocalizedLabels[0].Label);
                        }
                        const plural = labelText(metadata?.DisplayCollectionName);
                        if (plural) setCollectionName(plural);

                        if (metadata?.Attributes && Array.isArray(metadata.Attributes)) {
                            const existingAttributes = metadata.Attributes.map((attr: any) => attr.LogicalName);
                            validColumns = columnConfigs
                                .map(c => c.attribute)
                                .filter(attr => existingAttributes.includes(attr));

                            if (validColumns.length === 0) {
                                const fallbacks = ['name', 'fullname', 'title', 'subject'];
                                validColumns = fallbacks.filter(attr => existingAttributes.includes(attr));

                                if (validColumns.length === 0) {
                                    const firstTextAttr = metadata.Attributes.find((attr: any) =>
                                        attr.AttributeType === 'String' || attr.AttributeType === 'Memo'
                                    );
                                    if (firstTextAttr) {
                                        validColumns = [firstTextAttr.LogicalName];
                                    }
                                }
                            }
                        }
                    }
                } catch (metaError) {
                    console.warn(...UILIB, `[Lookup] Could not fetch metadata for ${entityName}, using provided columns`, metaError);
                }

                const selectColumns = validColumns.length > 0
                    ? validColumns
                    : columnConfigs.map(c => c.attribute);

                const isFetchXml = filters && (filters.includes('<filter') || filters.includes('<condition'));

                let result;
                if (isFetchXml) {
                    const fetchXml = `
                        <fetch top="25">
                            <entity name="${entityName}">
                                ${filters || ''}
                                ${term ? `
                                <filter type="or">
                                    ${selectColumns.map(col => `<condition attribute="${col}" operator="like" value="%${escapeXml(term)}%" />`).join('')}
                                </filter>
                                ` : ''}
                                <order attribute="${selectColumns[0]}" descending="false" />
                            </entity>
                        </fetch>
                    `.trim();

                    result = await xrmWebApi.retrieveMultipleRecords(entityName, `?fetchXml=${encodeURIComponent(fetchXml)}`);
                } else {
                    let filterQuery = filters || '';
                    if (term) {
                        const searchFilters = selectColumns
                            .map(col => `contains(${col}, '${escapeODataString(term)}')`)
                            .join(' or ');
                        filterQuery = filterQuery
                            ? `(${filterQuery}) and (${searchFilters})`
                            : searchFilters;
                    }

                    const query = `?${filterQuery ? `$filter=${filterQuery}&` : ''}$top=25&$orderby=${selectColumns[0]} asc`;
                    result = await xrmWebApi.retrieveMultipleRecords(entityName, query);
                }

                const lookupOptions: LookupOption[] = result.entities.map((record: any) => {
                    const columns: { [key: string]: string } = {};
                    columnConfigs.forEach(col => {
                        columns[col.attribute] = record[col.attribute] || '';
                    });

                    return {
                        id: record[primaryId],
                        name: record[selectColumns[0]] || 'Unnamed',
                        columns,
                        entityType: entityName,
                        record
                    };
                });

                setOptions(lookupOptions);

            } else if (apiMode === 'direct') {
                // ---- Direct REST API path (pop-out / broken Xrm) ----
                console.debug(...UILIB, `[Lookup] Using direct Web API for ${entityName}`);

                let meta: D365EntityMeta | null = null;
                let primaryId = `${entityName}id`;
                let entitySetName = `${entityName}s`;
                let validColumns: string[] = columnConfigs.map(c => c.attribute);

                try {
                    meta = await fetchEntityMetadata(entityName);
                    primaryId = meta.PrimaryIdAttribute;
                    entitySetName = meta.EntitySetName;

                    // Resolve display name
                    const dn = meta.DisplayName?.UserLocalizedLabel?.Label
                        ?? meta.DisplayName?.LocalizedLabels?.[0]?.Label;
                    if (dn) setResolvedDisplayName(dn);
                    const plural = labelText(meta.DisplayCollectionName);
                    if (plural) setCollectionName(plural);

                    // Validate columns against metadata
                    if (meta.Attributes?.length) {
                        const existing = new Set(meta.Attributes.map(a => a.LogicalName));
                        const checked = validColumns.filter(c => existing.has(c));
                        if (checked.length > 0) {
                            validColumns = checked;
                        } else {
                            const fallbacks = ['name', 'fullname', 'title', 'subject'];
                            validColumns = fallbacks.filter(c => existing.has(c));
                            if (validColumns.length === 0) {
                                validColumns = [meta.PrimaryNameAttribute];
                            }
                        }
                    }
                } catch (metaError) {
                    console.warn(...UILIB, `[Lookup] Could not fetch metadata via direct API for ${entityName}`, metaError);
                }

                const selectColumns = validColumns;

                // Build OData query
                let filterQuery = (filters && !filters.includes('<filter') && !filters.includes('<condition')) ? filters : '';
                if (term) {
                    const searchFilters = selectColumns
                        .map(col => `contains(${col}, '${escapeODataString(term)}')`)
                        .join(' or ');
                    filterQuery = filterQuery
                        ? `(${filterQuery}) and (${searchFilters})`
                        : searchFilters;
                }

                const query = `?$select=${selectColumns.join(',')}`
                    + `${filterQuery ? `&$filter=${filterQuery}` : ''}`
                    + `&$top=25&$orderby=${selectColumns[0]} asc`;

                const result = await directRetrieve(entitySetName, query);

                const lookupOptions: LookupOption[] = result.entities.map((record: any) => {
                    const columns: { [key: string]: string } = {};
                    columnConfigs.forEach(col => {
                        columns[col.attribute] = record[col.attribute] || '';
                    });

                    return {
                        id: record[primaryId],
                        name: record[selectColumns[0]] || 'Unnamed',
                        columns,
                        entityType: entityName,
                        record
                    };
                });

                setOptions(lookupOptions);

            } else {
                // ---- No D365 API available (standalone / dev) ----
                const mockData = generateMockLookupData(entityName, term, columnConfigs);
                setOptions(mockData);
            }
        } catch (error) {
            if (apiMode === 'xrm' || apiMode === 'direct') {
                // Never show sample records inside a real environment.
                console.error(...UILIB, `[Lookup] Search failed for ${entityName}`, error);
                setOptions([]);
            } else {
                console.warn(...UILIB, `[Lookup] API call failed for ${entityName}, falling back to mock data`, error);
                setOptions(generateMockLookupData(entityName, term, columnConfigs));
            }
        } finally {
            if (isLatest()) setLoading(false);
        }
    }, [entityName, columnConfigs, filters]);

    React.useEffect(() => {
        if (searchText || browsing) {
            fetchRecords(searchText);
            return;
        }
        // Back to the prompt: drop any in-flight search and its results
        requestIdRef.current++;
        setOptionsState([]);
        setLoading(false);
    }, [browsing, fetchRecords, searchText]);

    const awaitingSearch = !searchText && !browsing;
    const fieldName = (typeof label === 'string' && label) || entityDisplayName || resolvedDisplayName || entityName;

    const effectiveOrientation = !label ? 'vertical' : orientation;

    const labelContent = label && tooltip ? (
        <span className={sharedStyles.labelWithTooltip}>
            <span>{label}</span>
            <Tooltip content={tooltip} relationship="label">
                <Info16Regular className={sharedStyles.tooltipIcon} />
            </Tooltip>
        </span>
    ) : label;

    return (
        <Field
            label={labelContent}
            required={required}
            orientation={effectiveOrientation}
            className={sharedStyles.field}
        >
            <Lookup
                id={id}
                selectedOption={selectedExtendedOption}
                options={options.map(toExtendedOption)}
                entityIcon={isPersonaTable ? undefined : (tableIcon ?? undefined)}
                footer={footerContent}
                header={awaitingSearch ? undefined : (collectionName ?? undefined)}
                noResultsMessage={
                    awaitingSearch
                        ? 'Type to search or press Enter to browse'
                        : onNew ? 'No records found. Create a new record.' : 'No records found.'
                }
                placeholder={placeholder || `Look for ${fieldName}`}
                restPlaceholder="---"
                openRecordOn={onOpenRecord ? openRecordOn : 'none'}
                onRecordClick={onOpenRecord ? (option: any) => onOpenRecord(option.data as LookupOption) : undefined}
                onBrowse={() => setBrowsing(true)}
                loading={loading}
                clearable
                disabled={disabled}
                appearance="filled-darker"
                open={open}
                onOpenChange={(next: boolean) => {
                    setOpen(next);
                    // Each opening starts at the prompt again, as native
                    if (!next) setBrowsing(false);
                }}
                onSearchChange={(text: string) => {
                    setSearchText(text || '');
                    if (!text) {
                        setSelectedOption(null);
                        onChange(null);
                    }
                }}
                onOptionSelect={(option: any) => {
                    const selected = (option?.data as LookupOption) || null;
                    setSelectedOption(selected);
                    onChange(selected);
                }}
            />
        </Field>
    );
};

/** Escape a value for a single-quoted OData string literal in a URL. */
function escapeODataString(value: string): string {
    return encodeURIComponent(value.replace(/'/g, "''"));
}

/** Escape a value for a FetchXML attribute. */
function escapeXml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

/** Xrm metadata per table, fetched once per page rather than once per search. */
const xrmMetadataCache = new Map<string, Promise<any>>();
function getXrmEntityMetadata(entityName: string): Promise<any> {
    let pending = xrmMetadataCache.get(entityName);
    if (!pending) {
        pending = Promise.resolve(
            (window as any).Xrm.Utility.getEntityMetadata(entityName, ['Attributes', 'PrimaryIdAttribute', 'DisplayName'])
        );
        pending.catch(() => xrmMetadataCache.delete(entityName));
        xrmMetadataCache.set(entityName, pending);
    }
    return pending;
}

function generateMockLookupData(
    entityName: string,
    searchTerm: string,
    columnConfigs: { attribute: string; visible?: boolean }[]
): LookupOption[] {
    const mockRecords: LookupOption[] = [];
    const searchLower = searchTerm.toLowerCase();

    if (entityName === 'account') {
        const accounts = [
            { name: 'Contoso Ltd', accountnumber: 'ACC-1001', telephone1: '555-123-4567', emailaddress1: 'info@contoso.com', address1_city: 'Seattle', address1_stateorprovince: 'WA' },
            { name: 'Fabrikam Inc', accountnumber: 'ACC-1002', telephone1: '555-234-5678', emailaddress1: 'contact@fabrikam.com', address1_city: 'New York', address1_stateorprovince: 'NY' },
            { name: 'Adventure Works', accountnumber: 'ACC-1003', telephone1: '555-345-6789', emailaddress1: 'sales@adventure.com', address1_city: 'Chicago', address1_stateorprovince: 'IL' },
            { name: 'Northwind Traders', accountnumber: 'ACC-1004', telephone1: '555-456-7890', emailaddress1: 'info@northwind.com', address1_city: 'Boston', address1_stateorprovince: 'MA' },
            { name: 'Wide World Importers', accountnumber: 'ACC-1005', telephone1: '555-567-8901', emailaddress1: 'contact@worldwide.com', address1_city: 'San Francisco', address1_stateorprovince: 'CA' }
        ];

        accounts.forEach((acc, idx) => {
            if (!searchTerm || acc.name.toLowerCase().includes(searchLower) || acc.accountnumber.toLowerCase().includes(searchLower)) {
                const columns: { [key: string]: string } = {};
                columnConfigs.forEach(col => {
                    columns[col.attribute] = (acc as any)[col.attribute] || '';
                });

                mockRecords.push({
                    id: `${idx + 1}`.padStart(8, '0') + '-0000-0000-0000-000000000001',
                    name: acc.name,
                    columns,
                    entityType: 'account',
                    record: acc
                });
            }
        });
    } else if (entityName === 'contact') {
        const contacts = [
            { fullname: 'John Smith', emailaddress1: 'john@contoso.com', telephone1: '555-111-2222', jobtitle: 'Sales Manager', parentcustomerid: 'Contoso Ltd' },
            { fullname: 'Jane Doe', emailaddress1: 'jane@fabrikam.com', telephone1: '555-222-3333', jobtitle: 'Marketing Director', parentcustomerid: 'Fabrikam Inc' },
            { fullname: 'Michael Johnson', emailaddress1: 'michael@adventure.com', telephone1: '555-333-4444', jobtitle: 'CEO', parentcustomerid: 'Adventure Works' },
            { fullname: 'Sarah Williams', emailaddress1: 'sarah@northwind.com', telephone1: '555-444-5555', jobtitle: 'VP Sales', parentcustomerid: 'Northwind Traders' }
        ];

        contacts.forEach((contact, idx) => {
            if (!searchTerm || contact.fullname.toLowerCase().includes(searchLower) || contact.emailaddress1.toLowerCase().includes(searchLower)) {
                const columns: { [key: string]: string } = {};
                columnConfigs.forEach(col => {
                    columns[col.attribute] = (contact as any)[col.attribute] || '';
                });

                mockRecords.push({
                    id: `${idx + 1}`.padStart(8, '0') + '-0000-0000-0000-000000000002',
                    name: contact.fullname,
                    columns,
                    entityType: 'contact',
                    record: contact
                });
            }
        });
    }

    return mockRecords;
}
