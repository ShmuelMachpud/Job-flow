import { HttpError } from "../../../shared/errors/httpError.js";
import { readText, toInputFields } from "../../../shared/utils/inputFields.js";
import type { NewCvInput } from "../types/cvs.types.js";
import { detectFileType } from "./cvFile.js";

export const MAX_CV_FILE_SIZE = 5 * 1024 * 1024;

const MAX_NAME_LENGTH = 100;
const MAX_FILE_NAME_LENGTH = 255;

export function parseCvName(body: unknown): string {
  return readText(toInputFields(body), "name", MAX_NAME_LENGTH);
}

// The names come in the query, because the body is the file itself.
export function parseNewCvInput(query: unknown, body: unknown): NewCvInput {
  const name = parseCvName(query);
  const fileName = readText(toInputFields(query), "fileName", MAX_FILE_NAME_LENGTH);
  if (!Buffer.isBuffer(body)) throw new HttpError(400, "The file is required");

  const fileType = detectFileType(fileName, body);
  if (!fileType) throw new HttpError(415, "The file must be a PDF or Word file");
  return { name, fileName, fileType, content: body };
}
