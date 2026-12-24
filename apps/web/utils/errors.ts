import type { ApiErrorBody } from '~/types/api'

export class ApiClientError extends Error {
  status: number
  code: string
  fields: Record<string, string>

  constructor(
    status: number,
    code: string,
    message: string,
    fields: Record<string, string> = {},
  ) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export function mapAuthErrorMessage(err: unknown): string {
  const rawMessage =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message: unknown }).message)
      : String(err ?? '')
  const rawCode =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code ?? '').toLowerCase()
      : ''
  const lower = rawMessage.toLowerCase()

  if (lower.includes('database error saving new user')) {
    if (import.meta.dev) {
      console.warn('[auth] Sign-up DB trigger error:', rawMessage)
    }
    return 'That username is already in use.'
  }
  if (lower.includes('invalid login credentials') || lower.includes('invalid_credentials')) {
    return 'Invalid email or password.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address before logging in.'
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Please log in instead.'
  }
  if (
    rawCode === 'over_email_send_rate_limit' ||
    lower.includes('email rate limit exceeded')
  ) {
    if (import.meta.dev) {
      console.warn('[auth] Supabase email rate limit hit:', rawCode, rawMessage)
    }
    return 'Email sending limit reached for this hour. Please wait and try again, or configure Custom SMTP in your Supabase project.'
  }
  if (
    lower.includes('error sending confirmation email') ||
    lower.includes('error sending recovery email') ||
    lower.includes('smtp')
  ) {
    if (import.meta.dev) {
      console.warn('[auth] Supabase SMTP/email delivery error:', rawCode, rawMessage)
    }
    return 'Unable to send email right now. Check your Supabase Authentication SMTP settings and try again.'
  }
  if (lower.includes('password') && (lower.includes('weak') || lower.includes('least'))) {
    return 'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
  }
  if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('429')) {
    return 'Too many attempts, please wait a moment and try again.'
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'You appear to be offline. Please check your internet connection and try again.'
  }
  return 'Something went wrong. Please try again.'
}

export function parseApiError(err: unknown): ApiClientError {
  if (err instanceof ApiClientError) return err

  const fetchErr = err as {
    statusCode?: number
    status?: number
    data?: Partial<ApiErrorBody>
    message?: string
  }
  const status = fetchErr?.statusCode ?? fetchErr?.status ?? 500
  const body = fetchErr?.data?.error
  if (body) {
    return new ApiClientError(
      status,
      body.code || 'server_error',
      body.message || 'Request failed',
      body.fields || {},
    )
  }
  if (status === 429) {
    return new ApiClientError(429, 'rate_limited', 'Too many attempts, please try again in a minute.')
  }
  return new ApiClientError(status, 'server_error', mapAuthErrorMessage(err))
}
