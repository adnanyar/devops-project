"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

import {
  API_BASE_URL,
  createItem,
  deleteItem,
  getHealth,
  Item,
  listItems,
  updateItem,
} from "@/lib/api";

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [health, setHealth] = useState<string>("checking...");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const [healthResult, itemsResult] = await Promise.all([
        getHealth(),
        listItems(),
      ]);
      setHealth(`${healthResult.status} · DB ${healthResult.database}`);
      setItems(itemsResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach API");
      setHealth("unreachable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    try {
      await createItem({
        title: title.trim(),
        description: description.trim() || undefined,
      });
      setTitle("");
      setDescription("");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create item");
    }
  }

  async function toggleCompleted(item: Item) {
    try {
      await updateItem(item.id, { completed: !item.completed });
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update item");
    }
  }

  async function removeItem(id: number) {
    try {
      await deleteItem(id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete item");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
        <header className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-cyan-400">
            DevOps Project
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Next.js · FastAPI · PostgreSQL
          </h1>
          <p className="text-slate-400">
            Frontend talks to the API at{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-300">
              {API_BASE_URL}
            </code>
          </p>
          <p className="text-sm text-slate-300">
            Health: <span className="text-emerald-400">{health}</span>
          </p>
        </header>

        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
        >
          <h2 className="text-lg font-medium">Add item</h2>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Title"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none ring-cyan-500 focus:ring-2"
          />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Description (optional)"
            rows={3}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none ring-cyan-500 focus:ring-2"
          />
          <button
            type="submit"
            className="rounded-xl bg-cyan-500 px-4 py-2 font-medium text-slate-950 transition hover:bg-cyan-400"
          >
            Create
          </button>
        </form>

        {error ? (
          <p className="rounded-xl border border-rose-700/50 bg-rose-950/40 px-4 py-3 text-rose-300">
            {error}
          </p>
        ) : null}

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Items</h2>
            <button
              type="button"
              onClick={() => void refresh()}
              className="text-sm text-cyan-400 hover:text-cyan-300"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="text-slate-400">Loading...</p>
          ) : items.length === 0 ? (
            <p className="text-slate-400">No items yet. Create one above.</p>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 px-4 py-3"
                >
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => void toggleCompleted(item)}
                      className="text-left"
                    >
                      <p
                        className={`font-medium ${
                          item.completed
                            ? "text-slate-500 line-through"
                            : "text-slate-100"
                        }`}
                      >
                        {item.title}
                      </p>
                    </button>
                    {item.description ? (
                      <p className="text-sm text-slate-400">{item.description}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeItem(item.id)}
                    className="text-sm text-rose-400 hover:text-rose-300"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
