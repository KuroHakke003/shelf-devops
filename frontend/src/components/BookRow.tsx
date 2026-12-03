import { STATUSES, STATUS_LABELS, type Book, type BookInput, type Status } from "../types";

interface Props {
  book: Book;
  onUpdate: (id: number, patch: Partial<BookInput>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export default function BookRow({ book, onUpdate, onDelete }: Props) {
  function handleDelete() {
    if (window.confirm(`Remove “${book.title}” from your shelf?`)) {
      void onDelete(book.id);
    }
  }

  return (
    <li className={`book book-${book.status}`}>
      <div className="book-main">
        <h3>{book.title}</h3>
        <p className="author">{book.author}</p>
        {book.notes && <p className="notes">{book.notes}</p>}
      </div>

      <div className="book-controls">
        <select
          aria-label={`Status for ${book.title}`}
          value={book.status}
          onChange={(e) => void onUpdate(book.id, { status: e.target.value as Status })}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>

        <select
          aria-label={`Rating for ${book.title}`}
          value={book.rating ?? ""}
          onChange={(e) =>
            void onUpdate(book.id, { rating: e.target.value === "" ? null : Number(e.target.value) })
          }
        >
          <option value="">Unrated</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n} / 5
            </option>
          ))}
        </select>

        <button type="button" className="link-danger" onClick={handleDelete}>
          Remove
        </button>
      </div>
    </li>
  );
}
