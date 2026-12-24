<script setup lang="ts">
import AppLogo from '~/components/brand/AppLogo.vue'
</script>

<template>
  <div class="bg-wave-backdrop flex min-h-screen flex-col text-snow-100">
    <header class="w-full px-4 pt-4 sm:px-8 sm:pt-6">
      <AppLogo size="md" />
    </header>

    <main class="flex flex-1 items-center justify-center px-4 pb-10 pt-4 sm:px-6">
      <div class="w-full max-w-[480px] rounded-[28px] border-2 border-gold-500 bg-navy-900 p-7 text-snow-100 shadow-[0_24px_60px_-15px_rgba(20,37,53,0.22)] sm:p-9">
        <slot />
      </div>
    </main>
  </div>
</template>
