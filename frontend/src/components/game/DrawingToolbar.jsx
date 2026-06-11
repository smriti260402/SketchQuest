import { Undo2, Redo2, Eraser, Minus, Plus } from 'lucide-react';
import Button from '../Button';

export default function DrawingToolbar({
  onUndo,
  onRedo,
  onClear,
  canUndo,
  canRedo,
  brushSize,
  onBrushChange,
  vertical = false,
}) {
  return (
    <div className={`flex ${vertical ? 'flex-col' : 'flex-wrap'} items-center gap-2`}>
      <Button variant="outline" size="sm" onClick={onUndo} disabled={!canUndo} title="Undo">
        <Undo2 size={16} />
      </Button>
      <Button variant="outline" size="sm" onClick={onRedo} disabled={!canRedo} title="Redo">
        <Redo2 size={16} />
      </Button>
      <Button variant="ghost" size="sm" onClick={onClear} title="Clear">
        <Eraser size={16} />
      </Button>
      <div className={`flex ${vertical ? 'flex-col' : 'flex-row'} items-center gap-2 panel px-3 py-2`}>
        <button type="button" onClick={() => onBrushChange(Math.max(2, brushSize - 1))} className="text-muted hover:text-text">
          <Minus size={14} />
        </button>
        <div
          className="rounded-full bg-text border-2 border-primary/40 shrink-0"
          style={{ width: Math.max(8, brushSize * 2), height: Math.max(8, brushSize * 2) }}
        />
        <button type="button" onClick={() => onBrushChange(Math.min(20, brushSize + 1))} className="text-muted hover:text-text">
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
