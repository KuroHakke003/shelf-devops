import { useState, type FormEvent } from "react";
import { STATUSES, STATUS_LABELS, type BookInput, type Status } from "../types";

interface Props {
  onCreate: (input: BookInput) => Promise<void>;
}

export default function BookForm({ onCreate }: Props) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState<Status>("want_to_read");
  const [rating, setRating] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onCreate({
        title: title.trim(),
        author: author.trim(),
        status,
        rating: rating === "" ? null : Number(rating),
        notes: notes.trim() || null,
      });
      setTitle("");
      setAuthor("");
      setStatus("want_to_read");
      setRating("");
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the book.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="book-form" onSubmit={handleSubmit}>
      <h2>Add a book</h2>

      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required />
      </label>

      <label>
        Author
        <input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={200} required />
      </label>

      <div className="form-pair">
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>

        <label>
          Rating
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="">None</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Notes
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} rows={3} />
      </label>

      {error && <p className="error" role="alert">{error}</p>}

      <button type="submit" className="primary" disabled={busy}>
        {busy ? "Saving…" : "Save book"}
      </button>
    </form>
  );
}
