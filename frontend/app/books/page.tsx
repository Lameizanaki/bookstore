"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  email: string;
  role: "USER" | "ADMIN";
};

type Book = {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  imageUrl: string;
};

export default function BooksPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAdd, setShowAdd] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("bookstore_token");
    const storedUser = localStorage.getItem("bookstore_user");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    setUser(JSON.parse(storedUser));

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/books`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setBooks(data.books))
      .finally(() => setLoading(false));
  }, [router]);

  function logout() {
    localStorage.clear();
    router.replace("/login");
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this book?")) return;
    const token = localStorage.getItem("bookstore_token");
    if (!token) return;

    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/books/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    setBooks((prev) => prev.filter((b) => b.id !== id));
  }

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const token = localStorage.getItem("bookstore_token");
    if (!token) return;

    const form = new FormData(e.currentTarget);
    const payload = {
      title: form.get("title"),
      author: form.get("author"),
      description: form.get("description"),
      price: Number(form.get("price")),
      imageUrl: form.get("imageUrl"),
    };

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/books`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const newBook = await res.json();
    setBooks((prev) => [newBook, ...prev]);
    setShowAdd(false);
    e.currentTarget.reset();
  }

  async function handleEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingBook) return;

    const token = localStorage.getItem("bookstore_token");
    if (!token) return;

    const form = new FormData(e.currentTarget);
    const payload = {
      title: form.get("title"),
      author: form.get("author"),
      description: form.get("description"),
      price: Number(form.get("price")),
      imageUrl: form.get("imageUrl"),
    };

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/books/${editingBook.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );

    const updated = await res.json();
    setBooks((prev) =>
      prev.map((b) => (b.id === updated.id ? updated : b))
    );
    setEditingBook(null);
  }

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top bar */}
      <header className="bg-white border-b sticky top-0">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between">
          <div>
            <h1 className="font-semibold">Bookstore</h1>
            <p className="text-xs text-gray-500">
              {user?.email} ({user?.role})
            </p>
          </div>
          <button onClick={logout} className="text-sm underline">
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {user?.role === "ADMIN" && (
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="mb-4 bg-black text-white px-4 py-2 rounded"
          >
            + Add Book
          </button>
        )}

        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="mb-6 bg-white p-4 rounded shadow grid gap-3 sm:grid-cols-2"
          >
            <input name="title" placeholder="Title" required className="border p-2 rounded" />
            <input name="author" placeholder="Author" required className="border p-2 rounded" />
            <input name="price" type="number" step="0.01" placeholder="Price" required className="border p-2 rounded" />
            <input name="imageUrl" placeholder="Image URL" required className="border p-2 rounded" />
            <textarea name="description" placeholder="Description" required className="border p-2 rounded sm:col-span-2" />
            <button className="bg-black text-white px-4 py-2 rounded sm:col-span-2">
              Save
            </button>
          </form>
        )}

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <div key={book.id} className="bg-white rounded-xl shadow overflow-hidden flex flex-col">
              <img src={book.imageUrl} className="h-44 w-full object-cover" />
              <div className="p-4 flex flex-col flex-1">
                <h2 className="font-semibold">{book.title}</h2>
                <p className="text-sm text-gray-600">by {book.author}</p>
                <p className="text-sm text-gray-700 mt-2 line-clamp-3">
                  {book.description}
                </p>

                <div className="mt-auto pt-4 flex justify-between items-center">
                  <span className="font-semibold">${book.price}</span>
                  {user?.role === "ADMIN" && (
                    <div className="flex gap-3 text-sm">
                      <button onClick={() => setEditingBook(book)} className="underline">
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(book.id)}
                        className="text-red-600 underline"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Edit modal */}
      {editingBook && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">
          <form
            onSubmit={handleEdit}
            className="bg-white p-4 rounded w-full max-w-md space-y-2"
          >
            <h2 className="font-semibold">Edit Book</h2>
            <input name="title" defaultValue={editingBook.title} className="border p-2 w-full rounded" />
            <input name="author" defaultValue={editingBook.author} className="border p-2 w-full rounded" />
            <input name="price" type="number" step="0.01" defaultValue={editingBook.price} className="border p-2 w-full rounded" />
            <input name="imageUrl" defaultValue={editingBook.imageUrl} className="border p-2 w-full rounded" />
            <textarea name="description" defaultValue={editingBook.description} className="border p-2 w-full rounded" />
            <div className="flex gap-2">
              <button className="bg-black text-white px-4 py-2 rounded">Save</button>
              <button type="button" onClick={() => setEditingBook(null)} className="border px-4 py-2 rounded">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
