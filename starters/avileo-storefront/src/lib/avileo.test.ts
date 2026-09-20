import { describe, expect, it } from 'vitest';
import {
  AVILEO_API_URL,
  AVILEO_CLIENT_KEY,
  resolveAssistantEnabled,
  resolveAvileoApiUrl,
  resolveAssetUrl,
  storefrontSdkProviderConfig,
} from './avileo';

describe('resolveAvileoApiUrl', () => {
  it.each([
    {
      name: 'usa la API local cuando no hay URL configurada en desarrollo',
      configuredUrl: undefined,
      isDev: true,
      expected: 'http://localhost:5201',
    },
    {
      name: 'usa la API de producción cuando no hay URL configurada fuera de desarrollo',
      configuredUrl: undefined,
      isDev: false,
      expected: 'https://avileo.theelena.me',
    },
    {
      name: 'normaliza una URL configurada con slash final',
      configuredUrl: 'https://staging.avileo.example///',
      isDev: false,
      expected: 'https://staging.avileo.example',
    },
    {
      name: 'mantiene una URL explícita de desarrollo en vez de caer a localhost',
      configuredUrl: 'http://100.123.96.35:5201/',
      isDev: true,
      expected: 'http://100.123.96.35:5201',
    },
  ])('$name', ({ configuredUrl, isDev, expected }) => {
    expect(resolveAvileoApiUrl(configuredUrl, isDev)).toBe(expected);
  });
});

describe('resolveAssistantEnabled', () => {
  it('está activo por defecto (sin configurar)', () => {
    expect(resolveAssistantEnabled(undefined)).toBe(true);
  });

  it('se apaga solo con el valor literal "false"', () => {
    expect(resolveAssistantEnabled('false')).toBe(false);
  });

  it('cualquier otro valor lo mantiene activo', () => {
    expect(resolveAssistantEnabled('true')).toBe(true);
    expect(resolveAssistantEnabled('')).toBe(true);
  });
});

describe('storefrontSdkProviderConfig', () => {
  it('conecta el provider del SDK con presence y el flag del asistente', () => {
    expect(storefrontSdkProviderConfig.baseUrl).toBe(AVILEO_API_URL);
    expect(storefrontSdkProviderConfig.clientKey).toBe(AVILEO_CLIENT_KEY);
    expect(storefrontSdkProviderConfig.presence).toBe(true);
    expect(storefrontSdkProviderConfig.features.assistant).toBe(true);
  });
});

describe('resolveAssetUrl', () => {
  it('absolutiza rutas de assets relativas al origen de la API', () => {
    expect(resolveAssetUrl('/assets/asset-1/render', 'http://localhost:5201/')).toBe(
      'http://localhost:5201/assets/asset-1/render',
    );
  });

  it('conserva URLs absolutas y descarta vacíos', () => {
    expect(resolveAssetUrl('https://cdn.example/img.png')).toBe('https://cdn.example/img.png');
    expect(resolveAssetUrl(null)).toBeUndefined();
    expect(resolveAssetUrl(undefined)).toBeUndefined();
  });
});
