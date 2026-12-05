<template>
  <v-container max-width="1400">
    <div class="d-flex align-center justify-space-between flex-wrap ga-4 mb-6">
      <div>
        <p class="text-h4">Armas</p>
        <p class="text-body-2 text-medium-emphasis">Consulte e adicione armas e suas famílias de materiais.</p>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" @click="openAddDialog">
        Adicionar arma
      </v-btn>
    </div>

    <v-alert v-if="pageError" type="error" variant="tonal" class="mb-4">
      {{ pageError }}
    </v-alert>

    <v-card>
      <v-card-text class="d-flex align-center ga-4">
        <v-text-field
          v-model="search"
          label="Buscar arma ou família"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          class="search-field"
        />
        <span class="text-body-2 text-medium-emphasis text-no-wrap">{{ filteredWeapons.length }} armas</span>
      </v-card-text>

      <v-progress-linear v-if="loading" indeterminate color="primary" />

      <v-table v-else>
        <thead>
          <tr>
            <th>Arma</th>
            <th>Tipo</th>
            <th>Raridade</th>
            <th>Família de ascensão</th>
            <th>Segunda família de ascensão</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="weapon in paginatedWeapons" :key="weapon.id">
            <td class="d-flex align-center ga-3 py-2">
              <v-img
                :src="getWeaponIconUrl(weapon.name)"
                :alt="weapon.name"
                width="44"
                height="44"
                class="flex-grow-0"
                cover
              />
              <span>{{ weapon.name }}</span>
            </td>
            <td>{{ weapon.type }}</td>
            <td>
              <v-chip size="small" :class="getRarityClass(weapon.rarity)">
                {{ weapon.rarity }} estrelas
              </v-chip>
            </td>
            <td>
              <div v-if="weapon.ascention_family_forgery_material?.five_stars" class="d-flex align-center ga-2 text-no-wrap">
                <v-img
                  :src="getMaterialIconUrl(weapon.ascention_family_forgery_material.five_stars.name)"
                  :alt="weapon.ascention_family_forgery_material.five_stars.name"
                  width="36"
                  height="36"
                  class="flex-grow-0"
                  cover
                />
                {{ weapon.ascention_family_forgery_material.name }}
              </div>
              <span v-else>-</span>
            </td>
            <td>
              <div v-if="weapon.ascention_family_forgery_material_2?.five_stars" class="d-flex align-center ga-2 text-no-wrap">
                <v-img
                  :src="getMaterialIconUrl(weapon.ascention_family_forgery_material_2.five_stars.name)"
                  :alt="weapon.ascention_family_forgery_material_2.five_stars.name"
                  width="36"
                  height="36"
                  class="flex-grow-0"
                  cover
                />
                {{ weapon.ascention_family_forgery_material_2.name }}
              </div>
              <span v-else>-</span>
            </td>
          </tr>
          <tr v-if="filteredWeapons.length === 0">
            <td colspan="5" class="text-center text-medium-emphasis py-8">
              {{ weaponStore.weapons.length === 0 ? 'Nenhuma arma cadastrada.' : 'Nenhuma arma encontrada.' }}
            </td>
          </tr>
        </tbody>
      </v-table>

      <v-card-actions v-if="filteredWeapons.length" class="flex-wrap ga-3 px-4">
        <span class="text-body-2 text-medium-emphasis">{{ rangeStart }}–{{ rangeEnd }} de {{ filteredWeapons.length }}</span>
        <v-spacer />
        <v-pagination v-if="pageCount > 1" v-model="page" :length="pageCount" :total-visible="5" density="compact" />
      </v-card-actions>
    </v-card>

    <v-dialog v-model="dialog" max-width="640">
      <v-card>
        <v-card-title class="text-h6 pa-4">Adicionar arma</v-card-title>
        <v-card-text>
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">
            {{ formError }}
          </v-alert>
          <v-form @submit.prevent="addWeapon">
            <v-text-field v-model="name" label="Nome" variant="outlined" :disabled="saving" required />
            <div class="form-grid">
              <v-select v-model="type" :items="weaponTypes" label="Tipo" variant="outlined" :disabled="saving" required />
              <v-select v-model="rarity" :items="[3, 4, 5]" label="Raridade" variant="outlined" :disabled="saving" required />
              <v-select
                v-model="firstFamilyId"
                :items="sortedFamilies"
                item-title="name"
                item-value="id"
                :item-props="familyOptionProps"
                label="Família de ascensão"
                variant="outlined"
                :disabled="saving"
                required
              />
              <v-select
                v-model="secondFamilyId"
                :items="sortedFamilies"
                item-title="name"
                item-value="id"
                :item-props="familyOptionProps"
                label="Segunda família de ascensão"
                variant="outlined"
                :disabled="saving"
                required
              />
            </div>
            <v-file-input
              :model-value="selectedImage"
              accept="image/*"
              label="Ícone da arma"
              prepend-icon="mdi-image"
              variant="outlined"
              :disabled="saving"
              show-size
              required
              @update:model-value="setImage"
            />
            <v-img v-if="imagePreview" :src="imagePreview" width="96" height="96" class="rounded mb-4" cover />
          </v-form>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" :disabled="saving" @click="closeDialog">Cancelar</v-btn>
          <v-btn color="primary" :loading="saving" :disabled="saving" @click="addWeapon">Salvar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { WeaponType } from '@/enums/WeaponType'
