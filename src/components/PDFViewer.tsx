import { useState, useCallback, useMemo } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import PDFCanvas from './PDFCanvas';
import type { DrawingElement, Tool } from '../types';
import { PDFDocument, rgb } from 'pdf-lib';

import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

import Toolbar from './Toolbar';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  pdfFile: string;
}

export default function PDFViewer({ pdfFile }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number }>({
    width: 800,
    height: 1000,
  });

  const [selectedTool, setSelectedTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#FF0000');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [fontSize, setFontSize] = useState(24);

  const [elements, setElements] = useState<DrawingElement[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });

  // Sadece o anki sayfadaki elementleri filtrele
  const currentPageElements = useMemo(() => {
    return elements.filter(el => el.pageNumber === currentPage);
  }, [elements, currentPage]);

  const handleLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  }, []);

  const handlePageRenderSuccess = useCallback((page: any) => {
    const { width, height } = page.getViewport({ scale: 1 });
    setPageDimensions({ width, height });
  }, []);

  const handleDrawStart = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (selectedTool === 'text') {
      const text = prompt('Metin girin:', '');
      if (text) {
        const canvas = e.currentTarget;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setElements((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            type: 'text',
            x,
            y,
            text,
            color,
            fontSize,
            strokeWidth,
            pageNumber: currentPage,
          },
        ]);
      }
      return;
    }

    setIsDrawing(true);
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setStartPos({ x, y });
    setCurrentPos({ x, y });
  }, [selectedTool, color, fontSize, strokeWidth, currentPage]);

  const handleDrawMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCurrentPos({ x, y });

    if (selectedTool === 'pen' || selectedTool === 'paint') {
      setElements((prev) => {
        const lastElement = prev[prev.length - 1];
        if (lastElement && (lastElement.type === 'pen' || lastElement.type === 'paint') && lastElement.pageNumber === currentPage) {
          const updatedElement = {
            ...lastElement,
            points: [...(lastElement.points || []), { x, y }],
          };
          return [...prev.slice(0, -1), updatedElement];
        }
        return prev;
      });
    }
  }, [isDrawing, selectedTool, currentPage]);

  const handleDrawEnd = useCallback(() => {
    if (!isDrawing) return;

    const { x: startX, y: startY } = startPos;
    const { x: currentX, y: currentY } = currentPos;

    let newElement: DrawingElement | null = null;

    switch (selectedTool) {
      case 'pen':
        newElement = {
          id: Date.now().toString(),
          type: 'pen',
          x: startX,
          y: startY,
          points: [{ x: startX, y: startY }, { x: currentX, y: currentY }],
          color,
          strokeWidth,
          pageNumber: currentPage,
        };
        break;

      case 'paint':
        newElement = {
          id: Date.now().toString(),
          type: 'paint',
          x: startX,
          y: startY,
          points: [{ x: startX, y: startY }, { x: currentX, y: currentY }],
          color,
          strokeWidth,
          pageNumber: currentPage,
        };
        break;

      case 'rectangle':
        newElement = {
          id: Date.now().toString(),
          type: 'rectangle',
          x: startX,
          y: startY,
          width: currentX - startX,
          height: currentY - startY,
          color,
          strokeWidth,
          pageNumber: currentPage,
        };
        break;

      case 'circle':
        const radius = Math.sqrt(Math.pow(currentX - startX, 2) + Math.pow(currentY - startY, 2));
        newElement = {
          id: Date.now().toString(),
          type: 'circle',
          x: startX - radius,
          y: startY - radius,
          width: radius * 2,
          height: radius * 2,
          color,
          strokeWidth,
          pageNumber: currentPage,
        };
        break;

      case 'line':
        newElement = {
          id: Date.now().toString(),
          type: 'line',
          x: startX,
          y: startY,
          endX: currentX,
          endY: currentY,
          color,
          strokeWidth,
          pageNumber: currentPage,
        };
        break;
    }

    if (newElement) {
      setElements((prev) => [...prev, newElement]);
    }

    setIsDrawing(false);
  }, [isDrawing, startPos, currentPos, selectedTool, color, strokeWidth, currentPage]);

  const handleClear = useCallback(() => {
    if (confirm('Tüm çizimleri temizlemek istediğinizden emin misiniz?')) {
      setElements([]);
    }
  }, []);

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16) / 255,
          g: parseInt(result[2], 16) / 255,
          b: parseInt(result[3], 16) / 255,
        }
      : { r: 0, g: 0, b: 0 };
  };

  const handleExport = useCallback(async () => {
    try {
      const pdfBytes = await fetch(pdfFile).then((res) => res.arrayBuffer());
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const pages = pdfDoc.getPages();

      // Her sayfaya ait elementleri doğru sayfaya yaz
      for (let pageIndex = 0; pageIndex < pages.length; pageIndex++) {
        const page = pages[pageIndex];
        const { height } = page.getSize();
        const pageNumber = pageIndex + 1;

        // Bu sayfadaki elementleri filtrele
        const pageElements = elements.filter(el => el.pageNumber === pageNumber);

        for (const element of pageElements) {
          const rgbColor = hexToRgb(element.color);

          switch (element.type) {
            case 'pen':
            case 'paint':
              if (element.points && element.points.length > 1) {
                for (let i = 1; i < element.points.length; i++) {
                  page.drawLine({
                    start: {
                      x: element.points[i - 1].x,
                      y: height - element.points[i - 1].y,
                    },
                    end: {
                      x: element.points[i].x,
                      y: height - element.points[i].y,
                    },
                    thickness: element.type === 'paint' ? element.strokeWidth * 3 : element.strokeWidth,
                    color: rgb(rgbColor.r, rgbColor.g, rgbColor.b),
                    opacity: 1,
                  });
                }
              }
              break;

            case 'text':
              if (element.text) {
                page.drawText(element.text, {
                  x: element.x,
                  y: height - element.y - (element.fontSize || 24),
                  size: element.fontSize || 24,
                  font: await pdfDoc.embedFont('Helvetica'),
                  color: rgb(rgbColor.r, rgbColor.g, rgbColor.b),
                });
              }
              break;

            case 'rectangle':
              if (element.width !== undefined && element.height !== undefined) {
                page.drawRectangle({
                  x: element.x,
                  y: height - element.y - element.height,
                  width: element.width,
                  height: element.height,
                  borderColor: rgb(rgbColor.r, rgbColor.g, rgbColor.b),
                  borderWidth: element.strokeWidth,
                });
              }
              break;

            case 'circle':
              if (element.width !== undefined) {
                page.drawEllipse({
                  x: element.x + element.width / 2,
                  y: height - element.y - (element.height || element.width) / 2,
                  xScale: Math.abs(element.width / 2),
                  yScale: Math.abs((element.height || element.width) / 2),
                  borderColor: rgb(rgbColor.r, rgbColor.g, rgbColor.b),
                  borderWidth: element.strokeWidth,
                });
              }
              break;

            case 'line':
              if (element.endX !== undefined && element.endY !== undefined) {
                page.drawLine({
                  start: { x: element.x, y: height - element.y },
                  end: { x: element.endX, y: height - element.endY },
                  thickness: element.strokeWidth,
                  color: rgb(rgbColor.r, rgbColor.g, rgbColor.b),
                });
              }
              break;
          }
        }
      }

      const modifiedPdfBytes = await pdfDoc.save();
      const blob = new Blob([modifiedPdfBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'edited-document.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert('PDF dışa aktarılırken hata oluştu!');
    }
  }, [pdfFile, elements]);

  const handleFileSelect = useCallback((_file: File) => {
    window.location.reload();
  }, []);

  return (
    <div style={containerStyles}>
      <div style={pageNavStyles}>
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage <= 1}
          style={navButtonStyles}
        >
          ← Önceki
        </button>
        <span style={pageInfoStyles}>
          Sayfa {currentPage} / {numPages}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
          disabled={currentPage >= numPages}
          style={navButtonStyles}
        >
          Sonraki →
        </button>
      </div>

      <div style={viewerStyles}>
        <Document
          file={pdfFile}
          onLoadSuccess={handleLoadSuccess}
          loading={<div style={loadingStyles}>PDF yükleniyor...</div>}
        >
          <div style={pageWrapperStyles}>
            <Page
              pageNumber={currentPage}
              width={pageDimensions.width}
              onRenderSuccess={handlePageRenderSuccess}
              renderTextLayer={false}
              renderAnnotationLayer={false}
            />
            <PDFCanvas
              width={pageDimensions.width}
              height={pageDimensions.height}
              elements={currentPageElements}
              currentTool={selectedTool}
              color={color}
              strokeWidth={strokeWidth}
              fontSize={fontSize}
              isDrawing={isDrawing}
              startX={startPos.x}
              startY={startPos.y}
              currentX={currentPos.x}
              currentY={currentPos.y}
              onDrawStart={handleDrawStart}
              onDrawMove={handleDrawMove}
              onDrawEnd={handleDrawEnd}
            />
          </div>
        </Document>
      </div>

      <div style={toolbarContainerStyles}>
        <div style={{ minWidth: '100%' }}>
          <Toolbar
            selectedTool={selectedTool}
            color={color}
            strokeWidth={strokeWidth}
            fontSize={fontSize}
            onToolChange={setSelectedTool}
            onColorChange={setColor}
            onStrokeWidthChange={setStrokeWidth}
            onFontSizeChange={setFontSize}
            onExport={handleExport}
            onClear={handleClear}
            onFileSelect={handleFileSelect}
          />
        </div>
      </div>
    </div>
  );
}

const containerStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  backgroundColor: '#1a1a1a',
};

const pageNavStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '20px',
  padding: '15px',
  backgroundColor: '#2c3e50',
  color: '#fff',
};

const navButtonStyles: React.CSSProperties = {
  padding: '8px 16px',
  backgroundColor: '#3498db',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '14px',
};

const pageInfoStyles: React.CSSProperties = {
  fontSize: '16px',
  fontWeight: 'bold',
};

const viewerStyles: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'flex-start',
  overflow: 'auto',
  padding: '20px',
  backgroundColor: '#1a1a1a',
};

const pageWrapperStyles: React.CSSProperties = {
  position: 'relative',
  display: 'inline-block',
  boxShadow: '0 0 20px rgba(0,0,0,0.5)',
};

const loadingStyles: React.CSSProperties = {
  color: '#fff',
  fontSize: '18px',
  padding: '50px',
};

const toolbarContainerStyles: React.CSSProperties = {
  position: 'sticky',
  bottom: 0,
  backgroundColor: '#2c3e50',
  zIndex: 1000,
};
