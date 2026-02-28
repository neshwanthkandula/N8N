import express, { Request, Response } from "express";
import { prisma } from "@repo/db"
import { redis } from "./lib/redis";


const app = express();
const PORT = 3000;

app.use(express.json());

app.post("/webhook/:id",async (req: Request, res: Response) => {
  const id = req.params.id;

  const validId = await prisma.workflow.findUnique({ 
    where : {
      id : id || ""
    }
  })

  if(!validId || !id){
    return res.status(400).json({error : "invalid webhookId"});
  }

  const execute = await prisma.execution.create({
    data : {
      workflowId : id

    }
  })

  const node = await prisma.node.findUnique({
    where : {
      id : id,
      type : "trigger"
    }
  })

  redis.publish("worker", JSON.stringify({
    executionId: execute.id,
    nodeId: node?.id,
    data : req.body
  }))

  res.status(200).json({
    message : "webhook triggered"
  })
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});