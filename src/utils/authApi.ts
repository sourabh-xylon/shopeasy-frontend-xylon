import { API_ENDPOINTS, CONTENT_TYPES } from './apiConstants';

export async function requestSignupOtp(email: string) {
  const res = await fetch(API_ENDPOINTS.AUTH.SIGNUP_REQUEST_OTP, {
    method: 'POST',
    headers: { 'Content-Type': CONTENT_TYPES.JSON, accept: 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error('Failed to request signup OTP');
  return res.json().catch(() => ({}));
}

export async function verifySignupOtp(email: string, otp: string) {
  const res = await fetch(API_ENDPOINTS.AUTH.SIGNUP_VERIFY_OTP, {
    method: 'POST',
    headers: { 'Content-Type': CONTENT_TYPES.JSON, accept: 'application/json' },
    body: JSON.stringify({ email, otp }),
  });
  if (!res.ok) throw new Error('Failed to verify signup OTP');
  return res.json().catch(() => ({}));
}

export async function requestLoginOtp(email: string) {
  const res = await fetch(API_ENDPOINTS.AUTH.LOGIN_REQUEST_OTP, {
    method: 'POST',
    headers: { 'Content-Type': CONTENT_TYPES.JSON, accept: 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error('Failed to request login OTP');
  return res.json().catch(() => ({}));
}

export async function verifyLoginOtp(email: string, otp: string) {
  const res = await fetch(API_ENDPOINTS.AUTH.LOGIN_VERIFY_OTP, {
    method: 'POST',
    headers: { 'Content-Type': CONTENT_TYPES.JSON, accept: 'application/json' },
    body: JSON.stringify({ email, otp }),
  });
  if (!res.ok) throw new Error('Failed to verify login OTP');
  return res.json().catch(() => ({}));
}
