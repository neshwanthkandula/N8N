"use client";

import { useState, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { PublishCard } from "../../components/card"
import { CustomNode } from "../../components/workflow/CustomNode";
import { NodeSidebar } from "../../components/workflow/NodeSidebar";
import { NodeConfigModal } from "../../components/workflow/NodeConfigModal";
import { toast } from "react-hot-toast";
import { NODE_DEFINITIONS } from "@repo/nodes-base";
import { Nodekind } from "@repo/db";

export default function WorkflowCreate() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const [editingType, setEditingType] = useState<string | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) =>
      setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) =>
      setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((eds) =>
        addEdge({ ...connection, animated: true }, eds)
      ),
    []
  );

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node);
  }, []);

  function handleAddNode() {
    const newNode: Node = {
      id: crypto.randomUUID(),
      position: { x: 200, y: 200 },
      type: "custom",
      data: { nodeType: null },
    };

    setNodes((prev) => [...prev, newNode]);
  }

  function handleSaveConfig(type: string, config: any) {
    if (!selectedNode) return;

    setNodes((prev) =>
      prev.map((node) =>
        node.id === selectedNode.id
          ? {
              ...node,
              data: {
                ...node.data,
                nodeType: type,
                config,
              },
            }
          : node
      )
    );

    setIsConfigOpen(false);
    setSelectedNode(null);
    setEditingType(null);
  }

  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [workflowMeta, setWorkflowMeta] = useState({
    name: "",
    description: "",
  });

  async function handlePublish(name : string, description : string) {
  if (nodes.length === 0) {
    toast.error("Workflow is empty.");
    return;
  }

  const invalidNode = nodes.find((n) => !n.data?.nodeType);
  if (invalidNode) {
    toast.error("All nodes must have a selected type.");
    return;
  }

  // -----------------------------
  // GRAPH VALIDATION (unchanged)
  // -----------------------------
  const adjacency: Record<string, string[]> = {};

  nodes.forEach((node) => {
    adjacency[node.id] = [];
  });

  edges.forEach((edge) => {
    if (!edge.source || !edge.target) return;
    adjacency[edge.source]?.push(edge.target);
  });

  const visited = new Set<string>();
  const stack = new Set<string>();

  function hasCycle(nodeId: string): boolean {
    if (stack.has(nodeId)) return true;
    if (visited.has(nodeId)) return false;

    visited.add(nodeId);
    stack.add(nodeId);

    for (const neighbor of adjacency[nodeId] ?? []) {
      if (hasCycle(neighbor)) return true;
    }

    stack.delete(nodeId);
    return false;
  }

  for (const node of nodes) {
    if (hasCycle(node.id)) {
      toast.error("Workflow contains a cycle.");
      return;
    }
  }

  const incoming: Record<string, number> = {};
  nodes.forEach((node) => (incoming[node.id] = 0));

  edges.forEach((edge) => {
    if (!edge.target) return;
    incoming[edge.target] =
      (incoming[edge.target] ?? 0) + 1;
  });

  const roots = nodes.filter((n) => incoming[n.id] === 0);

  if (roots.length !== 1) {
    toast.error("Workflow must have exactly one starting node.");
    return;
  }

  const rootId = roots[0]!.id;

  const reachable = new Set<string>();

  function dfs(nodeId: string) {
    reachable.add(nodeId);
    for (const neighbor of adjacency[nodeId] ?? []) {
      if (!reachable.has(neighbor)) dfs(neighbor);
    }
  }

  dfs(rootId);

  if (reachable.size !== nodes.length) {
    toast.error("All nodes must be connected to the starting node.");
    return;
  }

  // -----------------------------
  // PREPARE BACKEND PAYLOAD
  // -----------------------------

  const payload = {
    name: name,
    description: description,
    nodes: nodes.map((node) => ({
      id: node.id,
      type: node.data.nodeType,
      config: node.data.config ?? {},
      position: node.position,
    })),
    edges: edges.map((edge) => ({
      source: edge.source,
      target: edge.target,
    })),
  };

  try {
    toast.loading("Publishing workflow...", { id: "publish" });

    const res = await fetch("/api/workflows/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.error || "Failed to publish.", {
        id: "publish",
      });
      return;
    }

    toast.success("Workflow published successfully 🚀", {
      id: "publish",
    });

    console.log("Created Workflow ID:", data.workflowId);

  } catch (error) {
    console.error(error);
    toast.error("Unexpected error occurred.", {
      id: "publish",
    });
  }
}


  const nodeTypes = { custom: CustomNode };

  return (
    <div className="h-screen w-full flex">
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background />
          <Controls />
        </ReactFlow>

        <button
          className="absolute bottom-6 right-6 bg-orange-600 text-white w-12 h-12 rounded-lg text-xl shadow-lg"
          onClick={handleAddNode}
        >
          +
        </button>
      </div>
      {/* publish  */}
      <button
        onClick={() => setIsPublishOpen(true)}
        className="
          absolute top-6 right-6
          bg-orange-600 hover:bg-orange-500
          text-white
          px-6 py-2
          rounded-lg
          shadow-lg
        "
        >
      Publish
    </button>

      {/* Sidebar ONLY if node selected */}
      {selectedNode && !isConfigOpen && (
        <NodeSidebar
          onSelectType={(type) => {
            setEditingType(type);
            setIsConfigOpen(true);
          }}
          onClose={() => setSelectedNode(null)}
        />
      )}

      {/*  card */}
      {isConfigOpen && selectedNode && editingType && (
        <NodeConfigModal
          type={editingType}
          onSave={handleSaveConfig}
          onCancel={() => {
            setIsConfigOpen(false);
            setEditingType(null);
          }}
        />
      )}
      
      {/* publish model */}
      {isPublishOpen && (
        <PublishCard
          onCancel={() => setIsPublishOpen(false)}
          onSubmit={async (name, description) => {
            setIsPublishOpen(false)
            await handlePublish(name, description)
          }}
        />
      )}
    </div>
  );
}








