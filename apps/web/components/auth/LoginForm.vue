<script setup lang="ts">
import { Eye, EyeOff, Lock, Mail } from 'lucide-vue-next'
import { loginSchema } from '~/schemas/auth'
import { useProfileStore } from '~/stores/profile'

const { signIn } = useAuthActions()
const profileStore = useProfileStore()
const form = reactive({ email: '', password: '' })
const errors = reactive<Record<string, string>>({})
const formError = ref('')
const needsVerification = ref(false)
const submitting = ref(false)
const showPassword = ref(false)

function validateField(field: keyof typeof form) {
  const parsed = loginSchema.safeParse(form)
  if (parsed.success) {
    Reflect.deleteProperty(errors, field)
    return
  }
  const issue = parsed.error.issues.find((i) => i.path[0] === field)
  if (issue) errors[field] = issue.message
  else Reflect.deleteProperty(errors, field)
}

async function handleSubmit() {
  formError.value = ''
  needsVerification.value = false
  const parsed = loginSchema.safeParse(form)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? '')
      if (key) errors[key] = issue.message
    }
    return
  }
  submitting.value = true
  try {
    await signIn(parsed.data.email, parsed.data.password)
    const profile = await profileStore.fetchProfile(true)
    if (profile?.onboarding.status === 'completed') await navigateTo('/dashboard')
    else await navigateTo('/onboarding/profile')
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Invalid email or password.'
    formError.value = msg
    if (msg.toLowerCase().includes('verify your email')) {
      needsVerification.value = true
      sessionStorage.setItem('inkubify_pending_email', parsed.data.email)
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="w-full space-y-4" novalidate @submit.prevent="handleSubmit">
    <h1 class="text-center text-[28px] font-bold tracking-tight text-navy-900 sm:text-[32px]">
      Login
    </h1>

    <div
      v-if="formError"
      role="alert"
      aria-live="polite"
      class="space-y-1.5 rounded-input border border-red-500 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
    >
      <p>{{ formError }}</p>
      <NuxtLink
        v-if="needsVerification"
        to="/verify-email"
        class="inline-block font-semibold text-red-700 underline hover:text-red-800"
      >
        Verify your email →
      </NuxtLink>
    </div>

    <div class="space-y-1.5">
      <label for="login-email" class="block text-[13px] font-semibold text-navy-900">
        Email address
      </label>
      <div class="relative flex items-center">
        <input
          id="login-email"
          v-model="form.email"
          type="email"
          placeholder="you@example.com"
          autocomplete="email"
          required
          :aria-invalid="Boolean(errors.email) || undefined"
          class="w-full rounded-input border bg-navy-900/[0.04] py-2.5 pl-3.5 pr-10 text-[13px] text-navy-900 placeholder-navy-700/55 transition-colors focus:outline-none focus:ring-2 focus:ring-gold-500"
          :class="errors.email ? 'border-red-500' : 'border-gold-500 hover:border-gold-hover'"
          @blur="validateField('email')"
        >
        <Mail class="pointer-events-none absolute right-3.5 h-4 w-4 text-gold-500" aria-hidden="true" />
      </div>
      <p v-if="errors.email" role="alert" class="text-xs font-medium text-red-600">
        {{ errors.email }}
      </p>
    </div>

    <div class="space-y-1.5">
      <label for="login-password" class="block text-[13px] font-semibold text-navy-900">
        Password
      </label>
      <div class="relative flex items-center">
        <input
          id="login-password"
          v-model="form.password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="Enter your password"
          autocomplete="current-password"
          required
          :aria-invalid="Boolean(errors.password) || undefined"
          class="w-full rounded-input border bg-navy-900/[0.04] py-2.5 pl-3.5 pr-16 text-[13px] text-navy-900 placeholder-navy-700/55 transition-colors focus:outline-none focus:ring-2 focus:ring-gold-500"
          :class="errors.password ? 'border-red-500' : 'border-gold-500 hover:border-gold-hover'"
          @blur="validateField('password')"
        >
        <div class="absolute right-3 flex items-center gap-1.5">
          <button
            type="button"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            class="rounded p-1 text-gold-500 hover:opacity-80"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" class="h-4 w-4" aria-hidden="true" />
            <Eye v-else class="h-4 w-4" aria-hidden="true" />
          </button>
          <Lock class="pointer-events-none h-4 w-4 text-gold-500" aria-hidden="true" />
        </div>
      </div>
      <p v-if="errors.password" role="alert" class="text-xs font-medium text-red-600">
        {{ errors.password }}
      </p>
      <div class="flex justify-end pt-0.5">
        <NuxtLink to="/forgot-password" class="text-xs font-semibold text-navy-900 hover:text-gold-500 hover:underline">
          Forgot Password?
        </NuxtLink>
      </div>
    </div>

    <button
      type="submit"
      :disabled="submitting"
      :aria-busy="submitting"
      class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-btn border-2 border-gold-500 bg-navy-900 px-6 text-sm font-semibold text-snow-100 transition-colors hover:bg-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span v-if="submitting">Logging in...</span>
      <span v-else>Login</span>
    </button>
  </form>
</template>
