"use client";
import RichTextEditor from "@/components/rich-text-editor";
import { useState } from "react";
import { type Content } from "@tiptap/react";

export default function Home() {
  const [post, setPost] = useState<Content>("");
  const onchange = (content: Content) => {
    setPost(content);
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      <RichTextEditor content={post} onchange={onchange} />
      <div className="mt-4 font-mono text-sm max-h-96 overflow-auto bg-slate-100 p-4 rounded">
        {typeof post === "string" ? post : JSON.stringify(post, null, 2)}
      </div>
    </div>
  );
}
