import React from "react";
import type { SlideElement } from "@ppt-builder/types";
import { TextElement } from "../components/elements/TextElement";
import { ImageElement } from "../components/elements/ImageElement";
import { ShapeElement } from "../components/elements/ShapeElement";

interface ElementRendererProps {
  element: SlideElement;
  isSelected: boolean;
  onSelect: (id: string, multi?: boolean) => void;
}

export const ElementRenderer: React.FC<ElementRendererProps> = ({
  element,
  isSelected,
  onSelect,
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const isMulti = e.ctrlKey || e.metaKey;
    onSelect(element.id, isMulti);
  };

  const baseProps = {
    element,
    isSelected,
    onClick: handleClick,
    style: {
      position: "absolute" as const,
      left: element.position.x,
      top: element.position.y,
      width: element.size.width,
      height: element.size.height,
      transform: element.rotation
        ? `rotate(${element.rotation}deg)`
        : undefined,
      zIndex: element.zIndex || 0,
    },
  };

  switch (element.type) {
    case "text":
      return <TextElement {...baseProps} element={element} />;
    case "image":
      return <ImageElement {...baseProps} element={element} />;
    case "shape":
      return <ShapeElement {...baseProps} element={element} />;
    default:
      return (
        <div {...baseProps} className="unknown-element">
          Unknown Element Type: {element.type}
        </div>
      );
  }
};
