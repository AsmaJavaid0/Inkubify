import { describe, expect, it } from 'vitest'
import { mapAuthErrorMessage } from '~/utils/errors'

describe('mapAuthErrorMessage', () => {
  it('surfaces Supabase hourly email rate limits clearly', () => {
    expect(
      mapAuthErrorMessage({ code: 'over_email_send_rate_limit', message: 'Email rate limit exceeded' }),
    ).toContain('Email sending limit reached')
  })

  it('surfaces SMTP delivery failures clearly', () => {
    expect(
      mapAuthErrorMessage({ message: 'Error sending confirmation email' }),
    ).toContain('Supabase Authentication SMTP settings')
  })

  it('keeps standard credential errors user-friendly', () => {
    expect(mapAuthErrorMessage({ message: 'Invalid login credentials' })).toBe(
      'Invalid email or password.',
    )
  })
})
