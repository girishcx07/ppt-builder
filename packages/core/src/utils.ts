import { Point, Size, Bounds, SlideElement } from '@ppt-builder/types';

export class MathUtils {
  static clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  static lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  static distance(p1: Point, p2: Point): number {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  static angle(p1: Point, p2: Point): number {
    return Math.atan2(p2.y - p1.y, p2.x - p1.x);
  }

  static rotatePoint(point: Point, center: Point, angle: number): Point {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const dx = point.x - center.x;
    const dy = point.y - center.y;

    return {
      x: center.x + dx * cos - dy * sin,
      y: center.y + dx * sin + dy * cos,
    };
  }

  static degToRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  static radToDeg(radians: number): number {
    return radians * (180 / Math.PI);
  }

  static roundToNearest(value: number, nearest: number): number {
    return Math.round(value / nearest) * nearest;
  }
}

export class GeometryUtils {
  static getBoundsCenter(bounds: Bounds): Point {
    return {
      x: bounds.x + bounds.width / 2,
      y: bounds.y + bounds.height / 2,
    };
  }

  static boundsIntersect(a: Bounds, b: Bounds): boolean {
    return !(a.x + a.width < b.x ||
             b.x + b.width < a.x ||
             a.y + a.height < b.y ||
             b.y + b.height < a.y);
  }

  static pointInBounds(point: Point, bounds: Bounds): boolean {
    return point.x >= bounds.x &&
           point.x <= bounds.x + bounds.width &&
           point.y >= bounds.y &&
           point.y <= bounds.y + bounds.height;
  }

  static expandBounds(bounds: Bounds, padding: number): Bounds {
    return {
      x: bounds.x - padding,
      y: bounds.y - padding,
      width: bounds.width + padding * 2,
      height: bounds.height + padding * 2,
    };
  }

  // FIX: Added proper null checks for array elements
  static combineBounds(bounds: Bounds[]): Bounds | null {
    if (bounds.length === 0) return null;

    // Check if the first bounds element exists
    const firstBound = bounds[0];
    if (!firstBound) return null;

    let minX = firstBound.x;
    let minY = firstBound.y;
    let maxX = firstBound.x + firstBound.width;
    let maxY = firstBound.y + firstBound.height;

    for (let i = 1; i < bounds.length; i++) {
      const bound = bounds[i];
      
      // Skip undefined bounds elements
      if (!bound) continue;
      
      minX = Math.min(minX, bound.x);
      minY = Math.min(minY, bound.y);
      maxX = Math.max(maxX, bound.x + bound.width);
      maxY = Math.max(maxY, bound.y + bound.height);
    }

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  }

  static getElementBounds(element: SlideElement): Bounds {
    return {
      x: element.position.x,
      y: element.position.y,
      width: element.size.width,
      height: element.size.height,
    };
  }

  // Additional utility methods for robust bounds handling
  static filterValidBounds(bounds: (Bounds | undefined)[]): Bounds[] {
    return bounds.filter((bound): bound is Bounds => 
      bound !== undefined && 
      bound !== null &&
      typeof bound.x === 'number' &&
      typeof bound.y === 'number' &&
      typeof bound.width === 'number' &&
      typeof bound.height === 'number' &&
      bound.width >= 0 &&
      bound.height >= 0
    );
  }

  static combineBoundsSafe(bounds: (Bounds | undefined)[]): Bounds | null {
    const validBounds = this.filterValidBounds(bounds);
    return this.combineBounds(validBounds);
  }

  static isValidBounds(bounds: any): bounds is Bounds {
    return bounds &&
           typeof bounds.x === 'number' &&
           typeof bounds.y === 'number' &&
           typeof bounds.width === 'number' &&
           typeof bounds.height === 'number' &&
           bounds.width >= 0 &&
           bounds.height >= 0;
  }

  static normalizeBounds(bounds: Bounds): Bounds {
    return {
      x: Math.round(bounds.x),
      y: Math.round(bounds.y),
      width: Math.max(0, Math.round(bounds.width)),
      height: Math.max(0, Math.round(bounds.height)),
    };
  }

  static boundsContain(container: Bounds, contained: Bounds): boolean {
    return contained.x >= container.x &&
           contained.y >= container.y &&
           contained.x + contained.width <= container.x + container.width &&
           contained.y + contained.height <= container.y + container.height;
  }

  static getBoundsDistance(a: Bounds, b: Bounds): number {
    const centerA = this.getBoundsCenter(a);
    const centerB = this.getBoundsCenter(b);
    
    return Math.sqrt(
      Math.pow(centerB.x - centerA.x, 2) + 
      Math.pow(centerB.y - centerA.y, 2)
    );
  }

