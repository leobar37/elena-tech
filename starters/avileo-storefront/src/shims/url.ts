export function fileURLToPath(value: URL | string): string {
  if (typeof value === 'string') return value;
  return decodeURIComponent(value.pathname);
}
