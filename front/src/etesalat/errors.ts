const FALLBACK_FA_ERROR = "خطایی در ارتباط با سرور رخ داد. لطفا دوباره تلاش کنید.";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status = 0, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

type ErrorPayload = {
  detail?: string;
  message?: string;
  errors?: Record<string, string[] | string>;
  non_field_errors?: string[];
};

const toPersianStatusMessage = (status: number): string => {
  switch (status) {
    case 400:
      return "درخواست نامعتبر است.";
    case 401:
      return "برای ادامه باید وارد حساب کاربری شوید.";
    case 403:
      return "شما دسترسی لازم برای این عملیات را ندارید.";
    case 404:
      return "مسیر یا داده مورد نظر پیدا نشد.";
    case 500:
      return "خطای داخلی سرور رخ داده است.";
    case 503:
      return "سرویس موقتا در دسترس نیست.";
    default:
      return FALLBACK_FA_ERROR;
  }
};

export const parseBackendError = (status: number, payload?: ErrorPayload): ApiError => {
  const rawDetail =
    payload?.detail ||
    payload?.message ||
    payload?.non_field_errors?.[0] ||
    toPersianStatusMessage(status);

  return new ApiError(rawDetail || FALLBACK_FA_ERROR, status, payload);
};
