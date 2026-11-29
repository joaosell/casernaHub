export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  get hasFieldErrors(): boolean {
    return Object.keys(this.fieldErrors).length > 0;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: object;
}

interface ErrorBody {
  message?: unknown;
  errors?: FieldErrors;
}

function toQueryString(query: object = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

export async function request<T>(
  path: string,
  { method = "GET", body, query }: RequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch("/api" + path + toQueryString(query), {
      method,
      credentials: "include",
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      0,
      "O servidor não está respondendo. Tente novamente em instantes.",
    );
  }

  const data: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    throw toApiError(response.status, data);
  }
  return data as T;
}

function toApiError(status: number, data: unknown): ApiError {
  if (status >= 500) {
    return new ApiError(
      status,
      "O servidor não está respondendo. Tente novamente em instantes.",
    );
  }

  const { message, errors } = (data ?? {}) as ErrorBody;
  return new ApiError(
    status,
    typeof message === "string"
      ? message
      : "Ocorreu um erro inesperado. Tente novamente.",
    errors,
  );
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Ocorreu um erro inesperado. Tente novamente.";
}
