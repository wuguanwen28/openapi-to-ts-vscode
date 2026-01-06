import { Configuration, Methods as MethodsType } from 'wgw-openapi-to-ts';
type Methods = MethodsType | 'patch' | 'options' | 'head';

export { Methods };

export interface Route {
  method: Methods;
  path: string;
}

export interface ReceiveData {
  isMock?: boolean;
  isReplace?: boolean;
  servicePath?: string;
  schemaPath: string;
  routes: Route[];
  type?: 'submit' | 'info';
}

export interface RoutesOptions {
  name: string;
  description?: string;
  routes: Array<Route & { summary: string }>;
}

export interface SendData {
  errorMessage?: string;
  success?: boolean;
  type?: 'init-config';
  config?: {
    schemaPaths?: Configuration['schemaPaths'];
    routesOptions?: RoutesOptions[];
    formData?: Partial<ReceiveData>;
  };
  source: 'vscode' | 'webview';
}

export interface ChannelData {
  routes?: Route[];
  schemaPath: string;
  source: 'webview';
  type: 'submit' | 'info';
}
