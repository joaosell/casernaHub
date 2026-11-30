import { ApiError } from "./client";

export interface UploadResult {
  id: number;
  url: string;
  mimeType: string;
  size: number;
}

export async function uploadImage(file: File): Promise<UploadResult> {
  const body = new FormData();
  body.append("file", file);

  let response: Response;
  try {
    response = await fetch("/api/uploads", {
      method: "POST",
      credentials: "include",
      body,
    });
  } catch {
    throw new ApiError(
      0,
      "O servidor não está respondendo. Tente novamente em instantes.",
    );
  }

  const data: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const message = (data as { message?: unknown } | undefined)?.message;
    throw new ApiError(
      response.status,
      typeof message === "string"
        ? message
        : "Não foi possível enviar a imagem. Tente novamente.",
    );
  }

  return data as UploadResult;
}
