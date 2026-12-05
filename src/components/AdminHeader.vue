<template>
  <v-app-bar v-if="visible" color="surface" elevation="1">
    <v-app-bar-title class="flex-grow-0 mr-6">Admin</v-app-bar-title>
    <v-btn to="/planner" prepend-icon="mdi-calendar-check">
      Planner
    </v-btn>
    <v-btn to="/admin" exact prepend-icon="mdi-view-dashboard">
      Painel
    </v-btn>
    <v-btn to="/admin/materials" prepend-icon="mdi-package-variant-closed">
      Materiais
    </v-btn>
    <v-btn to="/admin/families" prepend-icon="mdi-family-tree">
      Famílias
    </v-btn>
    <v-btn to="/admin/ascention-materials" prepend-icon="mdi-crystal-ball">
      Ascensão
    </v-btn>
    <v-btn to="/admin/resonators" prepend-icon="mdi-account-group">
      Resonators
    </v-btn>
    <v-btn to="/admin/weapons" prepend-icon="mdi-sword">
      Armas
    </v-btn>
    <v-spacer />
    <span class="text-body-2 text-medium-emphasis mr-3 d-none d-sm-block">
      {{ authStore.session?.user.email }}
    </span>
    <v-btn
      icon="mdi-logout"
      aria-label="Sair"
      :loading="signingOut"
      @click="signOut"
    />
  </v-app-bar>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const signingOut = ref(false)
const visible = computed(() => (route.path === '/admin' || route.path.startsWith('/admin/')) && authStore.isAdmin)

async function signOut() {
  signingOut.value = true
  try {
    await authStore.signOut()
    await router.replace('/admin/login')
  } finally {
    signingOut.value = false
  }
}
</script>
