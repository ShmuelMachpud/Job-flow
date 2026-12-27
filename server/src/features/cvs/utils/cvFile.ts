import path from "node:path";
import type { CvFile, CvFileType } from "../types/cvs.types.js";

const CONTENT_TYPES: Record<CvFileType, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

// The bytes that a file of each type starts with.
const SIGNATURES: Record<CvFileType, Buffer> = {
  pdf: Buffer.from("%PDF-"),
  doc: Buffer.from("d0cf11e0a1b11ae1", "hex"),
  docx: Buffer.from("504b0304", "hex"),
};

// Returns null when the file is not of an allowed type.
export function getTypeFromName(fileName: string): CvFileType | null {
  const extension = path.extname(fileName).slice(1).toLowerCase();
  const types = Object.keys(SIGNATURES) as CvFileType[];
  return types.find((item) => item === extension) ?? null;
}

// Also returns null when the content does not match the name.
export function detectFileType(fileName: string, content: Buffer): CvFileType | null {
  const type = getTypeFromName(fileName);
  if (!type) return null;

  // Some PDF files have a few bytes before it.
  return content.subarray(0, 1024).includes(SIGNATURES[type]) ? type : null;
}

// Browsers show a PDF in the tab, and download a Word file.
export function getFileHeaders({ fileName, fileType }: CvFile): Record<string, string> {
  const disposition = fileType === "pdf" ? "inline" : "attachment";
  // The form that RFC 5987 defines for names that are not ASCII, such as Hebrew ones.
  const encodedName = encodeURIComponent(fileName).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return {
    "Content-Type": CONTENT_TYPES[fileType],
    "Content-Disposition": `${disposition}; filename*=UTF-8''${encodedName}`,
    "X-Content-Type-Options": "nosniff",
    // The file is personal, so nothing on the way may keep a copy.
    "Cache-Control": "private, no-store",
  };
}
