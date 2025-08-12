import React, { useState } from "react";
import {
  Settings,
  Move,
  RotateCw,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Palette,
  Type,
  Image as ImageIcon,
  Square,
} from "lucide-react";
import type {
  SlideElement,
  TextElement,
  ImageElement,
  ShapeElement,
} from "@ppt-builder/types";

const Icon = {
  Settings: Settings as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  Move: Move as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  RotateCw: RotateCw as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  Eye: Eye as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  EyeOff: EyeOff as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  Lock: Lock as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  Unlock: Unlock as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  Palette: Palette as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  Type: Type as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  Image: ImageIcon as React.ComponentType<React.SVGProps<SVGSVGElement>>,
  Square: Square as React.ComponentType<React.SVGProps<SVGSVGElement>>,
};

interface PropertiesPanelProps {
  selectedElements: SlideElement[];
  onUpdate?: (elementId: string, updates: Partial<SlideElement>) => void;
  onBulkUpdate?: (elementIds: string[], updates: Partial<SlideElement>) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedElements,
  onUpdate,
  onBulkUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<"transform" | "style" | "content">(
    "transform"
  );
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isMultiSelection = selectedElements.length > 1;
  const singleElement = selectedElements[0];

  const handleUpdate = (updates: Partial<SlideElement>) => {
    if (isMultiSelection && onBulkUpdate) {
      onBulkUpdate(selectedElements.map((el) => el.id), updates);
    } else if (singleElement && onUpdate) {
      onUpdate(singleElement.id, updates);
    }
  };

  // Helpers that return either the common value or '' (used for input values)
  const commonNumber = (prop: keyof SlideElement): number | "" => {
    if (selectedElements.length === 0) return "";
    const first = (selectedElements[0] as any)[prop];
    if (typeof first !== "number") return "";
    const allSame = selectedElements.every(
      (el) => (el as any)[prop] === first
    );
    return allSame ? (first as number) : "";
  };

  const commonBoolean = (prop: keyof SlideElement): boolean | null => {
    if (selectedElements.length === 0) return null;
    const first = (selectedElements[0] as any)[prop];
    if (typeof first !== "boolean") return null;
    const allSame = selectedElements.every(
      (el) => (el as any)[prop] === first
    );
    return allSame ? (first as boolean) : null;
  };

  const commonPositionX = (): number | "" => {
    if (selectedElements.length === 0) return "";
    const first = selectedElements[0]?.position?.x;
    if (typeof first !== "number") return "";
    const allSame = selectedElements.every((el) => el.position?.x === first);
    return allSame ? first : "";
  };

  const commonPositionY = (): number | "" => {
    if (selectedElements.length === 0) return "";
    const first = selectedElements[0]?.position?.y;
    if (typeof first !== "number") return "";
    const allSame = selectedElements.every((el) => el.position?.y === first);
    return allSame ? first : "";
  };

  const commonSizeWidth = (): number | "" => {
    if (selectedElements.length === 0) return "";
    const first = selectedElements[0]?.size?.width;
    if (typeof first !== "number") return "";
    const allSame = selectedElements.every((el) => el.size?.width === first);
    return allSame ? first : "";
  };

  const commonSizeHeight = (): number | "" => {
    if (selectedElements.length === 0) return "";
    const first = selectedElements[0]?.size?.height;
    if (typeof first !== "number") return "";
    const allSame = selectedElements.every((el) => el.size?.height === first);
    return allSame ? first : "";
  };

  if (isCollapsed) {
    return (
      <div className="w-12 h-full bg-white border-l border-gray-200 flex flex-col items-center py-4">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        >
          <Icon.Settings className="w-5 h-5" />
        </button>
      </div>
    );
  }

