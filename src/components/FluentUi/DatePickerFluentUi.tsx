/**
 * DatePicker component using Fluent UI
 * Uses Field component for consistent layout
 */

import React from 'react';
import { DatePicker, defaultDatePickerStrings } from '@fluentui/react-datepicker-compat';
import { getDateDisplaySettings, resolveDatePattern, formatDateWithPattern, parseDateWithPattern } from '../../utils/date-format';
import { Field, Tooltip } from '@fluentui/react-components';
import { Info16Regular } from '@fluentui/react-icons';
import { useSharedStyles } from './sharedStyles';

interface DatePickerFluentUiProps {
  id?: string;
  value?: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  label?: string;
  tooltip?: string;
  required?: boolean;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
  validationState?: 'error' | 'none';
  validationMessage?: string;
  minDate?: Date;
  maxDate?: Date;
  /** Display pattern (e.g. 'dd MMM yyyy'), or 'short' / 'long' for the user's Dynamics 365 formats. Default: 'short'. */
  dateFormat?: string;
  /** 0 = Sunday ... 6 = Saturday. Default: the user's Dynamics 365 setting. */
  firstDayOfWeek?: number;
  /** Let the user type a date in the display format as well as pick one. */
  allowTextInput?: boolean;
}

export const DatePickerFluentUi: React.FC<DatePickerFluentUiProps> = ({
  id,
  value,
  onChange,
  placeholder,
  label,
  tooltip,
  required,
  disabled,
  orientation = 'horizontal',
  validationState,
  validationMessage,
  minDate,
  maxDate,
  dateFormat,
  firstDayOfWeek,
  allowTextInput = false
}) => {
  const sharedStyles = useSharedStyles();
  const settings = React.useMemo(() => getDateDisplaySettings(), []);
  const pattern = resolveDatePattern(dateFormat, settings);
  const formatDate = React.useCallback((date?: Date) => formatDateWithPattern(date, pattern, settings), [pattern, settings]);
  const parseDateFromString = React.useCallback((text: string) => parseDateWithPattern(text, pattern, settings), [pattern, settings]);
  const strings = React.useMemo(() => ({
    ...defaultDatePickerStrings,
    months: settings.monthNames,
    shortMonths: settings.shortMonthNames,
    days: settings.dayNames,
    shortDays: settings.shortDayNames.map(d => d.charAt(0)),
  }), [settings]);
  const weekStart = (Number.isInteger(firstDayOfWeek) && firstDayOfWeek! >= 0 && firstDayOfWeek! <= 6
    ? firstDayOfWeek
    : settings.firstDayOfWeek) as React.ComponentProps<typeof DatePicker>['firstDayOfWeek'];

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

  return (
    <Field
      label={labelContent}
      required={required}
      orientation={effectiveOrientation}
      className={sharedStyles.field}
      validationState={validationState}
      validationMessage={validationMessage}
    >
      <DatePicker
        id={id}
        value={value || null}
        onSelectDate={(date: Date | null | undefined) => onChange(date ?? null)}
        placeholder={placeholder || (/ddd|MMM/.test(pattern) ? 'Select a date...' : pattern)}
        formatDate={formatDate}
        parseDateFromString={parseDateFromString}
        firstDayOfWeek={weekStart}
        allowTextInput={allowTextInput}
        strings={strings}
        aria-label={label || 'Date picker'}
        disabled={disabled}
        appearance="filled-darker"
        minDate={minDate}
        maxDate={maxDate}
      />
    </Field>
  );
};
