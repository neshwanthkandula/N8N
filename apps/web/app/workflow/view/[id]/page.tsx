

import { prisma } from "@repo/db";
import { Flow } from "@/app/components/view-flow";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};



export default async function Page({ params }: PageProps) {
  const { id } =await  params;

  const workflow = await prisma.workflow.findUnique({
    where : {
      id : id
    },
    include :{
      nodes : true,
      edges : true
    }
  })

  console.log("workflow", workflow);
  
  if (!workflow) {
    return <div>Workflow not found</div>;
  }

  return (
  <div>
    <Flow workflow={JSON.parse(JSON.stringify(workflow))} />
  </div>
  )
}

