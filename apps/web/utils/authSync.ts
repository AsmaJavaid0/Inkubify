import type { UserProfile } from '~/types/api'

export const AUTH_SYNC_CHANNEL = 'inkubify-auth-sync'
export const AUTH_VERIFIED_STORAGE_KEY = 'inkubify_auth_verified_signal'
export const AUTH_VERIFIED_ACK_KEY = 'inkubify_auth_verified_ack'

export type AuthSyncMessage =
  | {
      type: 'EMAIL_VERIFIED'
      redirectTo: string
      verifiedAt: number
    }
  | {
      type: 'EMAIL_VERIFIED_ACK'
    }

/**
 * Determine where an authenticated founder should land after email confirmation.
 */
export async function resolvePostVerifyRoute(
  fetchProfile: (force?: boolean) => Promise<UserProfile | null>,
): Promise<'/dashboard' | '/onboarding/profile'> {
  const profile = await fetchProfile(true)
  return profile?.onboarding.status === 'completed' ? '/dashboard' : '/onboarding/profile'
}

/**
 * Listen across tabs for email confirmation and acknowledge immediately so the
 * confirmation tab lets this original tab take over navigation.
 */
export function subscribeToVerifiedSignal(
  onVerified: (redirectTo: string) => void,
): () => void {
  if (typeof window === 'undefined') return () => {}

  let channel: BroadcastChannel | null = null

  const triggerWithTarget = (target: unknown) => {
    const redirectTo =
      typeof target === 'string' && target.startsWith('/') ? target : '/onboarding/profile'
    onVerified(redirectTo)
  }

  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(AUTH_SYNC_CHANNEL)
    channel.onmessage = (event: MessageEvent<unknown>) => {
      const msg = event.data as Partial<AuthSyncMessage> | null
      if (msg?.type === 'EMAIL_VERIFIED') {
        try {
          channel?.postMessage({ type: 'EMAIL_VERIFIED_ACK' } satisfies AuthSyncMessage)
        } catch {
          // Ignore closed-channel errors
        }
        triggerWithTarget(msg.redirectTo)
      }
    }
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== AUTH_VERIFIED_STORAGE_KEY || !event.newValue) return
    try {
      const parsed = JSON.parse(event.newValue) as { redirectTo?: unknown }
      try {
        localStorage.setItem(AUTH_VERIFIED_ACK_KEY, String(Date.now()))
      } catch {
        // Ignore storage quota or privacy-mode errors
      }
      triggerWithTarget(parsed.redirectTo)
    } catch {
      triggerWithTarget('/onboarding/profile')
    }
  }

  window.addEventListener('storage', handleStorage)

  return () => {
    window.removeEventListener('storage', handleStorage)
    channel?.close()
  }
}

/**
 * Notify any open `/verify-email` tab that verification succeeded and wait briefly
 * for an acknowledgement before deciding whether this tab needs to navigate.
 */
export function notifyVerifiedAndWaitForAck(
  redirectTo: string,
  timeoutMs = 600,
): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false)

  return new Promise((resolve) => {
    let settled = false
    let channel: BroadcastChannel | null = null
    let timer: ReturnType<typeof setTimeout> | null = null

    const cleanup = () => {
      if (timer) clearTimeout(timer)
      window.removeEventListener('storage', handleAckStorage)
      channel?.close()
      try {
        localStorage.removeItem(AUTH_VERIFIED_STORAGE_KEY)
        localStorage.removeItem(AUTH_VERIFIED_ACK_KEY)
      } catch {
        // Ignore storage cleanup errors
      }
    }

    const finish = (acknowledged: boolean) => {
      if (settled) return
      settled = true
      cleanup()
      resolve(acknowledged)
    }

    const handleAckStorage = (event: StorageEvent) => {
      if (event.key === AUTH_VERIFIED_ACK_KEY && event.newValue) {
        finish(true)
      }
    }

    window.addEventListener('storage', handleAckStorage)

    const payload: AuthSyncMessage = {
      type: 'EMAIL_VERIFIED',
      redirectTo,
      verifiedAt: Date.now(),
    }

    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(AUTH_SYNC_CHANNEL)
      channel.onmessage = (event: MessageEvent<unknown>) => {
        const msg = event.data as Partial<AuthSyncMessage> | null
        if (msg?.type === 'EMAIL_VERIFIED_ACK') {
          finish(true)
        }
      }
      try {
        channel.postMessage(payload)
      } catch {
        // Fall through to localStorage broadcast
      }
    }

    try {
      localStorage.setItem(AUTH_VERIFIED_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage errors
    }

    timer = setTimeout(() => finish(false), timeoutMs)
  })
}
