export type Tool = 'select' | 'pen' | 'paint' | 'text' | 'rectangle' | 'circle' | 'line';

export interface DrawingElement {
  id: string;
  type: Tool;
  x: number;
  y: number;
  width?: number;
  height?: number;
  points?: { x: number; y: number }[];
  color: string;
  strokeWidth: number;
  text?: string;
  fontSize?: number;
  endX?: number;
  endY?: number;
  pageNumber: number;
}

export interface PDFEditorState {
  elements: DrawingElement[];
  selectedTool: Tool;
  selectedElement: string | null;
  color: string;
  strokeWidth: number;
  fontSize: number;
}
