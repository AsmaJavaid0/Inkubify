<script setup lang="ts">
export interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'splash'
}

const props = withDefaults(defineProps<AppLogoProps>(), {
  size: 'md',
})

const imageFailed = ref(false)
const logoSrc = '/brand/Inkubify.png'

const sizeClasses: Record<NonNullable<AppLogoProps['size']>, string> = {
  sm: 'h-14',
  md: 'h-24',
  lg: 'h-32',
  splash: 'h-48',
}

const markSizeClasses: Record<NonNullable<AppLogoProps['size']>, string> = {
  sm: 'h-12 w-12',
  md: 'h-20 w-20',
  lg: 'h-28 w-28',
  splash: 'h-40 w-40',
}
</script>

<template>
  <!-- Logo rendered alone without background, border, text beside it, or circle -->
  <div
    class="inline-flex items-center justify-center select-none"
    :class="sizeClasses[props.size]"
  >
    <img
      v-if="!imageFailed"
      :src="logoSrc"
      alt="Inkubify"
      class="h-full w-auto object-contain"
      @error="imageFailed = true"
    >
    <!-- Clean vector fallback when /brand/Inkubify.png fails to load -->
    <svg
      v-else
      :class="markSizeClasses[props.size]"
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Inkubify"
    >
      <path
        d="M14 38L32 48L50 38V52L32 61L14 52V38Z"
        fill="#142535"
      />
      <path
        d="M32 48V61M14 38L32 28L50 38"
        stroke="#23384B"
        stroke-width="2"
        stroke-linejoin="round"
      />
      <path
        d="M32 7C24.8 7 19 12.8 19 20C19 24.9 21.7 29.1 25.8 31.3L26.5 35.5H37.5L38.2 31.3C42.3 29.1 45 24.9 45 20C45 12.8 39.2 7 32 7Z"
        fill="#23384B"
      />
      <path
        d="M32 27V14M32 14L27.5 18.5M32 14L36.5 18.5"
        stroke="#C19829"
        stroke-width="3.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </div>
</template>
