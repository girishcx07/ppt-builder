import { SlideElement, Theme } from '@ppt-builder/types';
import { v4 as uuid } from 'uuid';

export class ThemeManager {
  private static defaultThemes: Theme[] = [
    {
      id: 'default',
      name: 'Default',
      colors: {
        primary: '#3b82f6',
        secondary: '#6366f1',
        accent: '#8b5cf6',
        background: '#ffffff',
        surface: '#f8fafc',
        text: '#1e293b',
        textSecondary: '#64748b',
        border: '#e5e7eb',
      },
      fonts: {
        heading: 'Inter, sans-serif',
        body: 'Inter, sans-serif',
        monospace: 'Fira Code, monospace',
      },
      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
      },
    },
    {
      id: 'dark',
      name: 'Dark',
      colors: {
        primary: '#60a5fa',
        secondary: '#a78bfa',
        accent: '#f59e0b',
        background: '#0f172a',
        surface: '#1e293b',
        text: '#f1f5f9',
        textSecondary: '#94a3b8',
        border: '#334155',
      },
      fonts: {
        heading: 'Inter, sans-serif',
        body: 'Inter, sans-serif',
        monospace: 'Fira Code, monospace',
      },
      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
      },
    },
    {
      id: 'minimal',
      name: 'Minimal',
      colors: {
        primary: '#000000',
        secondary: '#333333',
        accent: '#666666',
        background: '#ffffff',
        surface: '#fafafa',
        text: '#000000',
        textSecondary: '#666666',
        border: '#dddddd',
      },
      fonts: {
        heading: 'Helvetica, Arial, sans-serif',
        body: 'Helvetica, Arial, sans-serif',
        monospace: 'Monaco, monospace',
      },
      spacing: {
        xs: 2,
        sm: 4,
        md: 8,
        lg: 16,
        xl: 24,
      },
    },
    {
      id: 'corporate',
      name: 'Corporate',
      colors: {
        primary: '#1f2937',
        secondary: '#374151',
        accent: '#3b82f6',
        background: '#ffffff',
        surface: '#f9fafb',
        text: '#111827',
        textSecondary: '#6b7280',
        border: '#d1d5db',
      },
      fonts: {
        heading: 'Roboto, sans-serif',
        body: 'Open Sans, sans-serif',
        monospace: 'Source Code Pro, monospace',
      },
      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
      },
    },
  ];

  static getDefaultThemes(): Theme[] {
    return [...this.defaultThemes];
  }

  static getTheme(id: string): Theme | null {
    return this.defaultThemes.find(theme => theme.id === id) || null;
  }

  static createCustomTheme(theme: Partial<Theme>): Theme {
    return {
      id: theme.id || uuid(),
      name: theme.name || 'Custom Theme',
      colors: {
        primary: '#3b82f6',
        secondary: '#6366f1',
        accent: '#8b5cf6',
        background: '#ffffff',
        surface: '#f8fafc',
        text: '#1e293b',
        textSecondary: '#64748b',
        border: '#e5e7eb',
        ...theme.colors,
      },
      fonts: {
        heading: 'Inter, sans-serif',
        body: 'Inter, sans-serif',
        monospace: 'Fira Code, monospace',
        ...theme.fonts,
      },
      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        ...theme.spacing,
      },
    };
  }

  static validateTheme(theme: Theme): boolean {
    const requiredColors = ['primary', 'secondary', 'accent', 'background', 'surface', 'text', 'textSecondary'];
    const requiredFonts = ['heading', 'body', 'monospace'];
    const requiredSpacing = ['xs', 'sm', 'md', 'lg', 'xl'];

    const hasAllColors = requiredColors.every(color => 
      theme.colors[color as keyof typeof theme.colors]
    );
    
    const hasAllFonts = requiredFonts.every(font => 
      theme.fonts[font as keyof typeof theme.fonts]
    );
    
    const hasAllSpacing = requiredSpacing.every(space => 
      theme.spacing[space as keyof typeof theme.spacing] !== undefined
    );

    return hasAllColors && hasAllFonts && hasAllSpacing;
  }

  static applyThemeToElement(element: SlideElement, theme: Theme): SlideElement {
    switch (element.type) {
      case 'text':
        return {
          ...element,
          color: element.color || theme.colors.text,
          fontFamily: element.fontFamily || theme.fonts.body,
        };
      case 'shape':
        return {
          ...element,
          fill: element.fill || theme.colors.primary,
          stroke: element.stroke || theme.colors.text,
        };
      default:
        return element;
    }
  }

  static generateColorPalette(baseColor: string): string[] {
    // Simple color palette generation based on base color
    const palette = [baseColor];
    
    // Add variations (simplified implementation)
    const variations = [
      this.adjustBrightness(baseColor, 0.2),
      this.adjustBrightness(baseColor, -0.2),
      this.adjustSaturation(baseColor, 0.3),
      this.adjustSaturation(baseColor, -0.3),
    ];
    
    return [...palette, ...variations];
  }

  private static adjustBrightness(color: string, amount: number): string {
    // Simple brightness adjustment (would need more sophisticated color manipulation in real implementation)
    const hex = color.replace('#', '');
    const num = parseInt(hex, 16);
    const amt = Math.round(2.55 * amount * 100);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
  }

  private static adjustSaturation(color: string, amount: number): string {
    // Simplified saturation adjustment
    return color; // Placeholder - would implement HSL conversion
  }
}