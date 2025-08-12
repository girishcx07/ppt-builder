import type { Presentation, Slide, SlideElement } from '@ppt-builder/types';

/**
 * Export formats supported by the editor
 */
export type ExportFormat = 'json' | 'pptx' | 'pdf' | 'html' | 'png' | 'svg';

/**
 * Export options for different formats
 */
export interface ExportOptions {
  format: ExportFormat;
  quality?: number; // For image exports (0-1)
  includeNotes?: boolean;
  slideRange?: { start: number; end: number };
  backgroundColor?: string;
  scale?: number; // For image exports
  pageSize?: 'A4' | 'letter' | 'custom';
  customSize?: { width: number; height: number };
}

/**
 * Export result containing data and metadata
 */
export interface ExportResult {
  data: Blob | string;
  filename: string;
  mimeType: string;
  size: number;
}

/**
 * Export presentation to JSON format
 */
export const exportToJSON = (
  presentation: Presentation,
  options?: Partial<ExportOptions>
): ExportResult => {
  const exportData = {
    ...presentation,
    exportedAt: new Date().toISOString(),
    exportOptions: options,
  };

  // Apply slide range if specified
  if (options?.slideRange) {
    const { start, end } = options.slideRange;
    exportData.slides = presentation.slides.slice(start, end + 1);
  }

  const jsonString = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  
  return {
    data: blob,
    filename: `${presentation.title}.json`,
    mimeType: 'application/json',
    size: blob.size,
  };
};

/**
 * Import presentation from JSON
 */
