<script setup lang="ts">
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-vue-next'
import PasswordStrength from '~/components/auth/PasswordStrength.vue'
import BaseCheckbox from '~/components/ui/BaseCheckbox.vue'
import { signUpSchema } from '~/schemas/auth'

const { signUp } = useAuthActions()

const form = reactive({
  full_name: '',
  email: '',
  password: '',
  confirm_password: '',
  accept_terms: false,
})

const errors = reactive<Record<string, string>>({})
const formError = ref('')
const submitting = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const fullNameRef = ref<HTMLInputElement | null>(null)
const emailRef = ref<HTMLInputElement | null>(null)
const passwordRef = ref<HTMLInputElement | null>(null)
const confirmPasswordRef = ref<HTMLInputElement | null>(null)

function validateField(field: keyof typeof form) {
  const parsed = signUpSchema.safeParse(form)
  if (parsed.success) {
    Reflect.deleteProperty(errors, field)
    return
  }
  const issue = parsed.error.issues.find((i) => i.path[0] === field)
  if (issue) {
    errors[field] = issue.message
  } else {
    Reflect.deleteProperty(errors, field)
  }
}

const isFormValid = computed(() => signUpSchema.safeParse(form).success)

function focusFirstInvalid() {
  const order: Array<[string, HTMLInputElement | null]> = [
    ['full_name', fullNameRef.value],
    ['email', emailRef.value],
    ['password', passwordRef.value],
    ['confirm_password', confirmPasswordRef.value],
  ]
  for (const [key, el] of order) {
    if (errors[key]) {
      el?.focus()
      break
    }
  }
}

