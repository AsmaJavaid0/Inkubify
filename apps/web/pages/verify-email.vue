<script setup lang="ts">
import { CheckCircle2, Loader2, MailCheck } from 'lucide-vue-next'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import { useProfileStore } from '~/stores/profile'
import { resolvePostVerifyRoute, subscribeToVerifiedSignal } from '~/utils/authSync'
import { maskEmail } from '~/utils/phone'

definePageMeta({ layout: 'auth' })

const user = useSupabaseUser()
const supabaseSession = useSupabaseSession()
const supabase = useSupabaseClient()
const profileStore = useProfileStore()
const { resendVerification } = useAuthActions()
const toast = useToast()

const email = ref('')
const cooldown = ref(0)
const sending = ref(false)
const redirecting = ref(false)
const errorMsg = ref('')

let cooldownInterval: ReturnType<typeof setInterval> | null = null
let sessionCheckInterval: ReturnType<typeof setInterval> | null = null
let stopSyncListener: (() => void) | null = null
let authSubscription: { unsubscribe: () => void } | null = null
let isUnmounted = false

async function checkAndRedirect(preferredRoute?: string) {
  if (redirecting.value || isUnmounted) return

  const { data: sessionData } = await supabase.auth.getSession()
  let session = sessionData.session

  if (!session && preferredRoute) {
    // Allow cross-tab cookie state a brief moment to settle after confirmation
    await new Promise((resolve) => setTimeout(resolve, 150))
    const retry = await supabase.auth.getSession()
    session = retry.data.session
  }
  if (!session || isUnmounted) return

  let activeUser = session.user
  if (!activeUser?.email_confirmed_at && !activeUser?.confirmed_at) {
    const { data: freshUserData } = await supabase.auth.getUser()
    if (freshUserData.user) {
      activeUser = freshUserData.user
    }
  }

  const isConfirmed = Boolean(activeUser?.email_confirmed_at || activeUser?.confirmed_at)
  if (!isConfirmed || isUnmounted) return

  redirecting.value = true
  supabaseSession.value = session
  user.value = activeUser
  sessionStorage.removeItem('inkubify_pending_email')

  const destination =
    preferredRoute || (await resolvePostVerifyRoute(profileStore.fetchProfile))
  if (isUnmounted) return

  try {
    window.focus()
  } catch {
    // Ignore browser focus restrictions
  }
  await navigateTo(destination, { replace: true })
}

function handleVisibilityOrFocus() {
  if (typeof document === 'undefined' || document.visibilityState === 'visible') {
    void checkAndRedirect()
  }
}

onMounted(() => {
  const stored = sessionStorage.getItem('inkubify_pending_email') || user.value?.email || ''
  email.value = stored

  stopSyncListener = subscribeToVerifiedSignal((targetRoute) => {
    void checkAndRedirect(targetRoute)
  })

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user?.email_confirmed_at || session?.user?.confirmed_at) {
      void checkAndRedirect()
    }
  })
  authSubscription = data.subscription

  document.addEventListener('visibilitychange', handleVisibilityOrFocus)
  window.addEventListener('focus', handleVisibilityOrFocus)

  sessionCheckInterval = setInterval(() => {
    void checkAndRedirect()
  }, 2000)

  void checkAndRedirect()
})

onUnmounted(() => {
  isUnmounted = true
  if (cooldownInterval) clearInterval(cooldownInterval)
  if (sessionCheckInterval) clearInterval(sessionCheckInterval)
  stopSyncListener?.()
  authSubscription?.unsubscribe()
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityOrFocus)
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('focus', handleVisibilityOrFocus)
  }
})

const masked = computed(() => (email.value ? maskEmail(email.value) : ''))

function startCooldown() {
  cooldown.value = 60
  if (cooldownInterval) clearInterval(cooldownInterval)
  cooldownInterval = setInterval(() => {
    cooldown.value -= 1
    if (cooldown.value <= 0 && cooldownInterval) {
      clearInterval(cooldownInterval)
      cooldownInterval = null
    }
  }, 1000)
}

async function handleResend() {
  errorMsg.value = ''
  if (!email.value.trim()) {
    errorMsg.value = 'Please enter your email address first.'
    return
  }
  sending.value = true
  try {
    await resendVerification(email.value)
    toast.success('Verification email sent. Please check your inbox.')
    startCooldown()
  } catch (err: unknown) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to resend verification email.'
  } finally {
    sending.value = false
  }
}

async function useDifferentEmail() {
  sessionStorage.removeItem('inkubify_pending_email')
  if (user.value) {
    await supabase.auth.signOut()
  }
  await navigateTo('/signup')
}
</script>

<template>
  <div v-if="redirecting" class="space-y-5 text-center" role="status" aria-live="polite">
    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-card border border-gold-500/40 bg-gold-500/15 text-gold-500">
      <CheckCircle2 class="h-7 w-7" aria-hidden="true" />
    </div>
    <div class="space-y-1.5">
      <h1 class="text-2xl font-bold tracking-tight text-snow-100">
        Email verified!
      </h1>
      <p class="text-sm text-snow-muted">
        Redirecting you to complete your founder profile...
      </p>
    </div>
    <Loader2 class="mx-auto h-6 w-6 animate-spin text-gold-500" aria-hidden="true" />
  </div>

  <div v-else class="space-y-6 text-center">
    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-card border border-gold-500/40 bg-gold-500/15 text-gold-500">
      <MailCheck class="h-7 w-7" aria-hidden="true" />
    </div>

    <div class="space-y-2">
      <h1 class="text-2xl font-bold tracking-tight text-snow-100">
        Check your email
      </h1>
      <p class="text-sm leading-relaxed text-snow-muted">
        <template v-if="masked">
          We sent a verification link to <strong class="text-snow-100">{{ masked }}</strong>.
          Open the link to verify your account — this page will continue automatically.
        </template>
        <template v-else>
          We sent a verification link to your email address. Open the link to verify your account
          — this page will continue automatically.
        </template>
      </p>
      <p class="text-xs text-snow-muted/85">
        Didn't see it? Check your Spam or Promotions folder before requesting a resend.
      </p>
    </div>

    <div v-if="!masked" class="text-left">
      <BaseInput
        id="verify-email-input"
        v-model="email"
        type="email"
        label="Email address"
        placeholder="you@example.com"
      />
    </div>

    <p v-if="errorMsg" role="alert" class="text-xs font-medium text-danger">
      {{ errorMsg }}
    </p>

    <div class="space-y-3">
      <BaseButton
        variant="primary"
        size="lg"
        block
        :loading="sending"
        :disabled="cooldown > 0"
        @click="handleResend"
      >
        {{ cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend verification email' }}
      </BaseButton>

      <BaseButton variant="secondary" size="md" block @click="useDifferentEmail">
        Use a different email
      </BaseButton>
    </div>

    <p class="text-xs text-snow-muted">
      Already confirmed?
      <NuxtLink to="/login" class="font-semibold text-gold-500 hover:underline">
        Log in
      </NuxtLink>
    </p>
  </div>
</template>
