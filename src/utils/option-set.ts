/**
 * Reads the options of an Xrm.Utility.getEntityMetadata attribute's OptionSet.
 *
 * Unified Interface returns a map keyed by value: { "1": { text: "Any", value: 1 } }.
 * Older clients return { Options: [{ Label, Value }] }, where Label may be a
 * localized label object. Both shapes, and a plain array, are accepted.
 */
export function optionsFromXrmOptionSet(rawOptionSet: unknown): Array<{ label: string; value: number | string }> {
  if (!rawOptionSet || typeof rawOptionSet !== 'object') return [];
  const source = rawOptionSet as any;
  const list: any[] = Array.isArray(source.Options)
    ? source.Options
    : Array.isArray(source)
      ? source
      : Object.values(source);
  const options: Array<{ label: string; value: number | string }> = [];
  for (const option of list) {
    if (!option || typeof option !== 'object') continue;
    const value = option.value ?? option.Value;
    if (value === undefined || value === null) continue;
    const rawLabel = option.text ?? option.Label?.UserLocalizedLabel?.Label ?? option.Label;
    options.push({ label: typeof rawLabel === 'string' ? rawLabel : String(value), value });
  }
  return options;
}
