import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Eraser, RotateCcw, Trash2, Sparkles } from 'lucide-react';

interface ObjectEraserCanvasProps {
  imageUrl: string;
  onApplyErase: (maskDataUrl: string) => void;
  aspectRatioClass?: string;
}

export const ObjectEraserCanvas: React.FC<ObjectEraserCanvasProps> = ({
  imageUrl,
  onApplyErase,
  aspectRatioClass = 'aspect-[4/5]',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [brushSize, setBrushSize] = useState(28);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);

  // Setup canvas with current container dimensions
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, []);

  useEffect(() => {
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  }, [setupCanvas]);

  const saveState = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setHistory(prev => [...prev.slice(-10), data]);
    }
  };

  const startDrawing = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveState();
    setIsDrawing(true);
    setHasDrawn(true);

    ctx.strokeStyle = 'rgba(236, 72, 153, 0.65)'; // Glowing translucent magenta
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (clientX: number, clientY: number) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const undo = () => {
    if (history.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const prevHistory = [...history];
    const previousState = prevHistory.pop();
    setHistory(prevHistory);

    if (previousState) {
      ctx.putImageData(previousState, 0, 0);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasDrawn(false);
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHistory([]);
    setHasDrawn(false);
  };

  const handleEraseAction = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create binary mask canvas: solid black (keep) with solid white (erase) strokes
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = canvas.width;
    maskCanvas.height = canvas.height;
    const maskCtx = maskCanvas.getContext('2d');
    if (maskCtx) {
      // Fill black
      maskCtx.fillStyle = '#000000';
      maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

      // Extract alpha from user drawn stroke layer
      const srcCtx = canvas.getContext('2d');
      if (srcCtx) {
        const srcData = srcCtx.getImageData(0, 0, canvas.width, canvas.height);
        const maskData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);

        for (let i = 0; i < srcData.data.length; i += 4) {
          const alpha = srcData.data[i + 3];
          if (alpha > 15) {
            maskData.data[i] = 255;     // R
            maskData.data[i + 1] = 255; // G
            maskData.data[i + 2] = 255; // B
            maskData.data[i + 3] = 255; // A
          }
        }
        maskCtx.putImageData(maskData, 0, 0);
      }
    }

    const binaryMaskDataUrl = maskCanvas.toDataURL('image/png');
    onApplyErase(binaryMaskDataUrl);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-lg mx-auto space-y-4">
      {/* Canvas Area */}
      <div
        ref={containerRef}
        className={`relative w-full ${aspectRatioClass} rounded-2xl overflow-hidden shadow-2xl bg-slate-950 border border-slate-800 touch-none select-none`}
      >
        <img
          src={imageUrl}
          alt="Target to erase"
          className="w-full h-full object-contain pointer-events-none"
          draggable={false}
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 cursor-crosshair z-10"
          onMouseDown={(e) => startDrawing(e.clientX, e.clientY)}
          onMouseMove={(e) => draw(e.clientX, e.clientY)}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={(e) => {
            const touch = e.touches[0];
            startDrawing(touch.clientX, touch.clientY);
          }}
          onTouchMove={(e) => {
            const touch = e.touches[0];
            draw(touch.clientX, touch.clientY);
          }}
          onTouchEnd={stopDrawing}
        />

        <div className="absolute top-3 left-3 z-20 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium text-pink-300 border border-pink-500/30 flex items-center gap-1.5">
          <Eraser className="w-3.5 h-3.5" />
          Brush over unwanted objects
        </div>
      </div>

      {/* Controls Bar */}
      <div className="w-full bg-slate-800/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-700/60 shadow-lg flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span>Size:</span>
            <input
              type="range"
              min="10"
              max="60"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-28 sm:w-36 accent-pink-500 cursor-pointer"
            />
            <span className="w-6 text-right font-mono text-pink-400">{brushSize}px</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={undo}
              disabled={history.length === 0}
              title="Undo last stroke"
              className="p-2 rounded-xl bg-slate-700/60 hover:bg-slate-700 disabled:opacity-40 text-slate-300 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={clearCanvas}
              disabled={!hasDrawn}
              title="Clear all strokes"
              className="p-2 rounded-xl bg-slate-700/60 hover:bg-slate-700 disabled:opacity-40 text-slate-300 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <button
          onClick={handleEraseAction}
          disabled={!hasDrawn}
          className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all"
        >
          <Sparkles className="w-4 h-4" />
          Erase Highlighted Area
        </button>
      </div>
    </div>
  );
};
