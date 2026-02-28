"use client";

import { useEffect, useState } from "react";
import { NODE_DEFINITIONS } from "@repo/nodes-base";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import Image from "next/image";

interface Props {
  onSelectType: (type: string) => void;
  onClose: () => void;
}

export function NodeSidebar({ onSelectType, onClose }: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // trigger slide-in animation
    setTimeout(() => setOpen(true), 10);
  }, []);

  return (
    <div
      className={`
        fixed right-0 top-0 h-full w-80
        bg-background border-l shadow-xl
        z-40
        transform transition-transform duration-300 ease-in-out
        ${open ? "translate-x-0" : "translate-x-full"}
      `}
    >
      {/* Container */}
      <div className="h-full flex flex-col">

      {/* Header */}
      <div className="flex items-center justify-between m-4">
        <h2 className="text-lg font-semibold tracking-tight text-white bg-orange-600 p-2 rounded-2xl ">
          Select Node
        </h2>

        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="rounded-full text-white bg-orange-600 hover:bg-orange-500"
        >
          <X size={18} />
        </Button>
      </div>

        {/* Node List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">

          {NODE_DEFINITIONS.map((node) => (
            <Card
              key={node.type}
              onClick={() => onSelectType(node.type)}
              className="
                cursor-pointer
                flex items-center gap-3
                flex-row
                p-3
                border
                hover:shadow-md
                hover:border-primary
                transition-all
                rounded-lg
              "
            >
              {/* Image */}
              <div className="w-10 h-10 relative shrink-0">
                <Image
                  src={node?.style.image || "#"}
                  alt={node.title}
                  fill
                  className="object-contain rounded-md"
                />
              </div>

              {/* Title */}
              <span className="text-sm font-medium">
                {node.title}
              </span>
            </Card>
          ))}

        </div>
      </div>
    </div>
  );
}