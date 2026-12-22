/**
 * Fluent UI Dropdown/Select Component Wrapper
 * Uses Field component for consistent layout
 * Supports dropdown and badge display modes, single and multiple selection.
 *
 * Options are { label, value } pairs: the label is shown, the value is returned.
 * The component is controlled: what it shows always follows the value prop.
 */

import React from 'react';
import { Dropdown, Option, Field, Button, Tooltip, mergeClasses } from '@fluentui/react-components';
import { Info16Regular } from '@fluentui/react-icons';
import type { DropdownProps } from '@fluentui/react-components';
import { useSharedStyles } from './sharedStyles';

export interface DropdownOption {
    label: string;
    value: string;
}

export type DropdownValue = string | string[];

interface DropdownFluentUiProps {
    id?: string;
    label?: string;
    value?: DropdownValue;
    options: DropdownOption[];
    multiSelect?: boolean;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    tooltip?: string;
    orientation?: 'horizontal' | 'vertical';
    displayMode?: 'dropdown' | 'badges';
    onChange?: (value: DropdownValue) => void;
}

/** Turns string or { label, value } options into { label, value } pairs with string values. */
export function normalizeDropdownOptions(options: Array<string | { label: string; value: any }> = []): DropdownOption[] {
    return options.map(opt =>
        typeof opt === 'string'
            ? { label: opt, value: opt }
            : { label: String(opt.label ?? opt.value ?? ''), value: opt.value === null || opt.value === undefined ? '' : String(opt.value) }
    );
}

/**
 * Resolves a value to option values. A value that matches no option value but
 * matches an option label is taken as that option (earlier versions stored labels).
 */
export function resolveDropdownValues(value: unknown, options: DropdownOption[]): string[] {
    const raw = Array.isArray(value) ? value : value === null || value === undefined || value === '' ? [] : [value];
    return raw.map(v => {
        const s = String(v);
        if (options.some(o => o.value === s)) return s;
        const byLabel = options.find(o => o.label === s);
        return byLabel ? byLabel.value : s;
    });
}

export const DropdownFluentUi: React.FC<DropdownFluentUiProps> = ({
    id,
    label,
    value,
    options = [],
    multiSelect = false,
    placeholder = 'Select an option',
    required = false,
    disabled = false,
    tooltip,
    orientation = 'horizontal',
    displayMode = 'dropdown',
    onChange,
}) => {
    const sharedStyles = useSharedStyles();
    const selected = resolveDropdownValues(value, options);
    const labelFor = (v: string) => options.find(o => o.value === v)?.label ?? v;

    const emit = (next: string[]) => {
        onChange?.(multiSelect ? next : (next[0] ?? ''));
    };

    const handleOptionSelect: DropdownProps['onOptionSelect'] = (_, data) => {
        emit(multiSelect ? data.selectedOptions : [data.optionValue ?? '']);
    };

    const handleBadgeClick = (optionValue: string) => {
        if (disabled) return;
        if (multiSelect) {
            emit(selected.includes(optionValue) ? selected.filter(v => v !== optionValue) : [...selected, optionValue]);
        } else {
            emit([optionValue]);
        }
    };

    // If no label, force vertical orientation for full width
    const effectiveOrientation = !label ? 'vertical' : orientation;

    // Create label with tooltip icon if tooltip is provided
    const labelContent = label && tooltip ? (
        <span className={sharedStyles.labelWithTooltip}>
            <span>{label}</span>
            <Tooltip content={tooltip} relationship="label">
                <Info16Regular className={sharedStyles.tooltipIcon} />
            </Tooltip>
        </span>
    ) : label;

    // Badge display mode
    if (displayMode === 'badges') {
        return (
            <Field
                label={labelContent}
                required={required}
                orientation={effectiveOrientation}
                className={sharedStyles.field}
            >
                <div className={sharedStyles.badgeContainer} role={multiSelect ? 'group' : 'radiogroup'}>
                    {options.map(option => {
                        const isSelected = selected.includes(option.value);
                        return (
                            <Button
                                key={option.value}
                                appearance={isSelected ? 'primary' : 'outline'}
                                disabled={disabled}
                                aria-pressed={isSelected}
                                onClick={() => handleBadgeClick(option.value)}
                                className={mergeClasses(
                                    sharedStyles.badgeButton,
                                    isSelected ? sharedStyles.badgeButtonSelected : sharedStyles.badgeButtonUnselected
                                )}
                            >
                                {option.label}
                            </Button>
                        );
                    })}
                </div>
            </Field>
        );
    }

    // Default dropdown display mode
    return (
        <Field
            label={labelContent}
            required={required}
            orientation={effectiveOrientation}
            className={sharedStyles.field}
        >
            <Dropdown
                id={id}
                multiselect={multiSelect}
                value={selected.map(labelFor).join(', ')}
                selectedOptions={selected}
                placeholder={placeholder}
                disabled={disabled}
                appearance="filled-darker"
                onOptionSelect={handleOptionSelect}
                className={sharedStyles.fullWidth}
            >
                {options.map(option => (
                    <Option key={option.value} value={option.value} text={option.label || ' '}>
                        {option.label}
                    </Option>
                ))}
            </Dropdown>
        </Field>
    );
};