  static scaleBounds(bounds: Bounds, scale: number): Bounds {
    const center = this.getBoundsCenter(bounds);
    const newWidth = bounds.width * scale;
    const newHeight = bounds.height * scale;
    
    return {
      x: center.x - newWidth / 2,
      y: center.y - newHeight / 2,
      width: newWidth,
      height: newHeight,
    };
  }
}

export class ColorUtils {
  static hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    
    // Check if result exists and has all required capture groups
    if (!result || !result[1] || !result[2] || !result[3]) {
      return null;
    }
    
    return {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    };
  }

  static rgbToHex(r: number, g: number, b: number): string {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  static isValidColor(color: string): boolean {
    const s = new Option().style;
    s.color = color;
    return s.color !== '';
  }

  static darken(color: string, amount: number): string {
    const rgb = this.hexToRgb(color);
    if (!rgb) return color;

    return this.rgbToHex(
      Math.max(0, rgb.r - Math.round(255 * amount)),
      Math.max(0, rgb.g - Math.round(255 * amount)),
      Math.max(0, rgb.b - Math.round(255 * amount))
    );
  }

  static lighten(color: string, amount: number): string {
    const rgb = this.hexToRgb(color);
    if (!rgb) return color;

    return this.rgbToHex(
      Math.min(255, rgb.r + Math.round(255 * amount)),
      Math.min(255, rgb.g + Math.round(255 * amount)),
      Math.min(255, rgb.b + Math.round(255 * amount))
    );
  }

  static getContrastColor(bgColor: string): string {
    const rgb = this.hexToRgb(bgColor);
    if (!rgb) return '#000000';

    // Calculate luminance
    const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    
    return luminance > 0.5 ? '#000000' : '#ffffff';
  }

  static blendColors(color1: string, color2: string, ratio: number): string {
    const rgb1 = this.hexToRgb(color1);
    const rgb2 = this.hexToRgb(color2);
    
    if (!rgb1 || !rgb2) return color1;

    const r = Math.round(rgb1.r * (1 - ratio) + rgb2.r * ratio);
    const g = Math.round(rgb1.g * (1 - ratio) + rgb2.g * ratio);
    const b = Math.round(rgb1.b * (1 - ratio) + rgb2.b * ratio);

    return this.rgbToHex(r, g, b);
  }

  // Additional utility methods for better color handling
  static hslToHex(h: number, s: number, l: number): string {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }

  static hexToHsl(hex: string): { h: number; s: number; l: number } | null {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return null;

    const { r, g, b } = rgb;
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;

    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    let h: number, s: number;
    const l = (max + min) / 2;

    if (max === min) {
      h = s = 0; // achromatic
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rNorm: h = (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0); break;
        case gNorm: h = (bNorm - rNorm) / d + 2; break;
        case bNorm: h = (rNorm - gNorm) / d + 4; break;
        default: h = 0;
      }
      h /= 6;
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  }

  // Alternative hexToRgb with more explicit error handling
  static parseHexColor(hex: string): { r: number; g: number; b: number } | null {
    // Remove # if present and validate format
    const cleanHex = hex.replace('#', '');
    
    // Handle 3-digit hex codes
    if (cleanHex.length === 3) {
      const expandedHex = cleanHex.split('').map(char => char + char).join('');
      return this.parseHexColor('#' + expandedHex);
    }
    
    // Validate 6-digit hex
    if (cleanHex.length !== 6 || !/^[a-f0-9]{6}$/i.test(cleanHex)) {
      return null;
    }

    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);

    // Validate parsed values
    if (isNaN(r) || isNaN(g) || isNaN(b)) {
      return null;
    }

    return { r, g, b };
  }
}

export class ValidationUtils {
  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static sanitizeFilename(filename: string): string {
    return filename.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  }

  static isValidDimension(value: number): boolean {
    return typeof value === 'number' && value >= 0 && isFinite(value);
  }

  static isValidPosition(position: Point): boolean {
    return this.isValidDimension(position.x) && this.isValidDimension(position.y);
  }

  static isValidSize(size: Size): boolean {
    return this.isValidDimension(size.width) && this.isValidDimension(size.height) && 
           size.width > 0 && size.height > 0;
  }
}

export class FormatUtils {
  static formatBytes(bytes: number, decimals: number = 2): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  static formatDuration(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }

  static truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - 3) + '...';
  }

  static formatPercentage(value: number, decimals: number = 1): string {
    return `${(value * 100).toFixed(decimals)}%`;
  }

  static formatPixels(value: number): string {
    return `${Math.round(value)}px`;
  }
}

let timeout: ReturnType<typeof setTimeout>;


export class PerformanceUtils {
  static debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {

    
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  static throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  static measurePerformance<T>(label: string, fn: () => T): T {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    console.log(`${label}: ${end - start}ms`);
    return result;
  }
}