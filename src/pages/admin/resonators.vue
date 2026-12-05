<template>
  <v-container max-width="1600">
    <div class="d-flex align-center justify-space-between flex-wrap ga-4 mb-6">
      <div>
        <p class="text-h4">Resonators</p>
        <p class="text-body-2 text-medium-emphasis">Consulte e adicione personagens e seus materiais.</p>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" @click="openAddDialog">
        Adicionar Resonator
      </v-btn>
    </div>

    <v-alert v-if="pageError" type="error" variant="tonal" class="mb-4">
      {{ pageError }}
    </v-alert>

    <v-card>
      <v-card-text class="d-flex align-center ga-4">
        <v-text-field
          v-model="search"
          label="Buscar Resonator ou material"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          class="search-field"
        />
        <span class="text-body-2 text-medium-emphasis text-no-wrap">
          {{ filteredResonators.length }} Resonators
        </span>
      </v-card-text>

      <v-progress-linear v-if="loading" indeterminate color="primary" />

      <v-table v-else>
        <thead>
          <tr>
            <th>Resonator</th>
            <th>Raridade</th>
            <th>Elemento</th>
            <th>Material de ascensão</th>
            <th>Material de ascensão do Resonator</th>
            <th>Família de ascensão</th>
            <th>Família de Forte</th>
            <th>Material de skill</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="resonator in paginatedResonators" :key="resonator.id">
            <td class="d-flex align-center ga-3 py-2">
              <v-img
                :src="getResonatorIconUrl(resonator.name)"
                width="44"
                height="44"
                class="flex-grow-0 rounded-circle"
                cover
              />
              <span>{{ resonator.name }}</span>
            </td>
            <td>
              <v-chip size="small" :class="getRarityClass(resonator.rarity)">
                {{ resonator.rarity }} estrelas
              </v-chip>
            </td>
            <td>{{ resonator.element }}</td>
            <td>
              <div v-if="resonator.ascention_material" class="d-flex align-center ga-2 text-no-wrap">
                <v-img
                  :src="getMaterialIconUrl(resonator.ascention_material.name)"
                  :alt="resonator.ascention_material.name"
                  width="36"
                  height="36"
                  class="flex-grow-0"
                  cover
                />
                {{ resonator.ascention_material.name }}
              </div>
              <span v-else>-</span>
            </td>
            <td>
              <div v-if="resonator.resonator_ascention_material" class="d-flex align-center ga-2 text-no-wrap">
                <v-img
                  :src="getMaterialIconUrl(resonator.resonator_ascention_material.name)"
                  :alt="resonator.resonator_ascention_material.name"
                  width="36"
                  height="36"
                  class="flex-grow-0"
                  cover
                />
                {{ resonator.resonator_ascention_material.name }}
              </div>
              <span v-else>-</span>
            </td>
            <td>
              <div v-if="resonator.ascention_family_forgery_material?.five_stars" class="d-flex align-center ga-2 text-no-wrap">
                <v-img
                  :src="getMaterialIconUrl(resonator.ascention_family_forgery_material.five_stars.name)"
                  :alt="resonator.ascention_family_forgery_material.five_stars.name"
                  width="36"
                  height="36"
                  class="flex-grow-0"
                  cover
                />
                {{ resonator.ascention_family_forgery_material.name }}
              </div>
              <span v-else>-</span>
            </td>
            <td>
              <div v-if="resonator.forte_family_forgery_material?.five_stars" class="d-flex align-center ga-2 text-no-wrap">
                <v-img
                  :src="getMaterialIconUrl(resonator.forte_family_forgery_material.five_stars.name)"
                  :alt="resonator.forte_family_forgery_material.five_stars.name"
                  width="36"
                  height="36"
                  class="flex-grow-0"
                  cover
                />
                {{ resonator.forte_family_forgery_material.name }}
              </div>
              <span v-else>-</span>
            </td>
            <td>
              <div v-if="resonator.skill_upgrade_material" class="d-flex align-center ga-2 text-no-wrap">
                <v-img
                  :src="getMaterialIconUrl(resonator.skill_upgrade_material.name)"
                  :alt="resonator.skill_upgrade_material.name"
                  width="36"
                  height="36"
                  class="flex-grow-0"
                  cover
                />
                {{ resonator.skill_upgrade_material.name }}
              </div>
              <span v-else>-</span>
            </td>
          </tr>
          <tr v-if="filteredResonators.length === 0">
            <td colspan="8" class="text-center text-medium-emphasis py-8">
              {{ resonatorStore.resonators.length === 0 ? 'Nenhum Resonator cadastrado.' : 'Nenhum Resonator encontrado.' }}
            </td>
          </tr>
        </tbody>
      </v-table>

      <v-card-actions v-if="filteredResonators.length" class="flex-wrap ga-3 px-4">
        <span class="text-body-2 text-medium-emphasis">
          {{ rangeStart }}–{{ rangeEnd }} de {{ filteredResonators.length }}
        </span>
        <v-spacer />
        <v-pagination
          v-if="pageCount > 1"
          v-model="page"
          :length="pageCount"
          :total-visible="5"
          density="compact"
        />
      </v-card-actions>
    </v-card>

    <v-dialog v-model="dialog" max-width="760">
      <v-card max-height="90vh">
        <v-card-title class="text-h6 pa-4">Adicionar Resonator</v-card-title>
        <v-card-text class="overflow-y-auto">
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">
            {{ formError }}
          </v-alert>

          <v-form @submit.prevent="addResonator">
            <div class="form-grid">
              <v-text-field
                v-model="name"
                label="Nome"
                variant="outlined"
                :disabled="saving"
                required
              />
              <v-select
                v-model="rarity"
                :items="[4, 5]"
                label="Raridade"
                variant="outlined"
                :disabled="saving"
                required
              />
              <v-select
                v-model="selectedElement"
                :items="elements"
                label="Elemento"
                variant="outlined"
                :disabled="saving"
                required
              />
              <v-select
                v-model="resonatorAscentionMaterialId"
                :items="standaloneMaterials"
                item-title="name"
                item-value="id"
                :item-props="materialOptionProps"
                label="Material de ascensão do Resonator"
                variant="outlined"
                :disabled="saving"
                required
              />
              <v-select
                v-model="ascentionMaterialId"
                :items="materialStore.ascention_materials"
                item-title="name"
                item-value="id"
                :item-props="materialOptionProps"
                label="Material de ascensão"
                variant="outlined"
                :disabled="saving"
                required
              />
              <v-select
                v-model="ascentionFamilyId"
                :items="familyStore.families"
                item-title="name"
                item-value="id"
                :item-props="familyOptionProps"
                label="Família de ascensão"
                variant="outlined"
                :disabled="saving"
                required
              />
              <v-select
                v-model="forteFamilyId"
                :items="familyStore.families"
                item-title="name"
                item-value="id"
                :item-props="familyOptionProps"
                label="Família de Forte"
                variant="outlined"
                :disabled="saving"
                required
              />
              <v-select
                v-model="skillUpgradeMaterialId"
                :items="standaloneMaterials"
                item-title="name"
                item-value="id"
                :item-props="materialOptionProps"
                label="Material de upgrade de skill"
                variant="outlined"
                :disabled="saving"
                required
              />
            </div>

            <p class="text-subtitle-1 mb-2">Habilidades inatas</p>
            <v-text-field
              v-for="(_, index) in inherentSkills"
              :key="`inherent-${index}`"
              v-model="inherentSkills[index]"
              :label="`Habilidade ${index + 1}`"
              variant="outlined"
              :disabled="saving"
              required
            />

            <p class="text-subtitle-1 mb-2">Bônus de status</p>
            <div v-for="(bonus, index) in statsBonus" :key="`bonus-${index}`" class="form-grid">
              <v-select
                v-model="bonus.name"
                :items="statBonusOptions"
                :label="`Bônus ${index + 1}`"
                variant="outlined"
                :disabled="saving"
                required
              />
              <v-text-field
                v-model="bonus.value"
                label="Valor"
                variant="outlined"
                :disabled="saving"
                required
              />
            </div>

            <p class="text-subtitle-1 mb-2">Imagens</p>
            <v-file-input
              :model-value="imageFiles.icon"
              accept="image/*"
              label="Ícone do Resonator"
              prepend-icon="mdi-image"
              variant="outlined"
              :disabled="saving"
              show-size
              required
              @update:model-value="setImage('icon', $event)"
            />
            <v-img v-if="imagePreviews.icon" :src="imagePreviews.icon" width="80" height="80" class="rounded-circle mb-4" cover />
            <v-file-input
              :model-value="imageFiles.inherentSkill0"
              accept="image/*"
              label="Ícone da habilidade inata 1"
              prepend-icon="mdi-image"
              variant="outlined"
              :disabled="saving"
              show-size
              required
              @update:model-value="setImage('inherentSkill0', $event)"
            />
            <v-img v-if="imagePreviews.inherentSkill0" :src="imagePreviews.inherentSkill0" width="80" height="80" class="rounded mb-4" cover />
            <v-file-input
              :model-value="imageFiles.inherentSkill1"
              accept="image/*"
              label="Ícone da habilidade inata 2"
              prepend-icon="mdi-image"
              variant="outlined"
              :disabled="saving"
              show-size
              required
              @update:model-value="setImage('inherentSkill1', $event)"
            />
            <v-img v-if="imagePreviews.inherentSkill1" :src="imagePreviews.inherentSkill1" width="80" height="80" class="rounded mb-4" cover />
          </v-form>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" :disabled="saving" @click="closeDialog">Cancelar</v-btn>
          <v-btn color="primary" :loading="saving" :disabled="saving" @click="addResonator">
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import type IStatBonus from '@/interfaces/Forte/IStatBonus'
import { Element } from '@/enums/Element'
import { useFamilyMaterialStore } from '@/stores/family_material'
import { useMaterialStore } from '@/stores/material'
import { useResonatorStore } from '@/stores/resonator'
import type IFamilyForgeryMaterial from '@/interfaces/Materials/Forgery/IFamilyForgeryMaterial'
import getRarityClass from '@/utils/rarity_class'
import { convertImageToWebp } from '@/utils/image'
import { getMaterialIconUrl, getResonatorIconUrl } from '@/utils/supabase'

