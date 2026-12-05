<template>
  <v-card class="family-dialog rounded-xl" elevation="8">
    <v-card-title class="pa-5">
      <div class="text-overline text-medium-emphasis">Material family</div>
      <div class="text-h6">{{ material_family.name }}</div>
      <div class="text-body-2 text-medium-emphasis">Manage quantities for this family.</div>
    </v-card-title>

    <v-divider />

    <v-card-text class="pa-5">
      <v-form @submit.prevent="submit">
        <div class="family-grid">
          <div class="family-item">
              <div class="d-flex align-center ga-3 mb-4">
                <v-avatar size="48" rounded="lg" :class="getRarityClass(material_family.five_stars.rarity)">
                  <v-img :src="getMaterialIconUrl(material_family.five_stars.name)" :alt="material_family.five_stars.name" cover />
                </v-avatar>
                <div class="min-width-0">
                  <div class="text-body-2 font-weight-medium text-truncate">{{ material_family.five_stars.name }}</div>
                </div>
              </div>
              <v-label class="field-label">Quantity</v-label>
              <v-text-field
                class="quantity-input"
                density="compact"
                variant="outlined"
                type="number"
                step="1"
                hide-details
                :model-value="five_stars_material_qty"
                @update:model-value="setFiveStarsQuantity"
                @focus="selectAll"
                @click="selectAll"
              />
              <v-label class="field-label mt-3">Adjustment</v-label>
              <v-text-field
                class="quantity-input"
                density="compact"
                variant="outlined"
                type="number"
                step="1"
                hide-details
                placeholder="0"
                :model-value="five_stars_adjustment"
                @update:model-value="adjustFiveStarsQuantity"
                @focus="selectAll"
                @click="selectAll"
              />
          </div>

          <div class="family-item">
              <div class="d-flex align-center ga-3 mb-4">
                <v-avatar size="48" rounded="lg" :class="getRarityClass(material_family.four_stars.rarity)">
                  <v-img :src="getMaterialIconUrl(material_family.four_stars.name)" :alt="material_family.four_stars.name" cover />
                </v-avatar>
                <div class="min-width-0">
                  <div class="text-body-2 font-weight-medium text-truncate">{{ material_family.four_stars.name }}</div>
                </div>
              </div>
              <v-label class="field-label">Quantity</v-label>
              <v-text-field
                class="quantity-input"
                density="compact"
                variant="outlined"
                type="number"
                step="1"
                hide-details
                :model-value="four_stars_material_qty"
                @update:model-value="setFourStarsQuantity"
                @focus="selectAll"
                @click="selectAll"
              />
              <v-label class="field-label mt-3">Adjustment</v-label>
              <v-text-field
                class="quantity-input"
                density="compact"
                variant="outlined"
                type="number"
                step="1"
                hide-details
                placeholder="0"
                :model-value="four_stars_adjustment"
                @update:model-value="adjustFourStarsQuantity"
                @focus="selectAll"
                @click="selectAll"
              />
          </div>

          <div class="family-item">
              <div class="d-flex align-center ga-3 mb-4">
                <v-avatar size="48" rounded="lg" :class="getRarityClass(material_family.three_stars.rarity)">
                  <v-img :src="getMaterialIconUrl(material_family.three_stars.name)" :alt="material_family.three_stars.name" cover />
                </v-avatar>
                <div class="min-width-0">
                  <div class="text-body-2 font-weight-medium text-truncate">{{ material_family.three_stars.name }}</div>
                </div>
              </div>
              <v-label class="field-label">Quantity</v-label>
              <v-text-field
                class="quantity-input"
                density="compact"
                variant="outlined"
                type="number"
                step="1"
                hide-details
                :model-value="three_stars_material_qty"
                @update:model-value="setThreeStarsQuantity"
                @focus="selectAll"
                @click="selectAll"
              />
              <v-label class="field-label mt-3">Adjustment</v-label>
              <v-text-field
                class="quantity-input"
                density="compact"
                variant="outlined"
                type="number"
                step="1"
                hide-details
                placeholder="0"
                :model-value="three_stars_adjustment"
                @update:model-value="adjustThreeStarsQuantity"
                @focus="selectAll"
                @click="selectAll"
              />
          </div>

          <div class="family-item">
              <div class="d-flex align-center ga-3 mb-4">
                <v-avatar size="48" rounded="lg" :class="getRarityClass(material_family.two_stars.rarity)">
                  <v-img :src="getMaterialIconUrl(material_family.two_stars.name)" :alt="material_family.two_stars.name" cover />
                </v-avatar>
                <div class="min-width-0">
                  <div class="text-body-2 font-weight-medium text-truncate">{{ material_family.two_stars.name }}</div>
                </div>
              </div>
              <v-label class="field-label">Quantity</v-label>
              <v-text-field
                class="quantity-input"
                density="compact"
                variant="outlined"
                type="number"
                step="1"
                hide-details
                :model-value="two_stars_material_qty"
                @update:model-value="setTwoStarsQuantity"
                @focus="selectAll"
                @click="selectAll"
              />
              <v-label class="field-label mt-3">Adjustment</v-label>
              <v-text-field
                class="quantity-input"
                density="compact"
                variant="outlined"
                type="number"
                step="1"
                hide-details
                placeholder="0"
                :model-value="two_stars_adjustment"
                @update:model-value="adjustTwoStarsQuantity"
                @focus="selectAll"
                @click="selectAll"
              />
          </div>
        </div>
      </v-form>
    </v-card-text>

    <v-divider />

    <v-card-actions class="pa-4">
      <v-spacer />
      <v-btn variant="text" @click="emitCloseFamilyMaterialQtyForm">Cancel</v-btn>
      <v-btn color="primary" prepend-icon="mdi-check" @click="submit">Save changes</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script lang="ts">
