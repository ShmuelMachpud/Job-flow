import { HttpError } from "../../../shared/errors/httpError.js";
import { readText, toInputFields } from "../../../shared/utils/inputFields.js";
import type { CvUploadInput, NewCvInput } from "../types/cvs.types.js";
import { detectFileType, getTypeFromName } from "./cvFile.js";

export const MAX_CV_FILE_SIZE = 5 * 1024 * 1024;

const MAX_NAME_LENGTH = 100;
const MAX_FILE_NAME_LENGTH = 255;

export function parseCvName(body: unknown): string {
  return readText(toInputFields(body), "name", MAX_NAME_LENGTH);
}

export function parseCvUploadInput(body: unknown): CvUploadInput {
  const input = readNames(body);
  if (!getTypeFromName(input.fileName)) {
    throw new HttpError(415, "fileName must end with .pdf, .doc or .docx");
  }
  return input;
}

// The names come apart from the body, because the body is the file itself.
export function parseNewCvInput(names: unknown, body: unknown): NewCvInput {
  const { name, fileName } = readNames(names);
  if (!Buffer.isBuffer(body)) throw new HttpError(400, "The file is required");

  const fileType = detectFileType(fileName, body);
  if (!fileType) throw new HttpError(415, "The file must be a PDF or Word file");
  return { name, fileName, fileType, content: body };
}

function readNames(fields: unknown): CvUploadInput {
  return {
    name: parseCvName(fields),
    fileName: readText(toInputFields(fields), "fileName", MAX_FILE_NAME_LENGTH),
  };
}
