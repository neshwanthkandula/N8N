import { prisma } from "@repo/db";
import { sendEmail } from "./execution/email";
import { executeTelegram } from "./execution/telegram";
import { update_Db } from "./lib/functions";

interface nodeProps {
    type: string;
    id: string;
    workflowId: string;
    config: any;
    position: any;
    createdAt: Date;
    updatedAt: Date;
}

interface emailProps {
    body : string,
    email : string,
    subject : string
}

export interface telegramProps{
    text : string,
    chatId : string,
    botToken : string
}

export async function executeNode(node : nodeProps, executionId : string , Data : Record<string, any>){
    try{
        await prisma.nodeExecution.create({ //we should place processing
            data : {
                nodeId : node.id,
                executionId : executionId,
                executed : false
            }
        })
        
        switch (node.type) {
            case "telegram":
                executeTelegram(node.config, Data);
                break;

            case "email":
                const data = node.config as emailProps;
                sendEmail(data.email, data.body, data.subject, Data);
                break

            case "trigger":
                break
            default:
                update_Db(executionId, node.id, false);
        }

        update_Db(executionId, node.id, true); //node-executed = true
    }catch(er){
        update_Db(executionId, node.id, false);
    }
}