<script setup lang="ts">
import AppLogo from '~/components/brand/AppLogo.vue'
import LoginForm from '~/components/auth/LoginForm.vue'
import SignUpForm from '~/components/auth/SignUpForm.vue'

interface Props {
  initialMode?: 'login' | 'register'
}

const props = withDefaults(defineProps<Props>(), {
  initialMode: 'login',
})

const isRegister = ref(props.initialMode === 'register')

const toggleAuth = () => {
  isRegister.value = !isRegister.value
}
</script>

<template>
  <main class="auth-backdrop flex min-h-screen flex-col items-center justify-center px-4 py-4 sm:px-6">
    <div class="mb-3">
      <AppLogo size="md" />
    </div>

    <div class="container shadow-[0_24px_60px_-15px_rgba(20,37,53,0.18)]" :class="{ active: isRegister }">
      <!-- Mobile toggle banner (< md) -->
      <div class="flex flex-col items-center justify-center gap-2 rounded-b-[40px] border-b-2 border-gold-500 bg-navy-900 px-6 py-7 text-center text-snow-100 md:hidden">
        <template v-if="!isRegister">
          <h2 class="text-[26px] font-bold tracking-tight text-snow-100">
            Hello, <span class="text-gold-500">Welcome!</span>
          </h2>
          <p class="max-w-[270px] text-[13px] leading-relaxed text-snow-100/80">
            Don't have an account? Start your journey and turn your ideas into business.
          </p>
          <button
            type="button"
            class="mt-1 rounded-btn border-2 border-gold-500 px-7 py-2 text-[13px] font-semibold text-snow-100 transition-colors hover:bg-gold-500 hover:text-navy-900"
            @click="toggleAuth"
          >
            Register
          </button>
        </template>
        <template v-else>
          <h2 class="text-[26px] font-bold tracking-tight text-snow-100">
            Welcome <span class="text-gold-500">Back!</span>
          </h2>
          <p class="max-w-[270px] text-[13px] leading-relaxed text-snow-100/80">
            Already have an account? Sign in to continue building.
          </p>
          <button
            type="button"
            class="mt-1 rounded-btn border-2 border-gold-500 px-7 py-2 text-[13px] font-semibold text-snow-100 transition-colors hover:bg-gold-500 hover:text-navy-900"
            @click="toggleAuth"
          >
            Login
          </button>
        </template>
      </div>

      <!-- Desktop + mobile Login panel -->
      <section
        class="login-form flex flex-col px-6 py-7 sm:px-10 md:py-8"
        :class="{ 'hidden md:flex': isRegister }"
        :inert="isRegister"
        :aria-hidden="isRegister"
      >
        <LoginForm class="my-auto" />
      </section>

      <!-- Desktop + mobile Registration panel -->
      <section
        class="register-form flex flex-col px-6 py-7 sm:px-10 md:py-6"
        :class="{ 'hidden md:flex': !isRegister }"
        :inert="!isRegister"
        :aria-hidden="!isRegister"
      >
        <SignUpForm class="my-auto" />
      </section>

      <!-- Desktop sliding deep-navy curved overlay panel -->
      <aside class="overlay hidden md:flex" aria-label="Authentication mode switcher">
        <div class="overlay-content overlay-right" :inert="isRegister" :aria-hidden="isRegister">
          <h2 class="text-[30px] font-bold tracking-tight text-snow-100">
            Hello, <span class="text-gold-500">Welcome!</span>
          </h2>
          <p class="mt-2.5 max-w-[270px] text-[13px] leading-relaxed text-snow-100/80">
            Don't have an account? Start your journey and turn your ideas into business.
          </p>
          <button
            type="button"
            class="mt-6 rounded-btn border-2 border-gold-500 px-9 py-2 text-[13px] font-semibold text-snow-100 transition-colors hover:bg-gold-500 hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            @click="toggleAuth"
          >
            Register
          </button>
        </div>

        <div class="overlay-content overlay-left" :inert="!isRegister" :aria-hidden="!isRegister">
          <h2 class="text-[30px] font-bold tracking-tight text-snow-100">
            Welcome <span class="text-gold-500">Back!</span>
          </h2>
          <p class="mt-2.5 max-w-[270px] text-[13px] leading-relaxed text-snow-100/80">
            Already have an account? Sign in to continue building.
          </p>
          <button
            type="button"
            class="mt-6 rounded-btn border-2 border-gold-500 px-9 py-2 text-[13px] font-semibold text-snow-100 transition-colors hover:bg-gold-500 hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            @click="toggleAuth"
          >
            Login
          </button>
        </div>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.auth-backdrop {
  background-color: var(--color-snow-100);
  background-image: url('/brand/Background.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.container {
  position: relative;
  width: 100%;
  max-width: 940px;
  border-radius: 28px;
  background-color: var(--color-snow-100);
  border: 2px solid var(--color-gold-500);
  overflow: hidden;
}

@media (min-width: 768px) {
  .container {
    min-height: 700px;
  }

  .login-form,
  .register-form {
    position: absolute;
    top: 0;
    width: 50%;
    height: 100%;
    overflow-y: auto;
    transition: transform 0.7s ease-in-out, opacity 0.5s ease-in-out;
  }

  .login-form {
    left: 0;
    opacity: 1;
    transform: translateX(0);
    z-index: 2;
  }

  .register-form {
    right: 0;
    opacity: 0;
    transform: translateX(-28px);
    pointer-events: none;
    z-index: 1;
  }

  .container.active .login-form {
    opacity: 0;
    transform: translateX(28px);
    pointer-events: none;
    z-index: 1;
  }

  .container.active .register-form {
    opacity: 1;
    transform: translateX(0);
    pointer-events: auto;
    z-index: 2;
  }

  .overlay {
    position: absolute;
    top: 0;
    right: 0;
    width: 50%;
    height: 100%;
    z-index: 10;
    background-color: var(--color-navy-900);
    color: var(--color-snow-100);
    border-radius: 120px 0 0 120px;
    border-left: 2px solid var(--color-gold-500);
    border-right: 0 solid var(--color-gold-500);
    align-items: center;
    justify-content: center;
    overflow: hidden;
    transition: transform 0.7s ease-in-out, border-radius 0.7s ease-in-out, border-width 0.7s ease-in-out;
  }

  .container.active .overlay {
    transform: translateX(-100%);
    border-radius: 0 120px 120px 0;
    border-left-width: 0;
    border-right-width: 2px;
  }

  .overlay-content {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2.5rem;
    text-align: center;
    transition: transform 0.7s ease-in-out, opacity 0.5s ease-in-out;
  }

  .overlay-right {
    opacity: 1;
    transform: translateX(0);
    pointer-events: auto;
  }

  .overlay-left {
    opacity: 0;
    transform: translateX(-24px);
    pointer-events: none;
  }

  .container.active .overlay-right {
    opacity: 0;
    transform: translateX(24px);
    pointer-events: none;
  }

  .container.active .overlay-left {
    opacity: 1;
    transform: translateX(0);
    pointer-events: auto;
  }
}
</style>
