<template>
  <v-container max-width="1100">
    <div class="d-flex align-center justify-space-between flex-wrap ga-4 mb-6">
      <div>
        <p class="text-h4">Administração de materiais</p>
        <p class="text-body-2 text-medium-emphasis">Consulte e adicione materiais de forja.</p>
      </div>
      <div class="d-flex ga-2">
        <v-btn color="primary" prepend-icon="mdi-plus" @click="dialog = true">Adicionar material</v-btn>
      </div>
    </div>

    <v-alert v-if="pageError" type="error" variant="tonal" class="mb-4">
      {{ pageError }}
    </v-alert>

    <v-card>
      <v-card-text class="d-flex align-center ga-4">
        <v-text-field
          v-model="search"
          label="Buscar material"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          class="search-field"
        />
        <span class="text-body-2 text-medium-emphasis text-no-wrap">
          {{ filteredMaterials.length }} materiais
        </span>
      </v-card-text>

      <v-progress-linear v-if="loading" indeterminate color="primary" />

      <v-table v-else>
        <thead>
          <tr>
            <th>Material</th>
            <th>Raridade</th>
            <th>Família</th>
            <th class="text-right">ID</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="material in paginatedMaterials" :key="material.id">
            <td class="d-flex align-center ga-3 py-2">
              <v-img
                :src="getMaterialIconUrl(material.name)"
                width="40"
                height="40"
                class="flex-grow-0"
                cover
              />
              <span>{{ material.name }}</span>
            </td>
            <td>
              <v-chip size="small" :class="getRarityClass(material.rarity)">
                {{ material.rarity }} estrelas
              </v-chip>
            </td>
            <td>{{ material.family_id ? familyNames.get(material.family_id) ?? material.family_id : '-' }}</td>
            <td class="text-right text-medium-emphasis">{{ material.id }}</td>
          </tr>
          <tr v-if="filteredMaterials.length === 0">
            <td colspan="4" class="text-center text-medium-emphasis py-8">
              Nenhum material encontrado.
            </td>
          </tr>
        </tbody>
      </v-table>
      <v-card-actions v-if="filteredMaterials.length" class="flex-wrap ga-3 px-4">
        <span class="text-body-2 text-medium-emphasis">
          {{ materialRangeStart }}–{{ materialRangeEnd }} de {{ filteredMaterials.length }}
        </span>
        <v-spacer />
        <v-pagination
          v-if="materialPageCount > 1"
          v-model="materialPage"
          :length="materialPageCount"
          :total-visible="5"
          density="compact"
        />
      </v-card-actions>
    </v-card>

    <v-dialog v-model="dialog" max-width="520">
      <v-card>
        <v-card-title class="text-h6 pa-4">Adicionar material</v-card-title>
        <v-card-text>
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">
            {{ formError }}
          </v-alert>
          <v-form @submit.prevent="addMaterial">
            <v-text-field
              v-model="name"
              label="Nome"
              variant="outlined"
              :disabled="saving"
              autofocus
              required
            />
            <v-select
              v-model="rarity"
              :items="[2, 3, 4, 5]"
              label="Raridade"
              variant="outlined"
              :disabled="saving"
              required
            />
            <v-select
              v-model="familyId"
              :items="familyOptions"
              item-title="name"
              item-value="id"
              label="Família (opcional)"
              variant="outlined"
              :disabled="saving || loading"
              clearable
            />
            <v-file-input
              v-model="selectedImage"
              accept="image/*"
              label="Imagem do material"
              prepend-icon="mdi-image"
              variant="outlined"
              :disabled="saving"
              :rules="[value => Boolean(value) || 'Selecione uma imagem para o material.']"
              required
              show-size
            />
            <v-img
              v-if="imagePreview"
              :src="imagePreview"
              width="96"
              height="96"
              class="image-preview rounded"
              cover
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" :disabled="saving" @click="closeDialog">Cancelar</v-btn>
          <v-btn color="primary" :loading="saving" :disabled="!canSubmit" @click="addMaterial">
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { useFamilyMaterialStore } from '@/stores/family_material'
import { useMaterialStore } from '@/stores/material'
import getRarityClass from '@/utils/rarity_class'
import { getMaterialIconUrl } from '@/utils/supabase'
import { convertImageToWebp } from '@/utils/image'

