import { ApiError } from './apiError.ts'

// texts holds what each HTTP status means for the feature
export function getApiErrorText(
  err: unknown,
  fallback: string,
  texts: Record<number, string>,
): string {
  if (!(err instanceof ApiError)) return fallback
  if (err.status === 401) return 'ההתחברות פגה. צריך לרענן את העמוד ולהתחבר שוב.'
  return texts[err.status] ?? fallback
}
