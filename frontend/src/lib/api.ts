const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

export type Item = {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  created_at: string;
};

export type HealthResponse = {
  status: string;
  database: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function getHealth() {
  return request<HealthResponse>("/health");
}

export function listItems() {
  return request<Item[]>("/api/items");
}

export function createItem(payload: {
  title: string;
  description?: string;
}) {
  return request<Item>("/api/items", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateItem(
  id: number,
  payload: Partial<Pick<Item, "title" | "description" | "completed">>,
) {
  return request<Item>(`/api/items/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteItem(id: number) {
  return request<void>(`/api/items/${id}`, {
    method: "DELETE",
  });
}

export { API_BASE_URL };
