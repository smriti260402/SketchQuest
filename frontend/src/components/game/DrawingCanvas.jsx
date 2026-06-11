import { motion } from 'framer-motion';
import DrawingToolbar from './DrawingToolbar';

export default function DrawingCanvas({
  canvasRef,
  startDraw,
  draw,
  endDraw,
  onUndo,
  onRedo,
  onClear,
  canUndo,
  canRedo,
  brushSize,
  onBrushChange,
  showToolbar = true,
}) {
  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative w-full"
      >
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/20 via-transparent to-accent/10 blur-sm" />
        <div className="relative panel-elevated p-3 rounded-2xl">
          <div className="absolute inset-4 rounded-xl border border-dashed border-white/5 pointer-events-none" />
          <canvas
            ref={canvasRef}
            className="relative rounded-xl cursor-crosshair touch-none bg-[#0a0e1a] shadow-inner w-full max-w-full h-auto block mx-auto"
            style={{ maxHeight: 'min(70vh, 512px)' }}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
          />
        </div>
      </motion.div>

      {showToolbar && (
        <DrawingToolbar
          onUndo={onUndo}
          onRedo={onRedo}
          onClear={onClear}
          canUndo={canUndo}
          canRedo={canRedo}
          brushSize={brushSize}
          onBrushChange={onBrushChange}
        />
      )}
    </div>
  );
}
