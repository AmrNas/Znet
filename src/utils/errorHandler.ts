/**
 * Error Handler Utility
 * Handles API errors and returns user-friendly Arabic messages
 */

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface ApiErrorResponse {
  success: false;
  code: string;
  message: string;
  data?: ValidationError[] | any;
  timestamp?: string;
}

/**
 * Extract error code from error object
 */
export const getErrorCode = (error: any): string | null => {
  // Check if error has response data with code
  if (error?.response?.data?.code) {
    return error.response.data.code;
  }

  // Check if error has code property directly
  if (error?.code) {
    return error.code;
  }

  return null;
};

/**
 * Extract error message from error object
 */
export const getErrorMessage = (error: any): string => {
  const errorCode = getErrorCode(error);
  const statusCode = error?.response?.status;
  const serverMessage = error?.response?.data?.message;

  // Handle specific error codes
  if (errorCode) {
    switch (errorCode) {
      // Validation Errors
      case 'VALIDATION_FAILED':
        // If validation errors array exists, return first message
        const validationErrors = error?.response?.data?.data;
        if (Array.isArray(validationErrors) && validationErrors.length > 0) {
          return validationErrors[0].message || serverMessage || 'خطأ في التحقق من البيانات';
        }
        return serverMessage || 'خطأ في التحقق من البيانات';

      // Business Logic Errors
      case 'FAILED':
        return serverMessage || 'فشلت العملية. يرجى المحاولة مرة أخرى';

      // Not Found
      case 'NOT_FOUND':
        return serverMessage || 'العنصر المطلوب غير موجود';

      // Authorization Errors
      case 'NOT_ALLOWED':
        return 'لا يمكنك القيام بهذه العملية';

      case 'ACCESS_DENIED':
        return 'ليس لديك صلاحية للوصول إلى هذا المورد';

      // Token Errors
      case 'TOKEN_EXPIRED':
        return 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى';

      case 'INVALID_TOKEN':
        return 'جلسة غير صالحة. يرجى تسجيل الدخول مرة أخرى';

      // Authentication Errors
      case 'AUTH_INVALID_CREDENTIALS':
        return 'اسم المستخدم أو كلمة المرور غير صحيحة';

      case 'AUTH_INACTIVE_ACCOUNT':
        return 'الحساب غير نشط. يرجى الاتصال بالإدارة';

      case 'AUTH_NOT_AUTHENTICATED':
        return 'يجب تسجيل الدخول أولاً';

      case 'AUTH_NO_TOKEN':
        return 'يجب تسجيل الدخول أولاً';

      case 'AUTH_USER_INACTIVE':
        return 'الحساب غير نشط';

      // Server Errors
      case 'SERVER_ERROR':
        return 'حدث خطأ في السيرفر. يرجى المحاولة لاحقاً';

      case 'TRANSACTION_FAILED':
        // Check if it's a duplicate payment error
        if (serverMessage && serverMessage.includes('already paid')) {
          return 'المشترك دفع بالفعل ولم يتم تسوية مدفوعاته بعد';
        }
        return serverMessage || 'فشلت العملية. يرجى المحاولة مرة أخرى';

      // Duplicate Payment Error
      case 'DUPLICATE_PAYMENT':
        return 'المشترك دفع بالفعل ولم يتم تسوية مدفوعاته بعد';

      // Rate Limiting
      case 'TOO_MANY_REQUESTS':
        return 'تم تجاوز الحد المسموح من الطلبات. يرجى المحاولة بعد قليل';

      // Network Errors
      case 'NETWORK_ERROR':
      case 'ERR_NETWORK':
      case 'ECONNREFUSED':
      case 'ETIMEDOUT':
        return 'خطأ في الاتصال بالشبكة. يرجى التحقق من اتصالك بالإنترنت';
    }
  }

  // Handle by status code if no specific code
  if (statusCode) {
    switch (statusCode) {
      case 400:
        return serverMessage || 'طلب غير صالح';
      case 401:
        return serverMessage || 'يجب تسجيل الدخول أولاً';
      case 403:
        return serverMessage || 'ليس لديك صلاحية للوصول';
      case 404:
        return serverMessage || 'العنصر المطلوب غير موجود';
      case 500:
        return 'حدث خطأ في السيرفر. يرجى المحاولة لاحقاً';
      default:
        return serverMessage || 'حدث خطأ غير متوقع';
    }
  }

  // Fallback to error message
  return error?.message || 'حدث خطأ غير متوقع';
};

/**
 * Extract error title (for Alert)
 */
export const getErrorTitle = (error: any): string => {
  const errorCode = getErrorCode(error);

  if (errorCode === 'VALIDATION_FAILED') {
    return 'خطأ في التحقق';
  }

  if (errorCode === 'NETWORK_ERROR' || errorCode === 'ERR_NETWORK') {
    return 'خطأ في الاتصال';
  }

  return 'خطأ';
};

/**
 * Check if error requires logout/redirect
 */
export const requiresAuthRedirect = (error: any): boolean => {
  const errorCode = getErrorCode(error);
  const statusCode = error?.response?.status;

  // Token errors require redirect
  if (errorCode === 'TOKEN_EXPIRED' || errorCode === 'INVALID_TOKEN') {
    return true;
  }

  // 401 status code might require redirect (except for login endpoint)
  if (statusCode === 401 &&
    (errorCode === 'AUTH_NOT_AUTHENTICATED' || errorCode === 'AUTH_NO_TOKEN')) {
    return true;
  }

  return false;
};

/**
 * Extract validation errors for form fields
 * Returns object with field names as keys and error messages as values
 */
export const getValidationErrors = (error: any): Record<string, string> => {
  const errorCode = getErrorCode(error);

  if (errorCode !== 'VALIDATION_FAILED') {
    return {};
  }

  const validationErrors = error?.response?.data?.data;

  if (!Array.isArray(validationErrors)) {
    return {};
  }

  const fieldErrors: Record<string, string> = {};

  validationErrors.forEach((err: ValidationError) => {
    if (err.field && err.message) {
      fieldErrors[err.field] = err.message;
    }
  });

  return fieldErrors;
};

/**
 * Check if error is a validation error
 */
export const isValidationError = (error: any): boolean => {
  return getErrorCode(error) === 'VALIDATION_FAILED';
};

