"use client";

import { Node , Edge } from "@xyflow/react";
import { CustomNode } from "../components/workflow/CustomNode";

const nodeTypes = {
  custom: CustomNode,
};


import { ReactFlow, 
  Background,
  Controls,
  MiniMap,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

export interface DbNode {
  id: string;
  workflowId: string;
  type: string;
  kind: string
  config: Record<string, unknown>;
  posotion: {
    x: number;
    y: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface DbEdge {
  id: string;
  workflowId: string;
  sourceId: string;
  targetId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DbWorkflow {
  id: string;
  name: string;
  description?: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  nodes: DbNode[];
  edges: DbEdge[];
}

export function buildFlow( workflow : DbWorkflow ) {
  if (!workflow) {
    return { nodes: [], edges: [] };
  }

  const nodes: Node[] = (workflow.nodes ?? []).map((n) => ({
    id: n.id,
    type: "custom",
    position: n.posotion ?? { x: 0, y: 0 },
    data: {
      nodeType: n.type,   
      kind: n.kind,
      config: n.config,
    },
  }));

  const edges: Edge[] = (workflow.edges ?? []).map((e: any) => ({
    id: e.id,
    source: e.sourceId,
    target: e.targetId,
  }));

  return { nodes, edges };
}

export function Flow({ workflow } :  { workflow: DbWorkflow }) { 
 const { nodes, edges } = buildFlow(workflow);

  return (
    <div style={{ width: "100%", height: "100vh" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}   
        fitView
      >
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  )
}