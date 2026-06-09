import type { ProblemDetail } from '../api/types';

export function mapApiError(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'An unexpected error occurred.';
  }

  const axiosError = error as {
    response?: { status: number; data: ProblemDetail };
  };
  const status = axiosError.response?.status;
  const detail = axiosError.response?.data?.detail;

  switch (status) {
    case 400:
      return detail ?? 'Invalid input — check the form.';
    case 401:
      return 'Session expired. Please sign in again.';
    case 404:
      return 'Not found — it may have been deleted.';
    case 409:
      return detail ?? 'Conflict — this action cannot be completed.';
    case 422:
      return 'This action is not allowed in the current state.';
    case 500:
      return 'Something went wrong. Please try again.';
    default:
      return (
        detail ?? "Can't reach the server. Check your connection."
      );
  }
}
