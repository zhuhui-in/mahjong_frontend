import type { ApiResult } from './types';

export class ApiClient {
  baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<ApiResult<T>> {
    const url = `${this.baseURL}${path}`;
    const init: RequestInit = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body !== undefined) {
      init.body = JSON.stringify(body);
    }

    const response = await fetch(url, init);

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      let msg = `HTTP ${response.status}`;
      try {
        const json = JSON.parse(text) as { msg?: string };
        if (json.msg) msg = json.msg;
      } catch {
        // ignore
      }
      throw { code: response.status, msg };
    }

    return response.json() as Promise<ApiResult<T>>;
  }

  async get<T>(path: string, params?: Record<string, string>): Promise<ApiResult<T>> {
    let fullPath = path;
    if (params && Object.keys(params).length > 0) {
      const qs = new URLSearchParams(params).toString();
      fullPath = `${path}?${qs}`;
    }
    return this.request<T>('GET', fullPath);
  }

  async post<T>(path: string, body?: unknown): Promise<ApiResult<T>> {
    return this.request<T>('POST', path, body);
  }
}

export const apiClient = new ApiClient(
  (import.meta.env.VITE_API_BASE as string | undefined) ?? ''
);
