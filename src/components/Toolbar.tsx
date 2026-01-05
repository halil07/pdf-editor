import type { Tool } from '../types';

interface ToolbarProps {
  selectedTool: Tool;
  color: string;
  strokeWidth: number;
  fontSize: number;
  onToolChange: (tool: Tool) => void;
  onColorChange: (color: string) => void;
  onStrokeWidthChange: (width: number) => void;
  onFontSizeChange: (size: number) => void;
  onExport: () => void;
  onClear: () => void;
  onFileSelect: (file: File) => void;
}

const tools: { id: Tool; icon: string; label: string }[] = [
  { id: 'select', icon: '↖', label: 'Seç' },
  { id: 'pen', icon: '✎', label: 'Kalem' },
  { id: 'paint', icon: '⬤', label: 'Boya' },
  { id: 'text', icon: 'T', label: 'Metin' },
  { id: 'rectangle', icon: '▢', label: 'Dikdörtgen' },
  { id: 'circle', icon: '○', label: 'Daire' },
  { id: 'line', icon: '─', label: 'Çizgi' },
];

const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'];

export default function Toolbar({
  selectedTool,
  color,
  strokeWidth,
  fontSize,
  onToolChange,
  onColorChange,
  onStrokeWidthChange,
  onFontSizeChange,
  onExport,
  onClear,
  onFileSelect,
}: ToolbarProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div style={toolbarStyles}>
      <div style={sectionStyles}>
        <label style={labelStyles}>
          PDF Yükle:
          <input type="file" accept=".pdf" onChange={handleFileChange} style={inputStyles} />
        </label>
      </div>

      <div style={dividerStyles} />

      <div style={sectionStyles}>
        <span style={labelStyles}>Araçlar:</span>
        <div style={toolsContainerStyles}>
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => onToolChange(tool.id)}
              style={{
                ...toolButtonStyles,
                backgroundColor: selectedTool === tool.id ? '#4CAF50' : '#f0f0f0',
                color: selectedTool === tool.id ? '#fff' : '#333',
              }}
              title={tool.label}
            >
              {tool.icon}
            </button>
          ))}
        </div>
      </div>

      <div style={dividerStyles} />

      <div style={sectionStyles}>
        <span style={labelStyles}>Renk:</span>
        <div style={colorsContainerStyles}>
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => onColorChange(c)}
              style={{
                ...colorButtonStyles,
                backgroundColor: c,
                border: color === c ? '3px solid #333' : '2px solid #ccc',
              }}
              title={c}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => onColorChange(e.target.value)}
            style={colorPickerStyles}
          />
        </div>
      </div>

      <div style={dividerStyles} />

      <div style={sectionStyles}>
        <label style={labelStyles}>
          Kalınlık: {strokeWidth}px
          <input
            type="range"
            min="1"
            max="20"
            value={strokeWidth}
            onChange={(e) => onStrokeWidthChange(Number(e.target.value))}
            style={sliderStyles}
          />
        </label>
      </div>

      {selectedTool === 'text' && (
        <>
          <div style={dividerStyles} />
          <div style={sectionStyles}>
            <label style={labelStyles}>
              Font Boyutu: {fontSize}px
              <input
                type="range"
                min="12"
                max="72"
                value={fontSize}
                onChange={(e) => onFontSizeChange(Number(e.target.value))}
                style={sliderStyles}
              />
            </label>
          </div>
        </>
      )}

      <div style={dividerStyles} />

      <div style={sectionStyles}>
        <button onClick={onClear} style={{ ...actionButtonStyles, backgroundColor: '#f44336' }}>
          Temizle
        </button>
        <button onClick={onExport} style={{ ...actionButtonStyles, backgroundColor: '#2196F3' }}>
          Dışa Aktar
        </button>
      </div>
    </div>
  );
}

const toolbarStyles: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '10px',
  padding: '15px',
  backgroundColor: '#2c3e50',
  alignItems: 'center',
  boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
};

const sectionStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

const dividerStyles: React.CSSProperties = {
  width: '1px',
  height: '40px',
  backgroundColor: '#455a64',
  margin: '0 5px',
};

const labelStyles: React.CSSProperties = {
  color: '#fff',
  fontSize: '14px',
  fontWeight: 'bold',
  whiteSpace: 'nowrap',
};

const inputStyles: React.CSSProperties = {
  color: '#fff',
  fontSize: '12px',
};

const toolsContainerStyles: React.CSSProperties = {
  display: 'flex',
  gap: '5px',
};

const toolButtonStyles: React.CSSProperties = {
  width: '36px',
  height: '36px',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '18px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.2s',
};

const colorsContainerStyles: React.CSSProperties = {
  display: 'flex',
  gap: '5px',
  alignItems: 'center',
};

const colorButtonStyles: React.CSSProperties = {
  width: '24px',
  height: '24px',
  borderRadius: '4px',
  cursor: 'pointer',
  padding: '0',
};

const colorPickerStyles: React.CSSProperties = {
  width: '30px',
  height: '30px',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  padding: '0',
};

const sliderStyles: React.CSSProperties = {
  width: '100px',
  cursor: 'pointer',
};

const actionButtonStyles: React.CSSProperties = {
  padding: '10px 20px',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: 'bold',
  transition: 'background-color 0.2s',
};
