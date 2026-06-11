import { useCallback, useEffect, useRef, useState } from 'react';

const CANVAS_SIZE = 512;

export function useDrawingCanvas(brushSize = 4) {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const drawingRef = useRef(false);
  const historyRef = useRef([]);
  const redoRef = useRef([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const syncHistoryState = useCallback(() => {
    setCanUndo(historyRef.current.length > 1);
    setCanRedo(redoRef.current.length > 0);
  }, []);

  const saveSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const snap = canvas.toDataURL('image/png');
    historyRef.current.push(snap);
    if (historyRef.current.length > 50) historyRef.current.shift();
    redoRef.current = [];
    syncHistoryState();
  }, [syncHistoryState]);

  const restoreSnapshot = useCallback((dataUrl) => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx || !dataUrl) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.drawImage(img, 0, 0);
    };
    img.src = dataUrl;
  }, []);

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_SIZE * dpr;
    canvas.height = CANVAS_SIZE * dpr;
    canvas.style.width = `${CANVAS_SIZE}px`;
    canvas.style.height = `${CANVAS_SIZE}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#e8ecf4';
    ctx.lineWidth = brushSize;
    ctxRef.current = ctx;

    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    historyRef.current = [canvas.toDataURL('image/png')];
    redoRef.current = [];
    syncHistoryState();
  }, [brushSize, syncHistoryState]);

  useEffect(() => {
    initCanvas();
  }, [initCanvas]);

  useEffect(() => {
    if (ctxRef.current) ctxRef.current.lineWidth = brushSize;
  }, [brushSize]);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDraw = useCallback(
    (e) => {
      e.preventDefault();
      const ctx = ctxRef.current;
      if (!ctx) return;
      const { x, y } = getPos(e);
      drawingRef.current = true;
      ctx.beginPath();
      ctx.moveTo(x, y);
    },
    []
  );

  const draw = useCallback((e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const ctx = ctxRef.current;
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  }, []);

  const endDraw = useCallback(() => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    saveSnapshot();
  }, [saveSnapshot]);

  const undo = useCallback(() => {
    if (historyRef.current.length <= 1) return;
    const current = historyRef.current.pop();
    redoRef.current.push(current);
    restoreSnapshot(historyRef.current[historyRef.current.length - 1]);
    syncHistoryState();
  }, [restoreSnapshot, syncHistoryState]);

  const redo = useCallback(() => {
    if (redoRef.current.length === 0) return;
    const snap = redoRef.current.pop();
    historyRef.current.push(snap);
    restoreSnapshot(snap);
    syncHistoryState();
  }, [restoreSnapshot, syncHistoryState]);

  const clear = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    saveSnapshot();
  }, [saveSnapshot]);

  const toDataURL = useCallback(() => {
    return canvasRef.current?.toDataURL('image/png') || '';
  }, []);

  const isEmpty = useCallback(() => {
    return historyRef.current.length <= 1;
  }, []);

  return {
    canvasRef,
    startDraw,
    draw,
    endDraw,
    undo,
    redo,
    clear,
    canUndo,
    canRedo,
    toDataURL,
    isEmpty,
    CANVAS_SIZE,
  };
}
