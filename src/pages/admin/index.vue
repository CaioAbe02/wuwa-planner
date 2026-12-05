<template>
  <v-container max-width="1100">
    <div class="mb-6">
      <p class="text-h4">Painel administrativo</p>
      <p class="text-body-2 text-medium-emphasis">Gerencie os dados usados pelo planner.</p>
    </div>

    <v-row>
      <v-col cols="12" sm="6" md="4">
        <v-card class="admin-route-card h-100" to="/admin/materials" hover>
          <v-card-item>
            <template #prepend>
              <v-avatar color="primary" variant="tonal">
                <v-icon icon="mdi-package-variant-closed" />
              </v-avatar>
            </template>
            <v-card-title>Materiais</v-card-title>
            <v-card-subtitle>Consultar e adicionar materiais e imagens.</v-card-subtitle>
          </v-card-item>
          <v-card-actions>
            <v-spacer />
            <v-icon icon="mdi-arrow-right" />
          </v-card-actions>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="4">
        <v-card class="admin-route-card h-100" to="/admin/families" hover>
          <v-card-item>
            <template #prepend>
              <v-avatar color="primary" variant="tonal">
                <v-icon icon="mdi-family-tree" />
              </v-avatar>
            </template>
            <v-card-title>Famílias</v-card-title>
            <v-card-subtitle>Organizar materiais em famílias de raridade.</v-card-subtitle>
          </v-card-item>
          <v-card-actions>
            <v-spacer />
            <v-icon icon="mdi-arrow-right" />
          </v-card-actions>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="4">
        <v-card class="admin-route-card h-100" to="/admin/ascention-materials" hover>
          <v-card-item>
            <template #prepend>
              <v-avatar color="primary" variant="tonal">
                <v-icon icon="mdi-crystal-ball" />
              </v-avatar>
            </template>
            <v-card-title>Materiais de ascensão</v-card-title>
            <v-card-subtitle>Gerenciar os materiais usados nas ascensões.</v-card-subtitle>
          </v-card-item>
          <v-card-actions>
            <v-spacer />
            <v-icon icon="mdi-arrow-right" />
          </v-card-actions>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="4">
        <v-card class="admin-route-card h-100" to="/admin/resonators" hover>
          <v-card-item>
            <template #prepend>
              <v-avatar color="primary" variant="tonal">
                <v-icon icon="mdi-account-group" />
              </v-avatar>
            </template>
            <v-card-title>Resonators</v-card-title>
            <v-card-subtitle>Consultar e adicionar personagens e seus materiais.</v-card-subtitle>
          </v-card-item>
          <v-card-actions>
            <v-spacer />
            <v-icon icon="mdi-arrow-right" />
          </v-card-actions>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="4">
        <v-card class="admin-route-card h-100" to="/admin/weapons" hover>
          <v-card-item>
            <template #prepend>
              <v-avatar color="primary" variant="tonal">
                <v-icon icon="mdi-sword" />
              </v-avatar>
            </template>
            <v-card-title>Armas</v-card-title>
            <v-card-subtitle>Consultar e adicionar armas e seus materiais.</v-card-subtitle>
          </v-card-item>
          <v-card-actions>
            <v-spacer />
            <v-icon icon="mdi-arrow-right" />
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.admin-route-card {
  cursor: pointer;
}
</style>
