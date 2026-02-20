import type { TileCode } from '../types';

const SUIT_ORDER: Record<string, number> = { m: 0, p: 1, s: 2, z: 3 };

/** 解析牌面代码，返回花色与数字 */
export function parseTileCode(tile: TileCode): { suit: string; rank: number } {
  const suit = tile.slice(-1);
  const rank = parseInt(tile.slice(0, -1), 10);
  return { suit, rank };
}

/** 牌面排序：万 < 筒 < 条 < 字，同花色按数字升序 */
export function sortTiles(tiles: TileCode[]): TileCode[] {
  return [...tiles].sort((a, b) => {
    const pa = parseTileCode(a);
    const pb = parseTileCode(b);
    const suitDiff = (SUIT_ORDER[pa.suit] ?? 99) - (SUIT_ORDER[pb.suit] ?? 99);
    return suitDiff !== 0 ? suitDiff : pa.rank - pb.rank;
  });
}

/** 根据牌面代码返回 SVG 资源的 URL（通过 Vite 的 import.meta.url 解析） */
export function getTileImagePath(tile: TileCode): string {
  return new URL(`../assets/tiles/${tile}.svg`, import.meta.url).href;
}
