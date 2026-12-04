<template>
  <v-container max-width="1100">
    <div class="d-flex align-center justify-space-between flex-wrap ga-4 mb-6">
      <div>
        <p class="text-h4">Famílias de materiais</p>
        <p class="text-body-2 text-medium-emphasis">Organize os materiais de forja por raridade.</p>
      </div>
      <div class="d-flex ga-2">
        <v-btn color="primary" prepend-icon="mdi-plus" @click="dialog = true">
          Adicionar família
        </v-btn>
      </div>
    </div>

    <v-alert v-if="pageError" type="error" variant="tonal" class="mb-4">
      {{ pageError }}
    </v-alert>

    <v-card>
      <v-progress-linear v-if="loading" indeterminate color="primary" />
      <v-table v-else>
        <thead>
          <tr>
            <th>Família</th>
            <th>2 estrelas</th>
            <th>3 estrelas</th>
            <th>4 estrelas</th>
            <th>5 estrelas</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="family in familyStore.families" :key="family.id">
            <td class="font-weight-medium">{{ family.name }}</td>
            <td v-for="material in getFamilyMaterials(family)" :key="material.id">
              <div class="d-flex align-center ga-2 py-2">
                <v-img
                  :src="getMaterialIconUrl(material.name)"
                  width="40"
                  height="40"
                  class="flex-grow-0"
                  cover
                />
                <span>{{ material.name }}</span>
              </div>
            </td>
          </tr>
          <tr v-if="familyStore.families.length === 0">
            <td colspan="5" class="text-center text-medium-emphasis py-8">
              Nenhuma família cadastrada.
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="560">
      <v-card max-height="90vh">
        <v-card-title class="text-h6 pa-4">Adicionar família</v-card-title>
        <v-card-text class="overflow-y-auto">
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">
            {{ formError }}
          </v-alert>
          <p class="text-body-2 text-medium-emphasis mb-4">
            Informe o nome e envie uma imagem para cada raridade. O nome do arquivo preenche o campo automaticamente.
          </p>
          <v-form @submit.prevent="createFamily">
            <v-text-field
              v-model="familyName"
              label="Nome da família"
              variant="outlined"
              :disabled="saving"
              required
            />
            <v-card
              v-for="draft in materialDrafts"
              :key="draft.rarity"
              variant="tonal"
              class="mb-4 pa-3"
            >
              <p class="text-subtitle-1 mb-2">Material de {{ draft.rarity }} estrelas</p>
              <v-text-field
                v-model="draft.name"
                label="Nome do material"
                variant="outlined"
                density="compact"
                :disabled="saving"
                required
              />
              <v-file-input
                :model-value="draft.image"
                accept="image/*"
                label="Imagem do material"
                prepend-icon="mdi-image"
                variant="outlined"
                density="compact"
                :disabled="saving"
                :rules="[value => Boolean(value) || 'Selecione uma imagem para o material.']"
                show-size
                required
                @update:model-value="setDraftImage(draft, $event)"
              />
              <v-img
                v-if="draft.preview"
                :src="draft.preview"
                width="72"
                height="72"
                class="rounded"
                cover
              />
            </v-card>
          </v-form>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" :disabled="saving" @click="closeDialog">Cancelar</v-btn>
          <v-btn color="primary" :loading="saving" :disabled="!canSubmit" @click="createFamily">
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import type IFamilyForgeryMaterial from '@/interfaces/Materials/Forgery/IFamilyForgeryMaterial'
import type IForgeryMaterial from '@/interfaces/Materials/Forgery/IForgeryMaterial'
import { useFamilyMaterialStore } from '@/stores/family_material'
import { useMaterialStore } from '@/stores/material'
import { getMaterialIconUrl } from '@/utils/supabase'
import { convertImageToWebp } from '@/utils/image'

type MaterialDraft = {
  rarity: number,
  name: string,
  image: File | null,
  preview: string,
}

const familyStore = useFamilyMaterialStore()
const materialStore = useMaterialStore()
const loading = ref(true)
const saving = ref(false)
const dialog = ref(false)
const familyName = ref('')
const formError = ref('')
const pageError = ref('')
const materialDrafts = ref<MaterialDraft[]>(createMaterialDrafts())
const canSubmit = computed(() => Boolean(
  familyName.value.trim()
  && materialDrafts.value.every(draft => draft.name.trim() && draft.image)
))

onMounted(async () => {
  try {
    await Promise.all([familyStore.fetchFamilies(), materialStore.fetchMaterials()])
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Não foi possível carregar as famílias.'
  } finally {
    loading.value = false
  }
})

function getFamilyMaterials(family: IFamilyForgeryMaterial): IForgeryMaterial[] {
  return [family.two_stars, family.three_stars, family.four_stars, family.five_stars]
}

function createMaterialDrafts(): MaterialDraft[] {
  return [2, 3, 4, 5].map(rarity => ({ rarity, name: '', image: null, preview: '' }))
}

function setDraftImage(draft: MaterialDraft, value: File | File[] | null) {
  if (draft.preview) URL.revokeObjectURL(draft.preview)
  const file = Array.isArray(value) ? value[0] ?? null : value
  draft.image = file
  draft.preview = file ? URL.createObjectURL(file) : ''
  if (file) draft.name = file.name.replace(/\.[^.]+$/, '').replaceAll('_', ' ').trim()
}

function closeDialog() {
  dialog.value = false
  familyName.value = ''
  formError.value = ''
  for (const draft of materialDrafts.value) {
    if (draft.preview) URL.revokeObjectURL(draft.preview)
  }
  materialDrafts.value = createMaterialDrafts()
}

async function createFamily() {
  if (!canSubmit.value) return

  saving.value = true
  formError.value = ''
  try {
    const [twoStars, threeStars, fourStars, fiveStars] = await Promise.all(
      materialDrafts.value.map(async draft => ({
        name: draft.name.trim(),
        image: await convertImageToWebp(draft.image!),
      }))
    )

    await familyStore.createFamily(familyName.value.trim(), {
      twoStars,
      threeStars,
      fourStars,
      fiveStars,
    })
    await materialStore.fetchMaterials()
    closeDialog()
  } catch (error) {
    const failure = error as { code?: string, message?: string }
    formError.value = failure.code === 'PGRST202' || failure.message?.includes('create_material_family_with_materials')
      ? 'A função de criação não existe no Supabase. Aplique a migration 20261206000000_admin_family_material_creation.sql e tente novamente.'
      : failure.message ?? 'Não foi possível salvar a família.'
  } finally {
    saving.value = false
  }
}

onBeforeUnmount(() => {
  for (const draft of materialDrafts.value) {
    if (draft.preview) URL.revokeObjectURL(draft.preview)
  }
})
</script>
