import { redis } from "./lib/redis";
import { prisma } from "@repo/db";
import { executeNode } from "./engine";
import { getValidChildren } from "./lib/functions";

async function main(){
    while(true){
        const result = await redis.brpop("worker", 0);
        if(!result) continue;

        const [, job] = result;
        const { executionId, nodeId, Data } = JSON.parse(job);

        const node = await prisma.node.findUnique({
            where: { id: nodeId }
        });

        if(!node){
            continue;
        }

        await executeNode(node, executionId, Data);
        const children = await getValidChildren(executionId, nodeId);

        for (const childId of children) {
            await redis.lpush(
                "execution-queue",
                JSON.stringify({
                    executionId,
                    nodeId: childId,
                    data :  Data
                })
            );
        }
    }
}
