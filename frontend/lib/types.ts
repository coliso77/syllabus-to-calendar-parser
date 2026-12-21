export interface Deadline {
  title: string;
  due_date: string;
  description: string;
}

export interface Syllabus {
  deadlines: Deadline[];
}

export type LoadingState = null | "uploading" | "downloading";