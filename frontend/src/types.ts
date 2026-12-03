export type Status = "want_to_read" | "reading" | "finished";

export const STATUSES: Status[] = ["want_to_read", "reading", "finished"];

export const STATUS_LABELS: Record<Status, string> = {
  want_to_read: "Want to read",
  reading: "Reading",
  finished: "Finished",
};

export interface Book {
  id: number;
  title: string;
  author: string;
  status: Status;
  rating: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookInput {
  title: string;
  author: string;
  status: Status;
  rating: number | null;
  notes: string | null;
}