export const importFromJSON = (jsonData: string): Presentation => {
  try {
    const data = JSON.parse(jsonData);
    
    // Validate required fields
    if (!data.id || !data.title || !Array.isArray(data.slides)) {
      throw new Error('Invalid presentation format');
    }

    // Clean up export metadata
    delete data.exportedAt;
    delete data.exportOptions;

    return data as Presentation;
  } catch (error) {
    throw new Error(`Failed to import presentation: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

/**
 * Export presentation to HTML format
 */
export const exportToHTML = (
  presentation: Presentation,
  options?: Partial<ExportOptions>
): ExportResult => {
  const slides = options?.slideRange 
    ? presentation.slides.slice(options.slideRange.start, options.slideRange.end + 1)
    : presentation.slides;

  const html = generateHTMLPresentation(presentation, slides, options);
  const blob = new Blob([html], { type: 'text/html' });
  
  return {
    data: blob,
    filename: `${presentation.title}.html`,
    mimeType: 'text/html',
    size: blob.size,
  };
};

/**
 * Generate HTML presentation
 */
const generateHTMLPresentation = (
  presentation: Presentation,
  slides: Slide[],
  options?: Partial<ExportOptions>
): string => {
  const theme = presentation.theme;
  
  const css = `
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { 
        font-family: ${theme.fonts?.body || 'Arial'}, sans-serif;
        background: ${theme.colors.background};
        overflow: hidden;
      }
      .presentation { 
        width: 100vw; 
        height: 100vh; 
        position: relative;
      }
      .slide {
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
        display: none;
        overflow: hidden;
      }
      .slide.active { display: block; }
      .slide-content {
        width: 1920px;
        height: 1080px;
        transform-origin: top left;
        position: relative;
      }
      .element {
        position: absolute;
        pointer-events: none;
      }
      .text-element {
        display: flex;
        align-items: flex-start;
        justify-content: flex-start;
        word-wrap: break-word;
        overflow-wrap: break-word;
      }
      .image-element img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .shape-element {
        border-radius: 0;
      }
      .controls {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 1000;
        background: rgba(0,0,0,0.8);
        padding: 10px;
        border-radius: 8px;
        color: white;
      }
      .controls button {
        background: #3b82f6;
        color: white;
        border: none;
        padding: 8px 16px;
        margin: 0 4px;
        border-radius: 4px;
        cursor: pointer;
      }
      .controls button:hover {
        background: #2563eb;
      }
      .controls button:disabled {
        background: #6b7280;
        cursor: not-allowed;
      }
      .slide-number {
        position: absolute;
        bottom: 10px;
        right: 10px;
        background: rgba(0,0,0,0.7);
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
      }
    </style>
  `;

  const slideElements = slides.map((slide, index) => {
    const elements = slide.elements.map(element => renderElementToHTML(element)).join('');
    
    return `
      <div class="slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
        <div class="slide-content" style="background: ${slide?.background?.type === 'color' ? slide.background.value : '#ffffff'}">
          ${elements}
        </div>
        <div class="slide-number">${index + 1} / ${slides.length}</div>
      </div>
    `;
  }).join('');

  const javascript = `
    <script>
      let currentSlide = 0;
      const slides = document.querySelectorAll('.slide');
      const totalSlides = slides.length;
      
      function showSlide(n) {
        slides[currentSlide].classList.remove('active');
        currentSlide = (n + totalSlides) % totalSlides;
        slides[currentSlide].classList.add('active');
        updateControls();
      }
      
      function nextSlide() {
        showSlide(currentSlide + 1);
      }
      
      function prevSlide() {
        showSlide(currentSlide - 1);
      }
      
      function updateControls() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const slideInfo = document.getElementById('slideInfo');
        
        slideInfo.textContent = \`\${currentSlide + 1} / \${totalSlides}\`;
        prevBtn.disabled = currentSlide === 0;
        nextBtn.disabled = currentSlide === totalSlides - 1;
      }
      
      // Keyboard navigation
      document.addEventListener('keydown', (e) => {
        switch(e.key) {
          case 'ArrowRight':
          case ' ':
            e.preventDefault();
            nextSlide();
            break;
          case 'ArrowLeft':
            e.preventDefault();
            prevSlide();
            break;
          case 'Home':
            e.preventDefault();
            showSlide(0);
            break;
          case 'End':
            e.preventDefault();
            showSlide(totalSlides - 1);
            break;
        }
      });
      
      // Auto-scale presentation to fit screen
      function scalePresentation() {
        const slideContent = document.querySelector('.slide-content');
        const container = document.querySelector('.presentation');
        const scaleX = container.clientWidth / 1920;
        const scaleY = container.clientHeight / 1080;
        const scale = Math.min(scaleX, scaleY);
        
        slideContent.style.transform = \`scale(\${scale})\`;
      }
      
      window.addEventListener('load', () => {
        scalePresentation();
        updateControls();
      });
      
      window.addEventListener('resize', scalePresentation);
    </script>
  `;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${presentation.title}</title>
      ${css}
    </head>
    <body>
      <div class="presentation">
        ${slideElements}
      </div>
      
      <div class="controls">
        <button id="prevBtn" onclick="prevSlide()">Previous</button>
        <span id="slideInfo">1 / ${slides.length}</span>
        <button id="nextBtn" onclick="nextSlide()">Next</button>
      </div>
      
      ${javascript}
    </body>
    </html>
  `;
};

/**
 * Render element to HTML
 */
const renderElementToHTML = (element: SlideElement): string => {
  const baseStyle = `
    left: ${element.position.x}px;
    top: ${element.position.y}px;
    width: ${element.size.width}px;
    height: ${element.size.height}px;
    z-index: ${element.zIndex || 0};
    transform: rotate(${element.rotation || 0}deg);
  `;

  switch (element.type) {
    case 'text':
      const textEl = element as any; // TextElement
      return `
        <div class="element text-element" style="${baseStyle}
          color: ${textEl.style?.color || '#000000'};
          font-size: ${textEl.style?.fontSize || 16}px;
          font-family: ${textEl.style?.fontFamily || 'Arial'};
          font-weight: ${textEl.style?.fontWeight || 'normal'};
          font-style: ${textEl.style?.fontStyle || 'normal'};
          text-align: ${textEl.style?.textAlign || 'left'};
          align-items: ${textEl.style?.verticalAlign === 'middle' ? 'center' : textEl.style?.verticalAlign === 'bottom' ? 'flex-end' : 'flex-start'};
        ">
          ${textEl.content || ''}
        </div>
      `;

    case 'image':
      const imgEl = element as any; // ImageElement
      return `
        <div class="element image-element" style="${baseStyle}
          opacity: ${imgEl.style?.opacity || 1};
          border-radius: ${imgEl.style?.borderRadius || 0}px;
          border: ${imgEl.style?.border || 'none'};
        ">
          <img src="${imgEl.src}" alt="${imgEl.alt || ''}" style="
            object-fit: ${imgEl.style?.objectFit || 'cover'};
          ">
        </div>
      `;

    case 'shape':
      const shapeEl = element as any; // ShapeElement
      const shapeStyle = getShapeCSS(shapeEl.shapeType, shapeEl.style);
      return `
        <div class="element shape-element" style="${baseStyle}
          background: ${shapeEl.style?.fill || '#3b82f6'};
          border: ${shapeEl.style?.strokeWidth || 0}px solid ${shapeEl.style?.stroke || 'transparent'};
          opacity: ${shapeEl.style?.opacity || 1};
          ${shapeStyle}
        "></div>
      `;

    default:
      return `<div class="element" style="${baseStyle}">Unknown Element</div>`;
  }
};

/**
 * Get CSS for different shape types
 */
const getShapeCSS = (shapeType: string, style: any): string => {
  switch (shapeType) {
    case 'circle':
      return 'border-radius: 50%;';
    case 'rectangle':
      return 'border-radius: 0;';
    case 'rounded-rectangle':
      return 'border-radius: 8px;';
    case 'triangle':
      return `
        width: 0;
        height: 0;
        background: transparent;
        border-left: 50px solid transparent;
        border-right: 50px solid transparent;
        border-bottom: 100px solid ${style?.fill || '#3b82f6'};
      `;
    default:
      return 'border-radius: 0;';
  }
};

/**
 * Export presentation to SVG format
 */
export const exportToSVG = (
  presentation: Presentation,
  options?: Partial<ExportOptions>
): Promise<ExportResult[]> => {
  const slides = options?.slideRange 
    ? presentation.slides.slice(options.slideRange.start, options.slideRange.end + 1)
    : presentation.slides;

  const results = slides.map((slide, index) => {
    const svg = generateSVGSlide(slide, presentation, options);
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    
    return {
      data: blob,
      filename: `${presentation.title}-slide-${index + 1}.svg`,
      mimeType: 'image/svg+xml',
      size: blob.size,
    };
  });

  return Promise.resolve(results);
};

/**
 * Generate SVG for a single slide
 */
const generateSVGSlide = (
  slide: Slide,
  presentation: Presentation,
  options?: Partial<ExportOptions>
): string => {
  const width = 1920;
  const height = 1080;
  const backgroundColor = slide?.background?.type === 'color' 
    ? slide.background?.value 
    : '#ffffff';

  const elements = slide.elements.map(element => renderElementToSVG(element)).join('');

  return `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="${backgroundColor}"/>
      ${elements}
    </svg>
  `;
};

/**
 * Render element to SVG
 */
const renderElementToSVG = (element: SlideElement): string => {
  const { position, size, rotation = 0 } = element;
  const transform = rotation !== 0 
    ? `transform="rotate(${rotation} ${position.x + size.width/2} ${position.y + size.height/2})"` 
    : '';

  switch (element.type) {
    case 'text':
      const textEl = element as any; // TextElement
      return `
        <text x="${position.x}" y="${position.y + (textEl.style?.fontSize || 16)}" 
              width="${size.width}" height="${size.height}"
              fill="${textEl.style?.color || '#000000'}"
              font-size="${textEl.style?.fontSize || 16}"
              font-family="${textEl.style?.fontFamily || 'Arial'}"
              font-weight="${textEl.style?.fontWeight || 'normal'}"
              font-style="${textEl.style?.fontStyle || 'normal'}"
              text-anchor="${textEl.style?.textAlign === 'center' ? 'middle' : textEl.style?.textAlign === 'right' ? 'end' : 'start'}"
              ${transform}>
          ${textEl.content || ''}
        </text>
      `;

    case 'image':
      const imgEl = element as any; // ImageElement
      return `
        <image x="${position.x}" y="${position.y}" 
               width="${size.width}" height="${size.height}"
               href="${imgEl.src}"
               opacity="${imgEl.style?.opacity || 1}"
               ${transform}/>
      `;

    case 'shape':
      const shapeEl = element as any; // ShapeElement
      return renderShapeToSVG(shapeEl, transform);

    default:
      return `<rect x="${position.x}" y="${position.y}" width="${size.width}" height="${size.height}" fill="#cccccc" ${transform}/>`;
  }
};

/**
 * Render shape to SVG
 */
const renderShapeToSVG = (element: any, transform: string): string => {
  const { position, size, shapeType, style } = element;
  const fill = style?.fill || '#3b82f6';
  const stroke = style?.stroke || 'none';
  const strokeWidth = style?.strokeWidth || 0;
  const opacity = style?.opacity || 1;

  const commonAttrs = `fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}" ${transform}`;

  switch (shapeType) {
    case 'rectangle':
    case 'rounded-rectangle':
      const rx = shapeType === 'rounded-rectangle' ? 8 : 0;
      return `<rect x="${position.x}" y="${position.y}" width="${size.width}" height="${size.height}" rx="${rx}" ${commonAttrs}/>`;

    case 'circle':
      const cx = position.x + size.width / 2;
      const cy = position.y + size.height / 2;
      const r = Math.min(size.width, size.height) / 2;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" ${commonAttrs}/>`;

    case 'triangle':
      const points = `${position.x + size.width/2},${position.y} ${position.x},${position.y + size.height} ${position.x + size.width},${position.y + size.height}`;
      return `<polygon points="${points}" ${commonAttrs}/>`;

    default:
      return `<rect x="${position.x}" y="${position.y}" width="${size.width}" height="${size.height}" ${commonAttrs}/>`;
  }
};

/**
 * Download file helper
 */
export const downloadFile = (result: ExportResult): void => {
  const url = URL.createObjectURL(result.data as Blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = result.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Export presentation in specified format
 */
export const exportPresentation = async (
  presentation: Presentation,
  options: ExportOptions
): Promise<ExportResult | ExportResult[]> => {
  switch (options.format) {
    case 'json':
      return exportToJSON(presentation, options);
      
    case 'html':
      return exportToHTML(presentation, options);
      
    case 'svg':
      return exportToSVG(presentation, options);
      
    case 'pptx':
      // Would require PowerPoint library integration
      throw new Error('PPTX export not yet implemented');
      
    case 'pdf':
      // Would require PDF library integration
      throw new Error('PDF export not yet implemented');
      
    case 'png':
      // Would require canvas rendering
      throw new Error('PNG export not yet implemented');
      
    default:
      throw new Error(`Unsupported export format: ${options.format}`);
  }
};

/**
 * Get supported export formats
 */
export const getSupportedFormats = (): Array<{format: ExportFormat, name: string, extension: string}> => {
  return [
    { format: 'json', name: 'JSON', extension: '.json' },
    { format: 'html', name: 'HTML Presentation', extension: '.html' },
    { format: 'svg', name: 'SVG Images', extension: '.svg' },
    // { format: 'pptx', name: 'PowerPoint', extension: '.pptx' },
    // { format: 'pdf', name: 'PDF', extension: '.pdf' },
    // { format: 'png', name: 'PNG Images', extension: '.png' },
  ];
};

/**
 * Validate export options
 */
export const validateExportOptions = (options: ExportOptions): string[] => {
  const errors: string[] = [];
  
  if (!options.format) {
    errors.push('Export format is required');
  }
  
  if (options.quality !== undefined && (options.quality < 0 || options.quality > 1)) {
    errors.push('Quality must be between 0 and 1');
  }
  
  if (options.slideRange) {
    const { start, end } = options.slideRange;
    if (start < 0) errors.push('Slide range start must be >= 0');
    if (end < start) errors.push('Slide range end must be >= start');
  }
  
  if (options.scale !== undefined && options.scale <= 0) {
    errors.push('Scale must be positive');
  }
  
  return errors;
};