import type { Book, BookInput, Status } from "./types";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      ...init,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the API.");
  }

  if (!res.ok) {
    let message = `Request failed (${res.status}).`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") {
        message = body.detail;
      } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
        message = body.detail[0].msg;
      }
    } catch {
      // response had no JSON body; keep the generic message
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export function listBooks(params: { status?: Status; q?: string }): Promise<Book[]> {
  const qs = new URLSearchParams();
  if (params.status) qs.set("status", params.status);
  if (params.q) qs.set("q", params.q);
  const suffix = qs.toString();
  return request<Book[]>(`/api/books${suffix ? `?${suffix}` : ""}`);
}

export function createBook(input: BookInput): Promise<Book> {
  return request<Book>("/api/books", { method: "POST", body: JSON.stringify(input) });
}

export function updateBook(id: number, patch: Partial<BookInput>): Promise<Book> {
  return request<Book>(`/api/books/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
}

export function deleteBook(id: number): Promise<void> {
  return request<void>(`/api/books/${id}`, { method: "DELETE" });
}

/** True when GET /health/ready answers 200. */
export async function checkReady(): Promise<boolean> {
  try {
    const res = await fetch("/health/ready");
    return res.ok;
  } catch {
    return false;
  }
}
