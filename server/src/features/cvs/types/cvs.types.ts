export type CvFileType = "pdf" | "doc" | "docx";

export interface Cv {
  id: number;
  name: string;
  fileName: string;
  // YYYY-MM-DD
  uploadedDate: string;
}

export interface CvFile {
  fileName: string;
  fileType: CvFileType;
  content: Buffer;
}

// What an agent says about a file before it uploads it.
export interface CvUploadInput {
  name: string;
  fileName: string;
}

export interface CvUpload extends CvUploadInput {
  userId: number;
}

export interface NewCvInput extends CvFile {
  name: string;
}
