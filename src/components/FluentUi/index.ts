/**
 * Fluent UI React Components
 * Centralized exports with modular structure
 */

// React Core
export * from './React';

// Provider and Theme
export * from './Provider';

// Helpers
export * from './helpers';

// Styling
export { makeStyles, tokens } from '@fluentui/react-components';
export { useSharedStyles, useLookupStyles } from './sharedStyles';

// Custom React Components
export { SwitchFluentUi } from './SwitchFluentUi';
export { DatePickerFluentUi } from './DatePickerFluentUi';
export { CheckboxFluentUi } from './CheckboxFluentUi';
export { TableFluentUi } from './TableFluentUi';
export { InputFluentUi } from './InputFluentUi';
export { DropdownFluentUi, normalizeDropdownOptions, resolveDropdownValues } from './DropdownFluentUi';
export { AddressLookupFluentUi } from './AddressLookupFluentUi';
export { LookupFluentUi } from './LookupFluentUi';
export { FileUploadFluentUi } from './FileUploadFluentUi';
export { FieldGroupFluentUi } from './FieldGroupFluentUi';

// Components (organized by category)
export * from './Button';
export * from './Input';
export * from './Dropdown';
export * from './Field';
export * from './Tab';
export * from './Menu';
export * from './Tooltip';
export * from './Dialog';
export * from './Popover';
export * from './MessageBar';
export * from './Toast';
export * from './Progress';
export * from './Card';
export * from './Avatar';
export * from './Link';
export * from './Breadcrumb';
export * from './Accordion';
export * from './Table';
export * from './DataGrid';
export * from './Toolbar';
export { Slider, Label, SearchBox, Skeleton, SkeletonItem } from '@fluentui/react-components';

// Skeleton Components
export { TableSkeleton } from './TableSkeleton';
