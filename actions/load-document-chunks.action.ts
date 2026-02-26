"use server";

import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { mergeChunks } from "@/lib/rich-text-chunks";
import type { JSONContent } from "@tiptap/react";

const loadSchema = z.object({ documentId: z.string().cuid() });

export type LoadDocumentChunksResult =
  | { success: true; content: JSONContent }
  | { success: false; error: string };

export async function loadDocumentChunks(
  input: z.infer<typeof loadSchema>,
): Promise<LoadDocumentChunksResult> {
  const parsed = loadSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message };
  }

  const { documentId } = parsed.data;

  try {
    const chunks = await prisma.documentChunk.findMany({
      where: { document_id: documentId },
      orderBy: { chunk_index: "asc" },
    });

    const content = mergeChunks(
      chunks.map((c) => c.content as Parameters<typeof mergeChunks>[0][number]),
    );
    return { success: true, content };
  } catch (err) {
    console.error("loadDocumentChunks error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load document",
    };
  }
}
