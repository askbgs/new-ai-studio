export class ApiError extends Error {
  constructor(message: string, readonly code: string, readonly fields: Record<string, string> = {}) {
    super(message);
  }
}

/** Browser-side call to our own JSON API. Always throws ApiError with a message fit to show. */
export async function api<T = null>(path: string, method: "GET" | "POST" | "PATCH" | "DELETE" = "GET", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", "NETWORK");
  }
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(json?.error?.message ?? "Something failed. Try again.", json?.error?.code ?? "INTERNAL", json?.error?.fields);
  }
  return json.data as T;
}
