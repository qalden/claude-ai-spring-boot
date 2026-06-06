import { AxiosError } from 'axios';
import type { ProblemDetail } from '@/api/types';

export interface ParsedError {
  title: string;
  message: string;
  fields?: Record<string, string>;
  status?: number;
}

export const mapApiError = (error: unknown): ParsedError => {
  const axiosError = error as AxiosError;
  const problemDetail = axiosError?.response?.data as ProblemDetail | undefined;

  if (!problemDetail) {
    return {
      title: 'Network Error',
      message: 'Failed to connect to server. Please check your connection.',
    };
  }

  const { status, detail, errors } = problemDetail;

  const baseError = {
    status,
    fields: errors,
  };

  switch (status) {
    case 400:
      return {
        title: 'Invalid Input',
        message: detail || 'Please check your input and try again.',
        ...baseError,
      };
    case 401:
      return {
        title: 'Unauthorized',
        message: 'Your session has expired. Please log in again.',
        ...baseError,
      };
    case 404:
      return {
        title: 'Not Found',
        message: detail || 'This resource was not found.',
        ...baseError,
      };
    case 409:
      return {
        title: 'Conflict',
        message: detail || 'This action cannot be performed right now.',
        ...baseError,
      };
    case 422:
      return {
        title: 'Invalid Operation',
        message: detail || 'This action violates business rules.',
        ...baseError,
      };
    case 500:
      return {
        title: 'Server Error',
        message: 'An unexpected error occurred. Please try again later.',
        ...baseError,
      };
    default:
      return {
        title: 'Error',
        message: detail || 'An unexpected error occurred.',
        ...baseError,
      };
  }
};
