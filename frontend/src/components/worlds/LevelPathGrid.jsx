import LevelNode from './LevelNode';

/** Candy-crush style winding path for 20 levels (4 rows × 5) */
function getGridPositions() {
  const rows = [];
  for (let row = 0; row < 4; row++) {
    const indices = Array.from({ length: 5 }, (_, i) => row * 5 + i);
    if (row % 2 === 1) indices.reverse();
    rows.push(indices);
  }
  return rows;
}

export default function LevelPathGrid({ levels, onLockedClick }) {
  const rows = getGridPositions();
  const levelMap = new Map(levels.map((l) => [l.inWorldIndex, l]));

  return (
    <div className="space-y-6 py-4">
      {rows.map((rowIndices, rowIdx) => (
        <div
          key={rowIdx}
          className={`flex items-center justify-center gap-3 sm:gap-6 flex-wrap ${
            rowIdx % 2 === 1 ? 'flex-row-reverse' : ''
          }`}
        >
          {rowIndices.map((idx, colIdx) => {
            const level = levelMap.get(idx);
            if (!level) return null;
            return (
              <div key={level.id} className="flex items-center gap-3 sm:gap-6">
                <LevelNode level={level} onLockedClick={onLockedClick} />
                {colIdx < rowIndices.length - 1 ? (
                  <div className="hidden sm:block w-8 h-0.5 bg-gradient-to-r from-primary/50 to-secondary/50 rounded" />
                ) : null}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
