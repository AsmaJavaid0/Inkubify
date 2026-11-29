<script setup lang="ts">
import AppLogo from '~/components/brand/AppLogo.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const user = useSupabaseUser()
const { signOut } = useAuthActions()
const signingOut = ref(false)

async function handleSignOut() {
  signingOut.value = true
  try {
    await signOut()
  } finally {
    signingOut.value = false
  }
}
</script>

<template>
  <div class="bg-wave-backdrop flex h-screen supports-[height:100dvh]:h-[100dvh] flex-col overflow-hidden text-snow-100">
    <header class="shrink-0 w-full px-4 pt-4 pb-2 sm:px-8 sm:pt-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <NuxtLink to="/dashboard" aria-label="Inkubify home" class="inline-block">
          <AppLogo size="md" />
        </NuxtLink>

        <nav v-if="user" class="flex items-center gap-2 sm:gap-3">
          <NuxtLink
            to="/dashboard"
            class="rounded-btn px-3 py-1.5 text-sm font-semibold text-navy-900 transition-colors hover:text-gold-500"
            active-class="!text-gold-500 underline decoration-2 underline-offset-4"
          >
            Dashboard
          </NuxtLink>
          <NuxtLink
            to="/profile"
            class="rounded-btn px-3 py-1.5 text-sm font-semibold text-navy-900 transition-colors hover:text-gold-500"
            active-class="!text-gold-500 underline decoration-2 underline-offset-4"
          >
            Profile
          </NuxtLink>
          <BaseButton
            variant="secondary"
            size="sm"
            class="!bg-navy-900 !text-snow-100 hover:!bg-navy-700"
            :loading="signingOut"
            @click="handleSignOut"
          >
            Log out
          </BaseButton>
        </nav>
      </div>
    </header>

    <main class="w-full flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
      <slot />
    </main>
  </div>
</template>