type ResonatorImageKey = 'icon' | 'inherentSkill0' | 'inherentSkill1'
type ResonatorImages = Record<ResonatorImageKey, File | null>
type ResonatorImagePreviews = Record<ResonatorImageKey, string>

const resonatorStore = useResonatorStore()
const familyStore = useFamilyMaterialStore()
const materialStore = useMaterialStore()
const loading = ref(true)
const saving = ref(false)
const dialog = ref(false)
const search = ref('')
const page = ref(1)
const itemsPerPage = 10
const name = ref('')
const rarity = ref<number | null>(5)
const selectedElement = ref<Element | null>(null)
const resonatorAscentionMaterialId = ref('')
const ascentionMaterialId = ref('')
const ascentionFamilyId = ref('')
const forteFamilyId = ref('')
const skillUpgradeMaterialId = ref('')
const inherentSkills = ref(['', ''])
const statBonusOptions = [
  'ATK+', 'Crit. Rate+', 'Crit. DMG+', 'HP+', 'DEF+', 'Healing Bonus+',
  'Aero DMG Bonus+', 'Electro DMG Bonus+', 'Fusion DMG Bonus+', 'Glacio DMG Bonus+',
  'Havoc DMG Bonus+', 'Spectro DMG Bonus+',
]
const statsBonus = ref<IStatBonus[]>(Array.from({ length: 8 }, () => ({ name: 'ATK+', value: '' })))
const imageKeys: ResonatorImageKey[] = ['icon', 'inherentSkill0', 'inherentSkill1']
const imageFiles = ref<ResonatorImages>({ icon: null, inherentSkill0: null, inherentSkill1: null })
const imagePreviews = ref<ResonatorImagePreviews>({ icon: '', inherentSkill0: '', inherentSkill1: '' })
const formError = ref('')
const pageError = ref('')
const elements = Object.values(Element)
const standaloneMaterials = computed(() => materialStore.materials
  .filter(material => !material.family_id)
  .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')))

function materialOptionProps(material: { name: string }) {
  return material?.name ? { prependAvatar: getMaterialIconUrl(material.name) } : {}
}

function familyOptionProps(family: IFamilyForgeryMaterial) {
  const imageName = family?.five_stars?.name
  return imageName ? { prependAvatar: getMaterialIconUrl(imageName) } : {}
}

function openAddDialog() {
  formError.value = ''
  dialog.value = true
}

const filteredResonators = computed(() => {
  const term = (search.value ?? '').trim().toLocaleLowerCase()
  return resonatorStore.resonators.filter(resonator => {
    const searchable = [
      resonator.name,
      resonator.element,
      resonator.ascention_material?.name,
      resonator.resonator_ascention_material?.name,
      resonator.ascention_family_forgery_material?.name,
      resonator.forte_family_forgery_material?.name,
      resonator.skill_upgrade_material?.name,
    ].join(' ')
    return !term || searchable.toLocaleLowerCase().includes(term)
  })
})
const pageCount = computed(() => Math.max(1, Math.ceil(filteredResonators.value.length / itemsPerPage)))
const paginatedResonators = computed(() => {
  const start = (page.value - 1) * itemsPerPage
  return filteredResonators.value.slice(start, start + itemsPerPage)
})
const rangeStart = computed(() => filteredResonators.value.length ? ((page.value - 1) * itemsPerPage) + 1 : 0)
const rangeEnd = computed(() => Math.min(page.value * itemsPerPage, filteredResonators.value.length))
const missingFields = computed(() => {
  const missing: string[] = []
  if (!name.value.trim()) missing.push('nome')
  if (!rarity.value) missing.push('raridade')
  if (!selectedElement.value) missing.push('elemento')
  if (!resonatorAscentionMaterialId.value) missing.push('material de ascensão do Resonator')
  if (!ascentionMaterialId.value) missing.push('material de ascensão')
  if (!ascentionFamilyId.value) missing.push('família de ascensão')
  if (!forteFamilyId.value) missing.push('família de Forte')
  if (!skillUpgradeMaterialId.value) missing.push('material de upgrade de skill')
  inherentSkills.value.forEach((skill, index) => {
    if (!skill.trim()) missing.push(`habilidade inata ${index + 1}`)
  })
  statsBonus.value.forEach((bonus, index) => {
    if (!bonus.value.trim()) missing.push(`valor do bônus ${index + 1}`)
  })
  if (!imageFiles.value.icon) missing.push('ícone do Resonator')
  if (!imageFiles.value.inherentSkill0) missing.push('ícone da habilidade inata 1')
  if (!imageFiles.value.inherentSkill1) missing.push('ícone da habilidade inata 2')
  return missing
})

watch(search, () => {
  page.value = 1
})
watch(pageCount, count => {
  if (page.value > count) page.value = count
})

onMounted(async () => {
  try {
    await Promise.all([
      resonatorStore.fetchResonators(),
      familyStore.fetchFamilies(),
      materialStore.fetchMaterials(),
      materialStore.fetchAscentionMaterials(),
    ])
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Não foi possível carregar os Resonators.'
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  for (const preview of Object.values(imagePreviews.value)) {
    if (preview) URL.revokeObjectURL(preview)
  }
})

function setImage(key: ResonatorImageKey, value: File | File[] | null) {
  if (imagePreviews.value[key]) URL.revokeObjectURL(imagePreviews.value[key])
  const file = Array.isArray(value) ? value[0] ?? null : value
  imageFiles.value[key] = file
  imagePreviews.value[key] = file ? URL.createObjectURL(file) : ''
}

function resetForm() {
  name.value = ''
  rarity.value = 5
  selectedElement.value = null
  resonatorAscentionMaterialId.value = ''
  ascentionMaterialId.value = ''
  ascentionFamilyId.value = ''
  forteFamilyId.value = ''
  skillUpgradeMaterialId.value = ''
  inherentSkills.value = ['', '']
  statsBonus.value = Array.from({ length: 8 }, () => ({ name: 'ATK+', value: '' }))
  for (const key of imageKeys) {
    if (imagePreviews.value[key]) URL.revokeObjectURL(imagePreviews.value[key])
    imageFiles.value[key] = null
    imagePreviews.value[key] = ''
  }
}

function closeDialog() {
  dialog.value = false
  formError.value = ''
  resetForm()
}

async function addResonator() {
  if (missingFields.value.length > 0 || rarity.value === null || !selectedElement.value) {
    formError.value = `Preencha os campos obrigatórios: ${missingFields.value.join(', ')}.`
    return
  }

  saving.value = true
  formError.value = ''
  try {
    const [icon, inherentSkill0, inherentSkill1] = await Promise.all(
      imageKeys.map(key => convertImageToWebp(imageFiles.value[key]!))
    )

    await resonatorStore.addResonator({
      name: name.value.trim(),
      rarity: rarity.value,
      element: selectedElement.value,
      resonator_ascention_material_id: resonatorAscentionMaterialId.value,
      ascention_material_id: ascentionMaterialId.value,
      ascention_family_forgery_material_id: ascentionFamilyId.value,
      forte_family_forgery_material_id: forteFamilyId.value,
      skill_upgrade_material_id: skillUpgradeMaterialId.value,
      inherent_skills: [...inherentSkills.value].map(skill => skill.trim()),
      stats_bonus: statsBonus.value.map(bonus => ({ name: bonus.name.trim(), value: bonus.value.trim() })),
    }, { icon, inherentSkill0, inherentSkill1 })
    closeDialog()
  } catch (error) {
    const failure = error as { code?: string, message?: string }
    formError.value = failure.code === '42501' || failure.message?.includes('row-level security')
      ? 'O Supabase bloqueou o cadastro. Aplique a migration local de políticas dos Resonators.'
      : failure.message ?? 'Não foi possível salvar o Resonator.'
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
