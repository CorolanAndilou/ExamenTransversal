import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cl.georeporte.app',
  appName: 'GeoReporte',
  webDir: 'www',
  // Nominatim pide que cada app se identifique
  appendUserAgent: 'GeoReporte/1.0',
};

export default config;