// stores
import { useFamilyMaterialStore } from '@/stores/family_material'
import { useInventoryStore } from '@/stores/inventory'

// utils
import getRarityClass from '@/utils/rarity_class'
import { getMaterialFileName } from '@/utils/planner_materials'
import { getMaterialIconUrl } from '@/utils/supabase'

// enums
import { MaterialType } from '@/enums/MaterialType'

export default defineComponent({
  name: 'FamilyMaterialQtyForm',
  props: {
    material_family_id: {
      type: String,
      required: true,
    }
  },
  setup(props) {
    const family_material_store = useFamilyMaterialStore()
    const inventory_store = useInventoryStore()

    const material_family = family_material_store.getFamily(props.material_family_id)
    const two_stars_material = inventory_store.getInvMaterial(material_family.two_stars.id, MaterialType.WeaponAndSkill)
    const three_stars_material = inventory_store.getInvMaterial(material_family.three_stars.id, MaterialType.WeaponAndSkill)
    const four_stars_material = inventory_store.getInvMaterial(material_family.four_stars.id, MaterialType.WeaponAndSkill)
    const five_stars_material = inventory_store.getInvMaterial(material_family.five_stars.id, MaterialType.WeaponAndSkill)
    const two_stars_material_qty = ref(two_stars_material.quantity)
    const three_stars_material_qty = ref(three_stars_material.quantity)
    const four_stars_material_qty = ref(four_stars_material.quantity)
    const five_stars_material_qty = ref(five_stars_material.quantity)
    const two_stars_base_qty = ref(two_stars_material.quantity)
    const three_stars_base_qty = ref(three_stars_material.quantity)
    const four_stars_base_qty = ref(four_stars_material.quantity)
    const five_stars_base_qty = ref(five_stars_material.quantity)
    const two_stars_adjustment = ref<number | string>(0)
    const three_stars_adjustment = ref<number | string>(0)
    const four_stars_adjustment = ref<number | string>(0)
    const five_stars_adjustment = ref<number | string>(0)

    return {
      material_family,
      inventory_store,
      two_stars_material,
      three_stars_material,
      four_stars_material,
      five_stars_material,
      two_stars_material_qty,
      three_stars_material_qty,
      four_stars_material_qty,
      five_stars_material_qty,
      two_stars_base_qty,
      three_stars_base_qty,
      four_stars_base_qty,
      five_stars_base_qty,
      two_stars_adjustment,
      three_stars_adjustment,
      four_stars_adjustment,
      five_stars_adjustment,
    }
  },
  methods: {
    getRarityClass,
    getMaterialFileName,
    getMaterialIconUrl,
    selectAll(event: Event) {
      (event.target as HTMLInputElement).select?.()
    },
    setTwoStarsQuantity(value: number | string | null) {
      const quantity = value === null || value === '' ? 0 : Number(value)
      if (!Number.isFinite(quantity)) return
      this.two_stars_material_qty = quantity
      this.two_stars_adjustment = quantity - Number(this.two_stars_base_qty)
    },
    setThreeStarsQuantity(value: number | string | null) {
      const quantity = value === null || value === '' ? 0 : Number(value)
      if (!Number.isFinite(quantity)) return
      this.three_stars_material_qty = quantity
      this.three_stars_adjustment = quantity - Number(this.three_stars_base_qty)
    },
    setFourStarsQuantity(value: number | string | null) {
      const quantity = value === null || value === '' ? 0 : Number(value)
      if (!Number.isFinite(quantity)) return
      this.four_stars_material_qty = quantity
      this.four_stars_adjustment = quantity - Number(this.four_stars_base_qty)
    },
    setFiveStarsQuantity(value: number | string | null) {
      const quantity = value === null || value === '' ? 0 : Number(value)
      if (!Number.isFinite(quantity)) return
      this.five_stars_material_qty = quantity
      this.five_stars_adjustment = quantity - Number(this.five_stars_base_qty)
    },
    adjustTwoStarsQuantity(value: number | string | null) {
      this.two_stars_adjustment = value ?? 0
      const adjustment = Number(value || 0)
      if (Number.isFinite(adjustment)) this.two_stars_material_qty = Number(this.two_stars_base_qty) + adjustment
    },
    adjustThreeStarsQuantity(value: number | string | null) {
      this.three_stars_adjustment = value ?? 0
      const adjustment = Number(value || 0)
      if (Number.isFinite(adjustment)) this.three_stars_material_qty = Number(this.three_stars_base_qty) + adjustment
    },
    adjustFourStarsQuantity(value: number | string | null) {
      this.four_stars_adjustment = value ?? 0
      const adjustment = Number(value || 0)
      if (Number.isFinite(adjustment)) this.four_stars_material_qty = Number(this.four_stars_base_qty) + adjustment
    },
    adjustFiveStarsQuantity(value: number | string | null) {
      this.five_stars_adjustment = value ?? 0
      const adjustment = Number(value || 0)
      if (Number.isFinite(adjustment)) this.five_stars_material_qty = Number(this.five_stars_base_qty) + adjustment
    },
    emitCloseFamilyMaterialQtyForm() {
      this.$emit('close_family_material_qty_form')
    },
    emitUpdates() {
      this.$emit('add_n_updates')
    },
    submit() {
      let materials_to_change: any = {}

      materials_to_change[this.two_stars_material.id] = this.two_stars_material_qty
      materials_to_change[this.three_stars_material.id] = this.three_stars_material_qty
      materials_to_change[this.four_stars_material.id] = this.four_stars_material_qty
      materials_to_change[this.five_stars_material.id] = this.five_stars_material_qty


      this.inventory_store.updateMaterialsQuantity(materials_to_change, MaterialType.WeaponAndSkill, false)
      this.inventory_store.resetForgedInventory()
      this.emitUpdates()
      this.emitCloseFamilyMaterialQtyForm()
    },
  }
})
</script>

<style scoped>
.family-dialog {
  width: min(920px, 94vw);
}

.family-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.family-item {
  min-width: 0;
  padding: 8px;
}

.min-width-0 {
  min-width: 0;
}

.field-label {
  display: block;
  margin-bottom: 4px;
  font-size: 0.8rem;
}

.quantity-input >>> input {
  text-align: center;
}

.quantity-input >>> input[type='number'] {
  appearance: textfield;
  -moz-appearance: textfield;
}

.quantity-input >>> input[type='number']::-webkit-inner-spin-button,
.quantity-input >>> input[type='number']::-webkit-outer-spin-button {
  margin: 0;
  -webkit-appearance: none;
}

@media (max-width: 700px) {
  .family-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 420px) {
  .family-grid {
    grid-template-columns: 1fr;
  }
}
</style>
