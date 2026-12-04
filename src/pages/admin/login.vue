<template>
  <v-container class="login-container d-flex align-center justify-center">
    <v-card class="login-card pa-2" max-width="460" width="100%">
      <v-card-title class="text-h5 pt-4">Acesso administrativo</v-card-title>
      <v-card-text>
        <p class="text-body-2 text-medium-emphasis mb-5">
          Entre com uma conta de administrador existente.
        </p>
        <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
          {{ errorMessage }}
        </v-alert>
        <v-form @submit.prevent="submit">
          <v-text-field
            v-model="email"
            label="E-mail"
            type="email"
            autocomplete="username"
            variant="outlined"
            :disabled="loading"
            required
          />
          <v-text-field
            v-model="password"
            label="Senha"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            autocomplete="current-password"
            variant="outlined"
            :disabled="loading"
            @click:append-inner="showPassword = !showPassword"
            required
          />
          <v-btn
            type="submit"
            color="primary"
            block
            :loading="loading"
            :disabled="!email.trim() || !password"
          >
            Entrar
          </v-btn>
        </v-form>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

onMounted(async () => {
  try {
    await authStore.initialize()
    if (authStore.isAdmin) await goToAdminPage()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Não foi possível validar a sessão.'
  }
})

async function submit() {
  if (!email.value.trim() || !password.value) return

  loading.value = true
  errorMessage.value = ''
  try {
    await authStore.signIn(email.value.trim(), password.value)
    await goToAdminPage()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Não foi possível entrar.'
  } finally {
    loading.value = false
  }
}

async function goToAdminPage() {
  const requestedPath = route.query.redirect
  const redirect = typeof requestedPath === 'string' && requestedPath.startsWith('/admin/') && requestedPath !== '/admin/login'
    ? requestedPath
    : '/admin'

  await router.replace(redirect)
}
</script>

<style scoped>
.login-container {
  min-height: 100%;
}

.login-card {
  margin-top: 8vh;
}
</style>
