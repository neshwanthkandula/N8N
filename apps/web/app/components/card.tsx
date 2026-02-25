"use client"

import { useState } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import toast from "react-hot-toast"

interface Props {
  onSubmit: (name: string, description: string) => Promise<void>
  onCancel: () => void
}

export function PublishCard({ onSubmit, onCancel }: Props) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)

  async function handlePublish() {
    if (!name.trim()) {
      toast.error("Workflow name is required.")
      return
    }

    try {
      setLoading(true)
      await onSubmit(name, description)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" />

      <div className="fixed inset-0 flex items-center justify-center z-50">
        <Card className="w-full max-w-lg shadow-2xl rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-center py-3 bg-orange-600 text-white rounded-xl">
              Publish Workflow
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label>Workflow Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter workflow name"
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter description"
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3">
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>

            <Button
              onClick={handlePublish}
              disabled={loading}
              className="bg-orange-600 hover:bg-orange-500"
            >
              {loading ? "Publishing..." : "Publish"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </>
  )
}