  if (selectedElements.length === 0) {
    return (
      <div className="w-64 h-full bg-white border-l border-gray-200 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Properties</h2>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center text-gray-500">
            <Icon.Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">Select an element to edit its properties</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "transform", label: "Transform", icon: Move },
    { id: "style", label: "Style", icon: Palette },
    { id: "content", label: "Content", icon: Type },
  ] as const;

  return (
    <div className="w-64 h-full bg-white border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Properties</h2>
          <p className="text-xs text-gray-500">
            {isMultiSelection
              ? `${selectedElements.length} elements selected`
              : singleElement?.type}
          </p>
        </div>
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-1 hover:bg-gray-200 rounded transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center px-2 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? "text-blue-600 bg-blue-50 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-800 hover:bg-gray-100"
              }`}
            >
              <TabIcon className="w-3 h-3 mr-1" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "transform" && (
          <div className="space-y-4">
            {/* Position */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Position
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-600">X</label>
                  <input
                    type="number"
                    value={commonPositionX() !== "" ? commonPositionX() : ""}
                    onChange={(e) =>
                      handleUpdate({
                        position: {
                          ...singleElement!.position,
                          x: parseFloat(e.target.value || "0"),
                        },
                      })
                    }
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Y</label>
                  <input
                    type="number"
                    value={commonPositionY() !== "" ? commonPositionY() : ""}
                    onChange={(e) =>
                      handleUpdate({
                        position: {
                          ...singleElement!.position,
                          y: parseFloat(e.target.value || "0"),
                        },
                      })
                    }
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Size */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Size</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-600">Width</label>
                  <input
                    type="number"
                    value={commonSizeWidth() !== "" ? commonSizeWidth() : ""}
                    onChange={(e) =>
                      handleUpdate({
                        size: {
                          ...singleElement!.size,
                          width: parseFloat(e.target.value || "0"),
                        },
                      })
                    }
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Height</label>
                  <input
                    type="number"
                    value={commonSizeHeight() !== "" ? commonSizeHeight() : ""}
                    onChange={(e) =>
                      handleUpdate({
                        size: {
                          ...singleElement!.size,
                          height: parseFloat(e.target.value || "0"),
                        },
                      })
                    }
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Rotation */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                <RotateCw className="w-4 h-4 mr-1" />
                Rotation
              </h3>
              <input
                type="range"
                min={0}
                max={360}
                value={commonNumber("rotation") !== "" ? commonNumber("rotation") : 0}
                onChange={(e) =>
                  handleUpdate({ rotation: parseFloat(e.target.value || "0") })
                }
                className="w-full"
              />
              <div className="text-xs text-gray-600 text-center mt-1">
                {commonNumber("rotation") !== ""
                  ? `${commonNumber("rotation")}°`
                  : "—"}
              </div>
            </div>

            {/* Opacity */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Opacity
              </h3>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={commonNumber("opacity") !== "" ? commonNumber("opacity") : 1}
                onChange={(e) =>
                  handleUpdate({ opacity: parseFloat(e.target.value || "1") })
                }
                className="w-full"
              />
              <div className="text-xs text-gray-600 text-center mt-1">
                {commonNumber("opacity") !== ""
                  ? `${Math.round((commonNumber("opacity") as number) * 100)}%`
                  : "—"}
              </div>
            </div>

            {/* Layer Order */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Layer Order
              </h3>
              <div className="flex space-x-1">
                <button
                  onClick={() =>
                    handleUpdate({
                      zIndex:
                        (commonNumber("zIndex") !== "" ? (commonNumber("zIndex") as number) : (singleElement!.zIndex ?? 0)) + 1,
                    })
                  }
                  className="flex-1 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
                >
                  Bring Forward
                </button>
                <button
                  onClick={() =>
                    handleUpdate({
                      zIndex:
                        (commonNumber("zIndex") !== "" ? (commonNumber("zIndex") as number) : (singleElement!.zIndex ?? 0)) - 1,
                    })
                  }
                  className="flex-1 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
                >
                  Send Back
                </button>
              </div>
            </div>

            {/* Visibility & Lock */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">State</h3>
              <div className="flex space-x-2">
                <button
                  onClick={() =>
                    handleUpdate({
                      visible:
                        commonBoolean("visible") !== null
                          ? !(commonBoolean("visible") as boolean)
                          : !singleElement!.visible,
                    })
                  }
                  className={`flex-1 flex items-center justify-center px-2 py-1 text-xs rounded transition-colors ${
                    commonBoolean("visible") || singleElement?.visible
                      ? "bg-green-100 text-green-700 hover:bg-green-200"
                      : "bg-red-100 text-red-700 hover:bg-red-200"
                  }`}
                >
                  { (commonBoolean("visible") !== null ? commonBoolean("visible") : singleElement?.visible) ? (
                    <Icon.Eye className="w-3 h-3 mr-1" />
                  ) : (
                    <Icon.EyeOff className="w-3 h-3 mr-1" />
                  )}
                  {(commonBoolean("visible") !== null ? commonBoolean("visible") : singleElement?.visible) ? "Visible" : "Hidden"}
                </button>

                <button
                  onClick={() =>
                    handleUpdate({
                      locked:
                        commonBoolean("locked") !== null
                          ? !(commonBoolean("locked") as boolean)
                          : !singleElement!.locked,
                    })
                  }
                  className={`flex-1 flex items-center justify-center px-2 py-1 text-xs rounded transition-colors ${
                    commonBoolean("locked") || singleElement?.locked
                      ? "bg-red-100 text-red-700 hover:bg-red-200"
                      : "bg-green-100 text-green-700 hover:bg-green-200"
                  }`}
                >
                  {(commonBoolean("locked") !== null ? commonBoolean("locked") : singleElement?.locked) ? (
                    <Lock className="w-3 h-3 mr-1" />
                  ) : (
                    <Unlock className="w-3 h-3 mr-1" />
                  )}
                  {(commonBoolean("locked") !== null ? commonBoolean("locked") : singleElement?.locked) ? "Locked" : "Unlocked"}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "style" && singleElement && (
          <div className="space-y-4">
            {singleElement.type === "text" && (
              <TextStylePanel
                element={singleElement as TextElement}
                onUpdate={(updates) => handleUpdate(updates)}
              />
            )}

            {singleElement.type === "shape" && (
              <ShapeStylePanel
                element={singleElement as ShapeElement}
                onUpdate={(updates) => handleUpdate(updates)}
              />
            )}

            {singleElement.type === "image" && (
              <ImageStylePanel
                element={singleElement as ImageElement}
                onUpdate={(updates) => handleUpdate(updates)}
              />
            )}
          </div>
        )}

        {activeTab === "content" && singleElement && (
          <div className="space-y-4">
            {singleElement.type === "text" && (
              <TextContentPanel
                element={singleElement as TextElement}
                onUpdate={(updates) => handleUpdate(updates)}
              />
            )}

            {singleElement.type === "image" && (
              <ImageContentPanel
                element={singleElement as ImageElement}
                onUpdate={(updates) => handleUpdate(updates)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Sub-components for specific element types
const TextStylePanel: React.FC<{
  element: TextElement;
  onUpdate: (updates: Partial<TextElement>) => void;
}> = ({ element, onUpdate }) => (
  <>
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Typography</h3>
      <div className="space-y-2">
        <input
          type="range"
          min={8}
          max={72}
          value={element.fontSize}
          onChange={(e) => onUpdate({ fontSize: parseInt(e.target.value, 10) })}
          className="w-full"
        />
        <div className="text-xs text-gray-600 text-center">
          {element.fontSize}px
        </div>
      </div>
    </div>

    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Color</h3>
      <input
        type="color"
        value={element.color}
        onChange={(e) => onUpdate({ color: e.target.value })}
        className="w-full h-8 border border-gray-300 rounded cursor-pointer"
      />
    </div>
  </>
);

const ShapeStylePanel: React.FC<{
  element: ShapeElement;
  onUpdate: (updates: Partial<ShapeElement>) => void;
}> = ({ element, onUpdate }) => (
  <>
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Fill</h3>
      <input
        type="color"
        value={element.fill}
        onChange={(e) => onUpdate({ fill: e.target.value })}
        className="w-full h-8 border border-gray-300 rounded cursor-pointer"
      />
    </div>

    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Stroke</h3>
      <input
        type="color"
        value={element.stroke}
        onChange={(e) => onUpdate({ stroke: e.target.value })}
        className="w-full h-8 border border-gray-300 rounded cursor-pointer mb-2"
      />
      <input
        type="range"
        min={0}
        max={10}
        value={element.strokeWidth}
        onChange={(e) => onUpdate({ strokeWidth: parseInt(e.target.value, 10) })}
        className="w-full"
      />
      <div className="text-xs text-gray-600 text-center">
        {element.strokeWidth}px
      </div>
    </div>
  </>
);

const ImageStylePanel: React.FC<{
  element: ImageElement;
  onUpdate: (updates: Partial<ImageElement>) => void;
}> = ({ element, onUpdate }) => (
  <div>
    <h3 className="text-sm font-medium text-gray-700 mb-2">Object Fit</h3>
    <select
      value={element.fit}
      onChange={(e) => onUpdate({ fit: e.target.value as ImageElement["fit"] })}
      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="cover">Cover</option>
      <option value="contain">Contain</option>
      <option value="fill">Fill</option>
      <option value="scale-down">Scale Down</option>
    </select>
  </div>
);

const TextContentPanel: React.FC<{
  element: TextElement;
  onUpdate: (updates: Partial<TextElement>) => void;
}> = ({ element, onUpdate }) => (
  <div>
    <h3 className="text-sm font-medium text-gray-700 mb-2">Text Content</h3>
    <textarea
      value={element.content}
      onChange={(e) => onUpdate({ content: e.target.value })}
      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 h-20 resize-none"
      placeholder="Enter text..."
    />
  </div>
);

const ImageContentPanel: React.FC<{
  element: ImageElement;
  onUpdate: (updates: Partial<ImageElement>) => void;
}> = ({ element, onUpdate }) => (
  <>
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Image URL</h3>
      <input
        type="url"
        value={element.src}
        onChange={(e) => onUpdate({ src: e.target.value })}
        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="https://example.com/image.jpg"
      />
    </div>

    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Alt Text</h3>
      <input
        type="text"
        value={element.alt}
        onChange={(e) => onUpdate({ alt: e.target.value })}
        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Describe the image..."
      />
    </div>
  </>
);
