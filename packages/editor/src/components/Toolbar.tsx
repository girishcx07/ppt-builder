import React, { useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Type,
  Square,
  Circle,
  Triangle,
  Image,
  Undo,
  Redo,
  Copy,
  Pause as Paste,
  Scissors,
  ZoomIn,
  ZoomOut,
  Play,
  Save,
  Download,
  Upload,
  Palette,
  ChevronDown,
  Plus,
  Minus
} from 'lucide-react';

interface ToolbarProps {
  className?: string;
}

interface ToolbarButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  isActive?: boolean;
  disabled?: boolean;
  hasDropdown?: boolean;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  icon,
  label,
  onClick,
  isActive = false,
  disabled = false,
  hasDropdown = false
}) => {
  return (
    <button
      className={`toolbar-btn ${isActive ? 'active' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={onClick}
      disabled={disabled}
      title={label}
    >
      {icon}
      {hasDropdown && <ChevronDown size={12} className="dropdown-arrow" />}
    </button>
  );
};

const ToolbarDivider: React.FC = () => {
  return <div className="toolbar-divider" />;
};

export const Toolbar: React.FC<ToolbarProps> = ({ className = '' }) => {
  const [activeTools, setActiveTools] = useState<Set<string>>(new Set());
  const [fontSize, setFontSize] = useState('16');
  const [fontFamily, setFontFamily] = useState('Arial');

  const toggleTool = (tool: string) => {
    const newActiveTools = new Set(activeTools);
    if (newActiveTools.has(tool)) {
      newActiveTools.delete(tool);
    } else {
      newActiveTools.add(tool);
    }
    setActiveTools(newActiveTools);
  };

  const handleUndo = () => {
    console.log('Undo action');
  };

  const handleRedo = () => {
    console.log('Redo action');
  };

  const handleCopy = () => {
    console.log('Copy action');
  };

  const handlePaste = () => {
    console.log('Paste action');
  };

  const handleCut = () => {
    console.log('Cut action');
  };

  const handleSave = () => {
    console.log('Save presentation');
  };

  const handleDownload = () => {
    console.log('Download presentation');
  };

  const handleUpload = () => {
    console.log('Upload file');
  };

  const handleAddSlide = () => {
    console.log('Add new slide');
  };

  const handleDeleteSlide = () => {
    console.log('Delete slide');
  };

  const handlePlaySlideshow = () => {
    console.log('Start slideshow');
  };

  const handleInsertShape = (shape: string) => {
    console.log(`Insert ${shape} shape`);
  };

  const handleInsertImage = () => {
    console.log('Insert image');
  };

  const handleZoom = (direction: 'in' | 'out') => {
    console.log(`Zoom ${direction}`);
  };

  const handleAlignment = (alignment: string) => {
    console.log(`Set alignment: ${alignment}`);
  };

  return (
    <div className={`toolbar ${className}`}>
      {/* File Operations */}
      <div className="toolbar-section">
        <ToolbarButton icon={<Save size={18} />} label="Save" onClick={handleSave} />
        <ToolbarButton icon={<Download size={18} />} label="Download" onClick={handleDownload} />
        <ToolbarButton icon={<Upload size={18} />} label="Upload" onClick={handleUpload} />
      </div>

      <ToolbarDivider />

      {/* Undo/Redo */}
      <div className="toolbar-section">
        <ToolbarButton icon={<Undo size={18} />} label="Undo" onClick={handleUndo} />
        <ToolbarButton icon={<Redo size={18} />} label="Redo" onClick={handleRedo} />
      </div>

      <ToolbarDivider />

      {/* Clipboard */}
      <div className="toolbar-section">
        <ToolbarButton icon={<Copy size={18} />} label="Copy" onClick={handleCopy} />
        <ToolbarButton icon={<Paste size={18} />} label="Paste" onClick={handlePaste} />
        <ToolbarButton icon={<Scissors size={18} />} label="Cut" onClick={handleCut} />
      </div>

      <ToolbarDivider />

      {/* Font Controls */}
      <div className="toolbar-section">
        <select
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
          className="toolbar-select font-family-select"
        >
          <option value="Arial">Arial</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Helvetica">Helvetica</option>
          <option value="Georgia">Georgia</option>
          <option value="Verdana">Verdana</option>
        </select>

        <select
          value={fontSize}
          onChange={(e) => setFontSize(e.target.value)}
          className="toolbar-select font-size-select"
        >
          <option value="12">12</option>
          <option value="14">14</option>
          <option value="16">16</option>
          <option value="18">18</option>
          <option value="20">20</option>
          <option value="24">24</option>
          <option value="28">28</option>
          <option value="32">32</option>
          <option value="36">36</option>
          <option value="48">48</option>
        </select>
      </div>

      <ToolbarDivider />

      {/* Text Formatting */}
      <div className="toolbar-section">
        <ToolbarButton
          icon={<Bold size={18} />}
          label="Bold"
          onClick={() => toggleTool('bold')}
          isActive={activeTools.has('bold')}
        />
        <ToolbarButton
          icon={<Italic size={18} />}
          label="Italic"
          onClick={() => toggleTool('italic')}
          isActive={activeTools.has('italic')}
        />
        <ToolbarButton
          icon={<Underline size={18} />}
          label="Underline"
          onClick={() => toggleTool('underline')}
          isActive={activeTools.has('underline')}
        />
        <ToolbarButton
          icon={<Palette size={18} />}
          label="Text Color"
          hasDropdown
        />
      </div>

      <ToolbarDivider />

      {/* Alignment */}
      <div className="toolbar-section">
        <ToolbarButton
          icon={<AlignLeft size={18} />}
          label="Align Left"
          onClick={() => handleAlignment('left')}
        />
        <ToolbarButton
          icon={<AlignCenter size={18} />}
          label="Align Center"
          onClick={() => handleAlignment('center')}
        />
        <ToolbarButton
          icon={<AlignRight size={18} />}
          label="Align Right"
          onClick={() => handleAlignment('right')}
        />
        <ToolbarButton
          icon={<AlignJustify size={18} />}
          label="Justify"
          onClick={() => handleAlignment('justify')}
        />
      </div>

      <ToolbarDivider />

      {/* Insert Elements */}
      <div className="toolbar-section">
        <ToolbarButton
          icon={<Type size={18} />}
          label="Text Box"
          onClick={() => handleInsertShape('textbox')}
        />
        <ToolbarButton
          icon={<Square size={18} />}
          label="Rectangle"
          onClick={() => handleInsertShape('rectangle')}
        />
        <ToolbarButton
          icon={<Circle size={18} />}
          label="Circle"
          onClick={() => handleInsertShape('circle')}
        />
        <ToolbarButton
          icon={<Triangle size={18} />}
          label="Triangle"
          onClick={() => handleInsertShape('triangle')}
        />
        <ToolbarButton
          icon={<Image size={18} />}
          label="Insert Image"
          onClick={handleInsertImage}
        />
      </div>

      <ToolbarDivider />

      {/* Slide Management */}
      <div className="toolbar-section">
        <ToolbarButton
          icon={<Plus size={18} />}
          label="Add Slide"
          onClick={handleAddSlide}
        />
        <ToolbarButton
          icon={<Minus size={18} />}
          label="Delete Slide"
          onClick={handleDeleteSlide}
        />
      </div>

      <ToolbarDivider />

      {/* View Controls */}
      <div className="toolbar-section">
        <ToolbarButton
          icon={<ZoomIn size={18} />}
          label="Zoom In"
          onClick={() => handleZoom('in')}
        />
        <ToolbarButton
          icon={<ZoomOut size={18} />}
          label="Zoom Out"
          onClick={() => handleZoom('out')}
        />
        <ToolbarButton
          icon={<Play size={18} />}
          label="Start Slideshow"
          onClick={handlePlaySlideshow}
        />
      </div>

      <style>{`
        .toolbar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          flex-wrap: wrap;
          min-height: 48px;
        }

        .toolbar-section {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .toolbar-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          width: 32px;
          height: 32px;
          border: 1px solid transparent;
          border-radius: 4px;
          background: transparent;
          color: #495057;
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
        }

        .toolbar-btn:hover:not(.disabled) {
          background: #e9ecef;
          border-color: #dee2e6;
        }

        .toolbar-btn.active {
          background: #007bff;
          color: white;
          border-color: #0056b3;
        }

        .toolbar-btn.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .toolbar-divider {
          width: 1px;
          height: 24px;
          background: #dee2e6;
          margin: 0 4px;
        }

        .toolbar-select {
          height: 32px;
          border: 1px solid #ced4da;
          border-radius: 4px;
          background: white;
          color: #495057;
          font-size: 14px;
          cursor: pointer;
          transition: border-color 0.2s ease;
        }

        .toolbar-select:focus {
          outline: none;
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
        }

        .font-family-select {
          width: 120px;
          margin-right: 4px;
        }

        .font-size-select {
          width: 60px;
        }

        .dropdown-arrow {
          position: absolute;
          right: 2px;
          bottom: 2px;
        }

        /* Dark theme support */
        .ppt-editor.dark .toolbar {
          background: #2d3748;
          border-bottom-color: #4a5568;
        }

        .ppt-editor.dark .toolbar-btn {
          color: #e2e8f0;
        }

        .ppt-editor.dark .toolbar-btn:hover:not(.disabled) {
          background: #4a5568;
          border-color: #718096;
        }

        .ppt-editor.dark .toolbar-divider {
          background: #4a5568;
        }

        .ppt-editor.dark .toolbar-select {
          background: #4a5568;
          border-color: #718096;
          color: #e2e8f0;
        }
      `}</style>
    </div>
  );
};

export default Toolbar;