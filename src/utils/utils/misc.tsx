import axios from "axios";

export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

export function isNotFound(error: unknown): boolean {
  const e = error as { status?: number; response?: { status?: number } } | null
  return e?.status === 404 || e?.response?.status === 404
}
