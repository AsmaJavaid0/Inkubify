import { useProfileStore } from '~/stores/profile'
import { useOnboardingStore } from '~/stores/onboarding'
import { mapAuthErrorMessage } from '~/utils/errors'

export function useAuthActions() {
  const supabase = useSupabaseClient()
  const config = useRuntimeConfig()
  const profileStore = useProfileStore()
  const onboardingStore = useOnboardingStore()

  function getSiteOrigin() {
    if (import.meta.client && typeof window !== 'undefined' && window.location?.origin) {
      return window.location.origin.replace(/\/$/, '')
    }
    return (config.public.siteUrl as string).replace(/\/$/, '')
  }

  async function signUp(input: {
    email: string
    password: string
    full_name: string
  }) {
    const siteUrl = getSiteOrigin()
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        emailRedirectTo: `${siteUrl}/auth/confirm`,
        data: {
          full_name: input.full_name.trim().replace(/\s+/g, ' '),
          country_code: 'PK',
        },
      },
    })
    if (error) {
      throw new Error(mapAuthErrorMessage(error))
    }
    // Supabase returns an empty identities array without throwing when the email is already confirmed
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email already exists. Please log in instead.')
    }
    return data
  }

  async function resendVerification(email: string) {
    const siteUrl = getSiteOrigin()
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${siteUrl}/auth/confirm`,
      },
    })
    if (error) {
      throw new Error(mapAuthErrorMessage(error))
    }
  }

  async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    if (error) {
      throw new Error(mapAuthErrorMessage(error))
    }
    return data
  }

  async function requestPasswordReset(email: string) {
    const siteUrl = getSiteOrigin()
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: `${siteUrl}/reset-password`,
      },
    )
    if (error) {
      throw new Error(mapAuthErrorMessage(error))
    }
  }

  async function updatePassword(newPassword: string) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })
    if (error) {
      throw new Error(mapAuthErrorMessage(error))
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
    profileStore.reset()
    onboardingStore.reset()
    await navigateTo('/login')
  }

  return {
    signUp,
    resendVerification,
    signIn,
    requestPasswordReset,
    updatePassword,
    signOut,
  }
}
