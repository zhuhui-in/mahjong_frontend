import { store } from '@/store';
import { parseTileCode } from '@/utils/tile';
import type { TileCode } from '@/types';

export interface UseOperationValidationReturn {
  canDiscard(tile: string): boolean;
  canChow(targetTile: string, combineTiles: [string, string]): boolean;
  canPong(): boolean;
  canKong(kongType: string, targetTile: string): boolean;
  canWin(ziMo: boolean): boolean;
}

/** Returns true if the three tiles form a valid sequence (same non-z suit, consecutive ranks). */
function isValidSequence(a: string, b: string, c: string): boolean {
  try {
    const pa = parseTileCode(a as TileCode);
    const pb = parseTileCode(b as TileCode);
    const pc = parseTileCode(c as TileCode);
    if (pa.suit !== pb.suit || pb.suit !== pc.suit) return false;
    if (pa.suit === 'z') return false;
    const ranks = [pa.rank, pb.rank, pc.rank].sort((x, y) => x - y);
    return ranks[1] === ranks[0] + 1 && ranks[2] === ranks[1] + 1;
  } catch {
    return false;
  }
}

export function useOperationValidation(): UseOperationValidationReturn {
  function isSelf(playerId: string | null): boolean {
    return playerId !== null && playerId === store.player.playerId;
  }

  function inPendingOps(action: string): boolean {
    return store.game.pendingOps.some(
      (op) => op.action === action && isSelf(op.player_id)
    );
  }

  function canDiscard(tile: string): boolean {
    return (
      store.game.gamePhase === 'discarding' &&
      isSelf(store.game.currentPlayerId) &&
      store.game.handTiles.length % 3 === 2 &&
      store.game.handTiles.includes(tile)
    );
  }

  function canChow(targetTile: string, combineTiles: [string, string]): boolean {
    if (store.game.gamePhase !== 'operation') return false;
    if (!inPendingOps('chow')) return false;
    const hand = store.game.handTiles;
    // Both combine tiles must be in hand (accounting for duplicates)
    const handCopy = [...hand];
    for (const t of combineTiles) {
      const idx = handCopy.indexOf(t);
      if (idx === -1) return false;
      handCopy.splice(idx, 1);
    }
    return isValidSequence(combineTiles[0], combineTiles[1], targetTile);
  }

  function canPong(): boolean {
    return store.game.gamePhase === 'operation' && inPendingOps('pong');
  }

  function canKong(kongType: string, _targetTile: string): boolean {
    if (kongType === 'ming') {
      return store.game.gamePhase === 'operation' && inPendingOps('kong');
    }
    // bu (补杠) or an (暗杠): must be discarding phase and self is current player
    return (
      store.game.gamePhase === 'discarding' && isSelf(store.game.currentPlayerId)
    );
  }

  function canWin(ziMo: boolean): boolean {
    if (ziMo) {
      return (
        store.game.gamePhase === 'discarding' && isSelf(store.game.currentPlayerId)
      );
    }
    return store.game.gamePhase === 'operation' && inPendingOps('win');
  }

  return { canDiscard, canChow, canPong, canKong, canWin };
}
