import { describe, it, expect } from 'vitest';
import { parseApiError } from '@/utils/error';

describe('utils/error', () => {
  describe('parseApiError', () => {
    it('handles Error instances', () => {
      const err = new Error('network failed');
      const result = parseApiError(err);
      expect(result.msg).toBe('network failed');
    });

    it('handles object with msg and code', () => {
      const result = parseApiError({ code: -1, msg: '房间不存在' });
      expect(result.msg).toBe('房间不存在');
      expect(result.code).toBe(-1);
    });

    it('handles object with msg only', () => {
      const result = parseApiError({ msg: '操作失败' });
      expect(result.msg).toBe('操作失败');
      expect(result.code).toBeUndefined();
    });

    it('handles HTTP error object (code as number)', () => {
      const result = parseApiError({ code: 404, msg: 'Not Found' });
      expect(result.code).toBe(404);
      expect(result.msg).toBe('Not Found');
    });

    it('falls back to String() for unknown types', () => {
      const result = parseApiError('some string error');
      expect(result.msg).toBe('some string error');
    });

    it('handles null gracefully', () => {
      const result = parseApiError(null);
      expect(typeof result.msg).toBe('string');
    });

    it('handles number', () => {
      const result = parseApiError(42);
      expect(result.msg).toBe('42');
    });
  });
});
