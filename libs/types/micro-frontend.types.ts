/**
 * Type definitions for micro frontend architecture
 */

export interface MicroFrontendConfig {
  name: string;
  remoteEntry: string;
  exposedModule: string;
  routePath: string;
  type: 'ngmodule' | 'standalone';
  fallbackComponent?: any;
}

export interface MicroFrontendManifest {
  name: string;
  version: string;
  remoteEntry: string;
  exposedModules: {
    [key: string]: string;
  };
  sharedDependencies: {
    [key: string]: string;
  };
  routes: any[];
  metadata: {
    type: 'ngmodule' | 'standalone';
    description?: string;
    author?: string;
    tags?: string[];
  };
}

export interface LoadedMicroFrontend {
  name: string;
  instance: any;
  routes: any[];
  status: 'loading' | 'loaded' | 'error' | 'unloaded';
  error?: Error;
  loadTime: number;
}

export interface MicroFrontendEvent {
  source: string;
  target?: string;
  type: string;
  payload: any;
  timestamp: number;
}