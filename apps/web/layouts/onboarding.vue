<script setup lang="ts">
import AppLogo from '~/components/brand/AppLogo.vue'
</script>

<template>
  <div class="bg-wave-backdrop flex h-screen supports-[height:100dvh]:h-[100dvh] flex-col overflow-hidden text-snow-100">
    <header class="shrink-0 w-full px-4 pt-4 pb-2 sm:px-8 sm:pt-6">
      <AppLogo size="md" />
    </header>

    <main class="w-full flex-1 overflow-y-auto px-4 pb-10 pt-2 sm:px-6 lg:px-8">
      <div class="grid w-full grid-cols-12">
        <div class="col-span-12 md:col-span-6 md:col-start-4">
          <slot />
        </div>
      </div>
    </main>
  </div>
</template>
