import type { JSONContent } from "@tiptap/react";

/** One chunk is a valid TipTap doc (root with a slice of block-level content). */
export type DocumentChunkJson = JSONContent;

export type ChunkOptions = {
  /** Max block-level nodes per chunk. Keeps each DB row/API payload small. */
  maxBlocksPerChunk: number;
};

const DEFAULT_OPTIONS: ChunkOptions = {
  maxBlocksPerChunk: 50,
};

/**
 * Splits a full TipTap document into smaller doc fragments (chunks).
 * Use when persisting: save each chunk in a separate row/call so payloads stay small.
 */
export function chunkDocument(
  fullDoc: JSONContent,
  options: Partial<ChunkOptions> = {},
): DocumentChunkJson[] {
  const { maxBlocksPerChunk } = { ...DEFAULT_OPTIONS, ...options };
  const content = fullDoc.content ?? [];
  if (content.length === 0) {
    return [{ type: "doc", content: [] }];
  }

  const chunks: DocumentChunkJson[] = [];
  for (let i = 0; i < content.length; i += maxBlocksPerChunk) {
    const slice = content.slice(i, i + maxBlocksPerChunk);
    chunks.push({ type: "doc", content: slice });
  }
  return chunks;
}

/**
 * Merges chunk docs back into one full document.
 * Use when loading: fetch chunks ordered by index, then merge and pass to editor/renderer.
 */
export function mergeChunks(chunks: DocumentChunkJson[]): JSONContent {
  const content: JSONContent["content"] = [];
  for (const chunk of chunks) {
    const chunkContent = chunk.content ?? [];
    content.push(...chunkContent);
  }
  return { type: "doc", content };
}