const materialStore = useMaterialStore()
const familyStore = useFamilyMaterialStore()
const loading = ref(true)
const saving = ref(false)
const dialog = ref(false)
const search = ref('')
const materialPage = ref(1)
const materialsPerPage = 10
const name = ref('')
const rarity = ref<number | null>(2)
const familyId = ref<string | null>(null)
const imageFile = ref<File | null>(null)
const selectedImage = computed<File | File[] | null>({
  get: () => imageFile.value,
  set: (value) => {
    imageFile.value = Array.isArray(value) ? value[0] ?? null : value
  },
})
const imagePreview = ref('')
const pageError = ref('')
const formError = ref('')

const familyOptions = computed(() => familyStore.families.map(({ id, name }) => ({ id, name })))
const familyNames = computed(() => new Map(familyStore.families.map(family => [family.id, family.name])))
const filteredMaterials = computed(() => {
  const term = (search.value ?? '').trim().toLocaleLowerCase()
  return materialStore.materials.filter(material => {
    const familyName = material.family_id ? familyNames.value.get(material.family_id) ?? '' : ''
    return !term || `${material.name} ${familyName} ${material.id}`.toLocaleLowerCase().includes(term)
  })
})
const materialPageCount = computed(() => Math.max(1, Math.ceil(filteredMaterials.value.length / materialsPerPage)))
const paginatedMaterials = computed(() => {
  const start = (materialPage.value - 1) * materialsPerPage
  return filteredMaterials.value.slice(start, start + materialsPerPage)
})
const materialRangeStart = computed(() => filteredMaterials.value.length ? ((materialPage.value - 1) * materialsPerPage) + 1 : 0)
const materialRangeEnd = computed(() => Math.min(materialPage.value * materialsPerPage, filteredMaterials.value.length))
const canSubmit = computed(() => name.value.trim().length > 0 && rarity.value !== null && imageFile.value !== null)

watch(search, () => {
  materialPage.value = 1
})
watch(materialPageCount, pageCount => {
  if (materialPage.value > pageCount) materialPage.value = pageCount
})

watch(imageFile, (file) => {
  if (imagePreview.value) URL.revokeObjectURL(imagePreview.value)
  imagePreview.value = file ? URL.createObjectURL(file) : ''
  if (file) {
    name.value = file.name.replace(/\.[^.]+$/, '').replaceAll('_', ' ').trim()
  }
})

onBeforeUnmount(() => {
  if (imagePreview.value) URL.revokeObjectURL(imagePreview.value)
})

onMounted(async () => {
  try {
    await Promise.all([materialStore.fetchMaterials(), familyStore.fetchFamilies()])
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Não foi possível carregar os materiais.'
  } finally {
    loading.value = false
  }
})

function closeDialog() {
  dialog.value = false
  formError.value = ''
  name.value = ''
  rarity.value = 2
  familyId.value = null
  imageFile.value = null
}

async function addMaterial() {
  if (!canSubmit.value || rarity.value === null || !imageFile.value) return

  saving.value = true
  formError.value = ''
  try {
    const image = await convertImageToWebp(imageFile.value)
    await materialStore.addMaterial({
      name: name.value.trim(),
      rarity: rarity.value,
      family_id: familyId.value,
    }, image)
    closeDialog()
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Não foi possível salvar o material.'
  } finally {
    saving.value = false
  }
}

</script>

<style scoped>
.search-field {
  max-width: 420px;
}

.image-preview {
  margin-top: -8px;
}
</style>
