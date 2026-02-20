/** 从 API 响应或异常解析可展示的错误信息 */
export function parseApiError(error: unknown): { code?: number; msg: string } {
  if (error instanceof Error) {
    return { msg: error.message };
  }
  if (
    error !== null &&
    typeof error === 'object' &&
    'msg' in error &&
    typeof (error as { msg: unknown }).msg === 'string'
  ) {
    const e = error as { code?: unknown; msg: string };
    return {
      code: typeof e.code === 'number' ? e.code : undefined,
      msg: e.msg,
    };
  }
  return { msg: String(error) };
}
