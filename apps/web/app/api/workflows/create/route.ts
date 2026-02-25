import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@repo/db";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    console.log("userId: " + userId)

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    console.log("userId : " +   userId);
    const body = await req.json();
    const { name, description, nodes, edges } = body;

    console.log("recieved body" + body); 
    // 🔎 Strict validation
    if (
      !name ||
      !Array.isArray(nodes) ||
      !Array.isArray(edges)
    ) {
      return NextResponse.json(
        { error: "Invalid payload structure" },
        { status: 400 }
      );
    }

    if (nodes.length === 0) {
      return NextResponse.json(
        { error: "Workflow must contain at least one node" },
        { status: 400 }
      );
    }

    // const workflow = await prisma.$transaction(async (tx) => {
      // 1️⃣ Create workflow
      const createdWorkflow = await prisma.workflow.create({
        data: {
          name,
          description,
          userId,
        },
      });

      // 2️⃣ Create nodes
      const nodeMap: Record<string, string> = {};

      for (const node of nodes) {
        if (!node.id || !node.type || !node.position) {
          throw new Error("Invalid node structure");
        }

        const createdNode = await prisma.node.create({
          data: {
            workflowId: createdWorkflow.id,
            type: node.type,
            kind: "ACTION", //remove kind in db later
            config: node.config ?? {},
            posotion : node.position,
          },
        });

        nodeMap[node.id] = createdNode.id;
      }

      // 3️⃣ Create edges
      for (const edge of edges) {
        if (!nodeMap[edge.source] || !nodeMap[edge.target]) {
          throw new Error("Invalid edge reference");
        }

        await prisma.edge.create({
          data: {
            workflowId: createdWorkflow.id,
            sourceId: nodeMap[edge.source] || "",
            targetId: nodeMap[edge.target] || "",
          },
        });
      }

      // return createdWorkflow;
    // });

    return NextResponse.json({
      success: true,
      workflowId:  createdWorkflow.id,
    });

  } catch (error: any) {
    console.error("Publish workflow error:", error);

    return NextResponse.json(
      { error: "Failed to publish workflow" },
      { status: 500 }
    );
  }
}