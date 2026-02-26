import type { JSONContent } from "@tiptap/react";

/**
 * Format used to store rich text from the editor.
 * Persist as JSON (chunked for large docs — see lib/rich-text-chunks.ts and DocumentChunk in Prisma).
 *
 * - Save: get JSON from editor → chunkDocument() → saveDocumentChunks(). Each chunk is stored in one row.
 * - Load: loadDocumentChunks(documentId) → mergeChunks() → pass content to editor or your custom renderer.
 */
export type StoredRichTextContent = JSONContent;
