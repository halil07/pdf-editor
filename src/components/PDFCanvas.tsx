import { useRef, useEffect } from 'react';
import type { DrawingElement, Tool } from '../types';

interface PDFCanvasProps {
  width: number;
  height: number;
  elements: DrawingElement[];
  currentTool: Tool;
  color: string;
  strokeWidth: number;
  fontSize: number;
  isDrawing: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  onDrawStart: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onDrawMove: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onDrawEnd: () => void;
}

export default function PDFCanvas({
  width,
  height,
  elements,
  currentTool,
  color,
  strokeWidth,
  fontSize,
  isDrawing,
  startX,
  startY,
  currentX,
  currentY,
  onDrawStart,
  onDrawMove,
  onDrawEnd,
}: PDFCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    elements.forEach((element) => {
      ctx.strokeStyle = element.color;
      ctx.fillStyle = element.color;
      ctx.lineWidth = element.strokeWidth;

      switch (element.type) {
        case 'pen':
          if (element.points && element.points.length > 1) {
            ctx.beginPath();
            ctx.moveTo(element.points[0].x, element.points[0].y);
            for (let i = 1; i < element.points.length; i++) {
              ctx.lineTo(element.points[i].x, element.points[i].y);
            }
            ctx.stroke();
          }
          break;

        case 'paint':
          if (element.points && element.points.length > 1) {
            ctx.lineWidth = element.strokeWidth * 3;
            ctx.beginPath();
            ctx.moveTo(element.points[0].x, element.points[0].y);
            for (let i = 1; i < element.points.length; i++) {
              ctx.lineTo(element.points[i].x, element.points[i].y);
            }
            ctx.stroke();
            ctx.lineWidth = element.strokeWidth;
          }
          break;

        case 'text':
          if (element.text && element.fontSize) {
            ctx.font = `${element.fontSize}px Arial`;
            ctx.fillText(element.text, element.x, element.y + element.fontSize);
          }
          break;

        case 'rectangle':
          if (element.width !== undefined && element.height !== undefined) {
            ctx.strokeRect(element.x, element.y, element.width, element.height);
          }
          break;

        case 'circle':
          if (element.width !== undefined) {
            const radius = Math.abs(element.width / 2);
            const centerX = element.x + element.width / 2;
            const centerY = element.y + (element.height || element.width) / 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;

        case 'line':
          if (element.endX !== undefined && element.endY !== undefined) {
            ctx.beginPath();
            ctx.moveTo(element.x, element.y);
            ctx.lineTo(element.endX, element.endY);
            ctx.stroke();
          }
          break;
      }
    });

    // Draw current shape being created
    if (isDrawing && currentTool !== 'pen' && currentTool !== 'paint' && currentTool !== 'select') {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = strokeWidth;

      switch (currentTool) {
        case 'rectangle':
          ctx.strokeRect(startX, startY, currentX - startX, currentY - startY);
          break;

        case 'circle':
          const radius = Math.sqrt(Math.pow(currentX - startX, 2) + Math.pow(currentY - startY, 2));
          ctx.beginPath();
          ctx.arc(startX, startY, radius, 0, Math.PI * 2);
          ctx.stroke();
          break;

        case 'line':
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(currentX, currentY);
          ctx.stroke();
          break;

        case 'text':
          ctx.font = `${fontSize}px Arial`;
          ctx.fillText('Text', startX, startY + fontSize);
          break;
      }
    }
  }, [elements, width, height, currentTool, color, strokeWidth, fontSize, isDrawing, startX, startY, currentX, currentY]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    pointsRef.current = [{ x, y }];
    onDrawStart(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (currentTool === 'pen' || currentTool === 'paint') {
      pointsRef.current.push({ x, y });
    }

    onDrawMove(e);
  };

  const handleMouseUp = () => {
    pointsRef.current = [];
    onDrawEnd();
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ position: 'absolute', top: 0, left: 0, cursor: 'crosshair' }}
    />
  );
}
