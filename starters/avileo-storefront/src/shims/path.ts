function normalize(path: string): string {
  const isAbsolute = path.startsWith('/');
  const segments = path.split('/');
  const normalized: string[] = [];

  for (const segment of segments) {
    if (!segment || segment === '.') continue;
    if (segment === '..') {
      if (normalized.length > 0 && normalized.at(-1) !== '..') {
        normalized.pop();
      } else if (!isAbsolute) {
        normalized.push('..');
      }
      continue;
    }
    normalized.push(segment);
  }

  const result = normalized.join('/');
  if (isAbsolute) return result ? `/${result}` : '/';
  return result || '.';
}

function basename(path: string, suffix?: string): string {
  const name = path.slice(path.lastIndexOf('/') + 1);
  return suffix && name.endsWith(suffix) ? name.slice(0, -suffix.length) : name;
}

function dirname(path: string): string {
  const normalized = path.replace(/\/+$|^$/, '');
  const separator = normalized.lastIndexOf('/');
  if (separator < 0) return '.';
  if (separator === 0) return '/';
  return normalized.slice(0, separator);
}

function extname(path: string): string {
  const name = basename(path);
  const extension = name.lastIndexOf('.');
  return extension > 0 ? name.slice(extension) : '';
}

function join(...parts: string[]): string {
  return normalize(parts.filter(Boolean).join('/'));
}

const path = { basename, dirname, extname, join, normalize, sep: '/' };

export default path;
