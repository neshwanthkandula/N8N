import { prisma } from "@repo/db";

export async function update_Db(id : string, nodeId: string, data :  boolean){
    await prisma.nodeExecution.update({
        where : {
            executionId_nodeId : {
                executionId : id,
                nodeId : nodeId
            }
        },
        data : {
            executed : data,
        }
    })
}

export async function getValidChildren(
  executionId: string,
  nodeId: string
) {
  // 1️⃣ Find direct children
  const outgoingEdges = await prisma.edge.findMany({
    where: { sourceId: nodeId },
    select: { targetId: true },
  });

  if (outgoingEdges.length === 0) {
    return [];
  }

  const childIds = outgoingEdges.map(e => e.targetId);

  const validChildren: string[] = [];

  for (const childId of childIds) {
    // 2️⃣ Find all parents of this child
    const parentEdges = await prisma.edge.findMany({
      where: { targetId: childId },
      select: { sourceId: true },
    });

    const parentIds = parentEdges.map(e => e.sourceId);

    // 3️⃣ Count executed parents in this execution
    const executedParentsCount = await prisma.nodeExecution.count({
      where: {
        executionId,
        nodeId: { in: parentIds },
        executed: true,
      },
    });

    // 4️⃣ If all parents executed → valid
    if (executedParentsCount === parentIds.length) {
      validChildren.push(childId);
    }
  }

  return validChildren;
}

export function parseData(
  template: string,
  data: Record<string, any>
): string {
  let finalData = "";
  let tempData = "";
  let capturing = false;

  for (let i = 0; i < template.length; i++) {
    const char = template[i];

    if (char === "{") {
      capturing = true;
      tempData = "";
      continue;
    }

    if (char === "}" && capturing) {
      capturing = false;

      const keys = tempData.split(".");
      let value: any = data;

      for (const key of keys) {
        if (value && key in value) {
          value = value[key];
        } else {
          value = "";
          break;
        }
      }

      finalData += value ?? "";
      tempData = "";
      continue;
    }

    if (capturing) {
      tempData += char;
    } else {
      finalData += char;
    }
  }

  // If placeholder was never closed, append raw text back
  if (capturing) {
    finalData += "{" + tempData;
  }

  return finalData;
}