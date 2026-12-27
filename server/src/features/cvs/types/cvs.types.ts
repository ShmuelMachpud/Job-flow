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

export interface NewCvInput extends CvFile {
  name: string;
}