async function handleSubmit() {
  formError.value = ''
  const parsed = signUpSchema.safeParse(form)

  if (!parsed.success) {
    for (const key of Object.keys(form)) {
      Reflect.deleteProperty(errors, key)
    }
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? '')
      if (k && !errors[k]) errors[k] = issue.message
    }
    focusFirstInvalid()
    return
  }

  submitting.value = true
  try {
    await signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      full_name: parsed.data.full_name,
    })
    sessionStorage.setItem('inkubify_pending_email', parsed.data.email)
    await navigateTo('/verify-email')
  } catch (err: unknown) {
    formError.value = err instanceof Error ? err.message : 'Unable to create account'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="w-full space-y-2.5" novalidate @submit.prevent="handleSubmit">
    <h1 class="text-center text-[28px] font-bold tracking-tight text-navy-900 sm:text-[32px]">
      Registration
    </h1>

    <div
      v-if="formError"
      role="alert"
      aria-live="polite"
      class="rounded-input border border-red-500 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
    >
      {{ formError }}
    </div>

    <div class="space-y-1">
      <label for="signup-full-name" class="block text-[13px] font-semibold text-navy-900">
        Full name
      </label>
      <div class="relative flex items-center">
        <input
          id="signup-full-name"
          ref="fullNameRef"
          v-model="form.full_name"
          type="text"
          placeholder="e.g. Ayesha Siddiqui"
          autocomplete="name"
          required
          :aria-invalid="Boolean(errors.full_name) || undefined"
          class="w-full rounded-input border bg-navy-900/[0.04] py-2 pl-3.5 pr-10 text-[13px] text-navy-900 placeholder-navy-700/55 transition-colors focus:outline-none focus:ring-2 focus:ring-gold-500"
          :class="errors.full_name ? 'border-red-500' : 'border-gold-500 hover:border-gold-hover'"
          @blur="validateField('full_name')"
        >
        <User class="pointer-events-none absolute right-3.5 h-4 w-4 text-gold-500" aria-hidden="true" />
      </div>
      <p v-if="errors.full_name" role="alert" class="text-xs font-medium text-red-600">
        {{ errors.full_name }}
      </p>
    </div>

    <div class="space-y-1">
      <label for="signup-email" class="block text-[13px] font-semibold text-navy-900">
        Email address
      </label>
      <div class="relative flex items-center">
        <input
          id="signup-email"
          ref="emailRef"
          v-model="form.email"
          type="email"
          placeholder="you@example.com"
          autocomplete="email"
          required
          :aria-invalid="Boolean(errors.email) || undefined"
          class="w-full rounded-input border bg-navy-900/[0.04] py-2 pl-3.5 pr-10 text-[13px] text-navy-900 placeholder-navy-700/55 transition-colors focus:outline-none focus:ring-2 focus:ring-gold-500"
          :class="errors.email ? 'border-red-500' : 'border-gold-500 hover:border-gold-hover'"
          @blur="validateField('email')"
        >
        <Mail class="pointer-events-none absolute right-3.5 h-4 w-4 text-gold-500" aria-hidden="true" />
      </div>
      <p v-if="errors.email" role="alert" class="text-xs font-medium text-red-600">
        {{ errors.email }}
      </p>
    </div>

    <div class="space-y-1">
      <label for="signup-password" class="block text-[13px] font-semibold text-navy-900">
        Password
      </label>
      <div class="relative flex items-center">
        <input
          id="signup-password"
          ref="passwordRef"
          v-model="form.password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="Create a strong password"
          autocomplete="new-password"
          required
          :aria-invalid="Boolean(errors.password) || undefined"
          class="w-full rounded-input border bg-navy-900/[0.04] py-2 pl-3.5 pr-16 text-[13px] text-navy-900 placeholder-navy-700/55 transition-colors focus:outline-none focus:ring-2 focus:ring-gold-500"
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
      <PasswordStrength :password="form.password" tone="light" />
    </div>

    <div class="space-y-1">
      <label for="signup-confirm-password" class="block text-[13px] font-semibold text-navy-900">
        Confirm password
      </label>
      <div class="relative flex items-center">
        <input
          id="signup-confirm-password"
          ref="confirmPasswordRef"
          v-model="form.confirm_password"
          :type="showConfirmPassword ? 'text' : 'password'"
          placeholder="Re-enter your password"
          autocomplete="new-password"
          required
          :aria-invalid="Boolean(errors.confirm_password) || undefined"
          class="w-full rounded-input border bg-navy-900/[0.04] py-2 pl-3.5 pr-16 text-[13px] text-navy-900 placeholder-navy-700/55 transition-colors focus:outline-none focus:ring-2 focus:ring-gold-500"
          :class="errors.confirm_password ? 'border-red-500' : 'border-gold-500 hover:border-gold-hover'"
          @blur="validateField('confirm_password')"
        >
        <div class="absolute right-3 flex items-center gap-1.5">
          <button
            type="button"
            :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'"
            class="rounded p-1 text-gold-500 hover:opacity-80"
            @click="showConfirmPassword = !showConfirmPassword"
          >
            <EyeOff v-if="showConfirmPassword" class="h-4 w-4" aria-hidden="true" />
            <Eye v-else class="h-4 w-4" aria-hidden="true" />
          </button>
          <Lock class="pointer-events-none h-4 w-4 text-gold-500" aria-hidden="true" />
        </div>
      </div>
      <p v-if="errors.confirm_password" role="alert" class="text-xs font-medium text-red-600">
        {{ errors.confirm_password }}
      </p>
    </div>

    <BaseCheckbox
      id="signup-terms"
      v-model="form.accept_terms"
      tone="light"
      :error="errors.accept_terms"
    >
      I agree to Inkubify's
      <NuxtLink to="/terms" class="font-semibold text-navy-900 underline decoration-gold-500 underline-offset-2 hover:text-gold-500">
        Terms of Service
      </NuxtLink>
      and
      <NuxtLink to="/privacy" class="font-semibold text-navy-900 underline decoration-gold-500 underline-offset-2 hover:text-gold-500">
        Privacy Policy
      </NuxtLink>.
    </BaseCheckbox>

    <button
      type="submit"
      :disabled="!isFormValid || submitting"
      :aria-busy="submitting"
      class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-btn border-2 border-gold-500 bg-navy-900 px-6 text-sm font-semibold text-snow-100 transition-colors hover:bg-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span v-if="submitting">Creating account...</span>
      <span v-else>Register</span>
    </button>
  </form>
</template>
