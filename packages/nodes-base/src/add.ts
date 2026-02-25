
export type NodeKind = "TRIGGER" | "ACTION" | "AI";

export type NodeShape = "rectangle" | "d-shape" | "pill";

export type FieldType = | "string" | "number" | "select";

export interface NodeField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
}

export interface NodeStyle {
  container: string;   // full tailwind class
  image : string        // image
}

export interface NodeDefinition {
  type: string;
  title: string;
  kind: NodeKind;
  fields: NodeField[];
  style: NodeStyle;
}


export const manualTrigger: NodeDefinition = {
  type: "trigger",
  title: "Webhook",
  kind: "TRIGGER",
  fields: [],
  style: {
    container:  "d-shape",
    image : "/nodes/telegram.png",
  },
};


export const telegramNode: NodeDefinition = {
  type: "telegram",
  title: "Telegram",
  kind: "ACTION",
  fields: [
    { name: "chatId", label: "Chat ID", type: "string"  , required :true },
    { name: "text", label: "Text", type: "string" , required : true},
  ],
  style: {
    container: "rectangle",
    image : "/nodes/webhook.png"
  },
};

export const NODE_DEFINITIONS = [
  manualTrigger,
  telegramNode,
];