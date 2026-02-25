"use client";

import { Handle, Position } from "@xyflow/react";
import { NODE_DEFINITIONS } from "@repo/nodes-base";
import Image from "next/image";

export function CustomNode({ data, selected }: any) {
  const definition = NODE_DEFINITIONS.find(
    (n) => n.type === data.nodeType
  );

  const shape = definition?.style?.container ?? "rectangle";

  const shapeClasses =
    shape === "d-shape"
      ? "rounded-r-2xl rounded-l-[60px]"
      : shape === "pill"
      ? "rounded-full"
      : "rounded-2xl";

  return (
    <div className="flex flex-col items-center">
      
      {/* NODE BODY */}
      <div
        className={`
          relative
          flex items-center justify-center
          bg-white
          border
          ${selected ? "border-red-500 shadow-lg" : "border-black/10 shadow-sm"}
          ${shapeClasses}
          w-[120px] h-[100px]
          transition-all duration-200
          hover:shadow-md
        `}
      >
        {/* LEFT INPUT */}
        <Handle
          type="target"
          position={Position.Left}
          className="!bg-black w-2 h-2"
        />

        {/* IMAGE */}
        <div className="w-14 h-14 relative">
          {definition?.style?.image && (
            <Image
              src={definition.style.image}
              alt={definition.title}
              fill
              className="object-contain"
            />
          )}
        </div>

        {/* RIGHT OUTPUT */}
        <Handle
          type="source"
          position={Position.Right}
          className="!bg-black w-2 h-2"
        />

        {/* AI EXTRA OUTPUT (BOTTOM) */}
        {definition?.kind === "AI" && (
          <Handle
            type="source"
            position={Position.Bottom}
            id="ai-bottom"
            className="!bg-black w-2 h-2"
          />
        )}
      </div>

      {/* TITLE BELOW NODE */}
      <span className="mt-2 text-sm font-medium text-black text-center">
        {definition?.title ?? "Select Node"}
      </span>
    </div>
  );
}