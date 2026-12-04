<template>
  <v-app>
    <AdminHeader />
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
import AdminHeader from '@/components/AdminHeader.vue'
</script>
