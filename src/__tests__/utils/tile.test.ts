import { describe, it, expect } from 'vitest';
import { parseTileCode, sortTiles, getTileImagePath } from '@/utils/tile';
import type { TileCode } from '@/types';

describe('utils/tile', () => {
  describe('parseTileCode', () => {
    it.each([
      ['1m', 'm', 1],
      ['9m', 'm', 9],
      ['1p', 'p', 1],
      ['9p', 'p', 9],
      ['1s', 's', 1],
      ['9s', 's', 9],
      ['1z', 'z', 1],
      ['7z', 'z', 7],
    ] as [TileCode, string, number][])(
      'parses %s → suit=%s rank=%d',
      (tile, suit, rank) => {
        expect(parseTileCode(tile)).toEqual({ suit, rank });
      }
    );
  });

  describe('sortTiles', () => {
    it('sorts by suit order: m < p < s < z', () => {
      const tiles: TileCode[] = ['1s', '1z', '1p', '1m'];
      expect(sortTiles(tiles)).toEqual(['1m', '1p', '1s', '1z']);
    });

    it('sorts by rank within same suit', () => {
      const tiles: TileCode[] = ['9m', '3m', '1m', '5m'];
      expect(sortTiles(tiles)).toEqual(['1m', '3m', '5m', '9m']);
    });

    it('handles mixed suit and rank', () => {
      const tiles: TileCode[] = ['3p', '2m', '1s', '4z', '1m', '9p'];
      const sorted = sortTiles(tiles);
      expect(sorted).toEqual(['1m', '2m', '3p', '9p', '1s', '4z']);
    });

    it('does not mutate original array', () => {
      const tiles: TileCode[] = ['9m', '1m'];
      const original = [...tiles];
      sortTiles(tiles);
      expect(tiles).toEqual(original);
    });

    it('handles empty array', () => {
      expect(sortTiles([])).toEqual([]);
    });

    it('handles single tile', () => {
      expect(sortTiles(['5p'])).toEqual(['5p']);
    });
  });

  describe('getTileImagePath', () => {
    it('returns a non-empty string', () => {
      const path = getTileImagePath('3m');
      expect(typeof path).toBe('string');
      expect(path.length).toBeGreaterThan(0);
    });

    it('returns a string (data URI or URL)', () => {
      // In the build environment it resolves to a URL; in the test environment
      // Vite may inline as a data URI — either way it must be a non-empty string.
      const path = getTileImagePath('7z');
      expect(typeof path).toBe('string');
      expect(path.length).toBeGreaterThan(0);
    });

    it('returns different values for different tiles', () => {
      expect(getTileImagePath('1m')).not.toBe(getTileImagePath('1p'));
    });
  });
});
