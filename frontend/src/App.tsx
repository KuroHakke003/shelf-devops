import { useCallback, useEffect, useRef, useState } from "react";
import { createBook, deleteBook, listBooks, updateBook } from "./api";
import ApiStatus from "./components/ApiStatus";
import BookForm from "./components/BookForm";
import BookRow from "./components/BookRow";
import { STATUSES, STATUS_LABELS, type Book, type BookInput, type Status } from "./types";

type Filter = "all" | Status;

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  const load = useCallback(async () => {
    const requestId = ++latestRequest.current;
    try {
      const data = await listBooks({
        status: filter === "all" ? undefined : filter,
        q: debouncedQuery || undefined,
      });
      if (requestId !== latestRequest.current) return; // a newer request is in flight
      setBooks(data);
      setError(null);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setError(errorMessage(err, "Could not load your books."));
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, [filter, debouncedQuery]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(input: BookInput) {
    await createBook(input);
    await load();
  }

  async function handleUpdate(id: number, patch: Partial<BookInput>) {
    try {
      await updateBook(id, patch);
      await load();
    } catch (err) {
      setError(errorMessage(err, "Could not update the book."));
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteBook(id);
      await load();
    } catch (err) {
      setError(errorMessage(err, "Could not remove the book."));
    }
  }

  const filtered = filter !== "all" || debouncedQuery !== "";

  return (
    <div className="page">
      <header className="masthead">
        <h1>Shelf</h1>
        <p>Books you want to read, are reading, and have finished.</p>
      </header>

      <div className="layout">
        <aside>
          <BookForm onCreate={handleCreate} />
        </aside>

        <main>
          <div className="toolbar">
            <div className="tabs" role="tablist" aria-label="Filter by status">
              {(["all", ...STATUSES] as Filter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  className={filter === f ? "tab active" : "tab"}
                  onClick={() => setFilter(f)}
                >
                  {f === "all" ? "All" : STATUS_LABELS[f]}
                </button>
              ))}
            </div>

            <input
              type="search"
              className="search"
              placeholder="Search title or author"
              aria-label="Search title or author"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {error && <p className="error banner" role="alert">{error}</p>}

          {loading ? (
            <p className="empty">Loading…</p>
          ) : books.length === 0 ? (
            <p className="empty">
              {filtered ? "No books match this filter." : "Your shelf is empty. Add your first book."}
            </p>
          ) : (
            <ul className="books">
              {books.map((book) => (
                <BookRow key={book.id} book={book} onUpdate={handleUpdate} onDelete={handleDelete} />
              ))}
            </ul>
          )}
        </main>
      </div>

      <footer className="footer">
        <ApiStatus />
      </footer>
    </div>
  );
}
