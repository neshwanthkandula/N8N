"use client";

import { useState } from "react";
import { NODE_DEFINITIONS } from "@repo/nodes-base";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";

interface Props {
  type: string;
  onSave: (type: string, config: any) => void;
  onCancel: () => void;
}

export function NodeConfigModal({ type, onSave, onCancel }: Props) {
  const definition = NODE_DEFINITIONS.find((n) => n.type === type);
  const [formData, setFormData] = useState<any>({});

  if (!definition) return null;

  function handleChange(name: string, value: any) {
    setFormData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  }

  function validate() {
    if (!definition) return false;
    
    const missing: string[] = [];

    definition.fields.forEach((field) => {
      if (field.required  && !formData[field.name]) {
        missing.push(field.label);
      }
    });

    if (missing.length > 0) {
      toast.error(`Please fill Detail's`);
      return false;
    }

    return true;
  }

  function handleSubmit() {
    if (!validate()) return;

    toast.success("Node configured successfully");
    onSave(type, formData);
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" />

      <div className="fixed inset-0 flex items-center justify-center z-50">
        <Card className="w-full max-w-lg shadow-xl">
          <CardHeader>
            <CardTitle className="font-bold text-white py-4 bg-orange-600 rounded-xl text-center">
              Configure {definition.title}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {definition.fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label>{field.label}</Label>
                <Input
                  value={formData[field.name] || ""}
                  onChange={(e) =>
                    handleChange(field.name, e.target.value)
                  }
                />
              </div>
            ))}
          </CardContent>

          <CardFooter className="flex justify-end gap-3">
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="bg-orange-600 hover:bg-orange-500"
            >
              OK
            </Button>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}