"use server";

import { z } from "zod";

import { prisma } from "@/lib/prisma";
import type { DocumentChunkJson } from "@/lib/rich-text-chunks";

const saveDocumentChunksSchema = z.object({
  documentId: z.string().cuid().nullable(),
  chunks: z.array(z.record(z.unknown())),
  title: z.string().optional(),
});

export type SaveDocumentChunksInput = z.infer<typeof saveDocumentChunksSchema>;

export type SaveDocumentChunksResult =
  | { success: true; documentId: string }
  | { success: false; error: string };

export async function saveDocumentChunks(
  input: SaveDocumentChunksInput,
): Promise<SaveDocumentChunksResult> {
  const parsed = saveDocumentChunksSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message };
  }

  const { documentId, chunks, title } = parsed.data;

  try {
    if (documentId) {
      await prisma.$transaction(async (tx) => {
        await tx.documentChunk.deleteMany({ where: { document_id: documentId } });
        await tx.document.update({
          where: { id: documentId },
          data: { title: title ?? undefined, updated_at: new Date() },
        });
        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i] as DocumentChunkJson;
          await tx.documentChunk.create({
            data: {
              document_id: documentId,
              chunk_index: i,
              content: chunk as object,
            },
          });
        }
      });
      return { success: true, documentId };
    }

    const doc = await prisma.$transaction(async (tx) => {
      const d = await tx.document.create({
        data: { title: title ?? undefined },
      });
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i] as DocumentChunkJson;
        await tx.documentChunk.create({
          data: {
            document_id: d.id,
            chunk_index: i,
            content: chunk as object,
          },
        });
      }
      return d;
    });

    return { success: true, documentId: doc.id };
  } catch (err) {
    console.error("saveDocumentChunks error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save document",
    };
  }
}