import type IFamilyForgeryMaterial from '@/interfaces/Materials/Forgery/IFamilyForgeryMaterial'
import { useFamilyMaterialStore } from '@/stores/family_material'
import { useWeaponStore } from '@/stores/weapon'
import getRarityClass from '@/utils/rarity_class'
import { convertImageToWebp } from '@/utils/image'
import { getMaterialIconUrl, getWeaponIconUrl } from '@/utils/supabase'

const weaponStore = useWeaponStore()
const familyStore = useFamilyMaterialStore()
const loading = ref(true)
const saving = ref(false)
const dialog = ref(false)
const search = ref('')
const page = ref(1)
const itemsPerPage = 10
const name = ref('')
const type = ref<WeaponType | null>(null)
const rarity = ref<number | null>(5)
const firstFamilyId = ref('')
const secondFamilyId = ref('')
const imageFile = ref<File | null>(null)
const imagePreview = ref('')
const formError = ref('')
const pageError = ref('')
const weaponTypes = Object.values(WeaponType)
const selectedImage = computed<File | File[] | null>(() => imageFile.value)
const sortedFamilies = computed(() => [...familyStore.families].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')))
const filteredWeapons = computed(() => {
  const term = (search.value ?? '').trim().toLocaleLowerCase()
  return weaponStore.weapons.filter(weapon => [
    weapon.name,
    weapon.type,
    weapon.ascention_family_forgery_material?.name,
    weapon.ascention_family_forgery_material_2?.name,
  ].join(' ').toLocaleLowerCase().includes(term))
})
const pageCount = computed(() => Math.max(1, Math.ceil(filteredWeapons.value.length / itemsPerPage)))
const paginatedWeapons = computed(() => filteredWeapons.value.slice((page.value - 1) * itemsPerPage, page.value * itemsPerPage))
const rangeStart = computed(() => filteredWeapons.value.length ? ((page.value - 1) * itemsPerPage) + 1 : 0)
const rangeEnd = computed(() => Math.min(page.value * itemsPerPage, filteredWeapons.value.length))
const canSubmit = computed(() => Boolean(
  name.value.trim() && type.value && rarity.value && firstFamilyId.value && secondFamilyId.value && imageFile.value
))

watch(search, () => { page.value = 1 })
watch(pageCount, count => { if (page.value > count) page.value = count })
watch(imageFile, file => {
  if (imagePreview.value) URL.revokeObjectURL(imagePreview.value)
  imagePreview.value = file ? URL.createObjectURL(file) : ''
})

onMounted(async () => {
  try {
    await Promise.all([weaponStore.fetchWeapons(), familyStore.fetchFamilies()])
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Não foi possível carregar as armas.'
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  if (imagePreview.value) URL.revokeObjectURL(imagePreview.value)
})

function familyOptionProps(family: IFamilyForgeryMaterial) {
  const imageName = family?.five_stars?.name
  return imageName ? { prependAvatar: getMaterialIconUrl(imageName) } : {}
}

function openAddDialog() {
  formError.value = ''
  dialog.value = true
}

function setImage(value: File | File[] | null) {
  imageFile.value = Array.isArray(value) ? value[0] ?? null : value
}

function resetForm() {
  name.value = ''
  type.value = null
  rarity.value = 5
  firstFamilyId.value = ''
  secondFamilyId.value = ''
  imageFile.value = null
}

function closeDialog() {
  dialog.value = false
  formError.value = ''
  resetForm()
}

async function addWeapon() {
  if (!canSubmit.value || !type.value || rarity.value === null || !imageFile.value) {
    formError.value = 'Preencha todos os campos e selecione a imagem da arma.'
    return
  }

  saving.value = true
  formError.value = ''
  try {
    const image = await convertImageToWebp(imageFile.value)
    await weaponStore.addWeapon({
      name: name.value.trim(),
      type: type.value,
      rarity: rarity.value,
      ascention_family_forgery_material_id: firstFamilyId.value,
      ascention_family_forgery_material_2_id: secondFamilyId.value,
    }, image)
    closeDialog()
  } catch (error) {
    const failure = error as { code?: string, message?: string }
    formError.value = failure.code === '42501' || failure.message?.includes('row-level security')
      ? 'O Supabase bloqueou o cadastro. Aplique a migration local de políticas das armas.'
      : failure.message ?? 'Não foi possível salvar a arma.'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.search-field {
  max-width: 420px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

@media (max-width: 600px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
