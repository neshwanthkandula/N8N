import { auth } from "@clerk/nextjs/server";
import { prisma } from "@repo/db";
import { NextResponse } from "next/server";

export  async function GET(){
    try{
        const {userId} = await auth()

        if(!userId){
            return NextResponse.json({ error : "Unauthorised"}, { status : 401})
        }

        const workflows = await prisma.workflow.findMany({
            where : {
                userId : userId
            },
            orderBy : {
                createdAt : "desc"
            }
        })

        return NextResponse.json({ workflows})
   }catch(err){
    return NextResponse.json({ error : "Failed to fetch workflows"}, { status : 500})
   } 
}