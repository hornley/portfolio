import type { ProjectSpreadTextures } from './bookPageRenderer';

export function createProjectSpreadCache(
  createSpread: (index: number) => ProjectSpreadTextures,
) {
  const spreads = new Map<number, ProjectSpreadTextures>();

  return {
    get(index: number) {
      let spread = spreads.get(index);
      if (!spread) {
        spread = createSpread(index);
        spreads.set(index, spread);
      }
      return spread;
    },
    retain(indices: Iterable<number>) {
      const keep = new Set(indices);
      for (const [index, spread] of spreads) {
        if (!keep.has(index)) {
          spread.dispose();
          spreads.delete(index);
        }
      }
    },
    dispose() {
      for (const spread of spreads.values()) spread.dispose();
      spreads.clear();
    },
  };
}
