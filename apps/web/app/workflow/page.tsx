"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

interface WorkflowProps {
  id: string;
  name: string;
  description: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

const Page = () => {
  const [workflows, setWorkflows] = useState<WorkflowProps[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter(); 

  useEffect(() => {
    async function fetchWorkflows() {
      try {
        const res = await fetch("/api/workflows");
        const data = await res.json();
        setWorkflows(data.workflows || []);
      } catch (error) {
        console.error("Failed to fetch workflows", error);
      } finally {
        setLoading(false);
      }
    }

    fetchWorkflows();
  }, []);

  if (loading) {
    return <div className="p-6 text-gray-500">Loading workflows...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold mb-6  text-orange-600">Your Workflows</h1>

      <div className="space-y-4">
        {workflows.map((workflow) => (
          <div
            key={workflow.id}
            className="bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition flex justify-between items-center"
          >
            {/* Left Section */}
            <div className="flex flex-col">
              <h2 className="text-lg font-semibold">{workflow.name}</h2>
              <p className="text-xs text-gray-400 mt-1">
                Created:{" "}
                {new Date(workflow.createdAt).toLocaleDateString()}
              </p>
            </div>

            {/* Middle Section */}
            <div className="hidden md:block text-sm text-blue-600 break-all max-w-md">
              http://localhost:3000/api/webhook/{workflow.id}
            </div>

            {/* Right Section */}
            <div className="flex gap-3">
              <button className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200" onClick={() => router.push(`/workflow/view/${workflow.id}`)}>
                View
              </button>
              <button className="px-4 py-2 text-sm bg-red-100 text-red-600 rounded-lg hover:bg-red-200">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Page;