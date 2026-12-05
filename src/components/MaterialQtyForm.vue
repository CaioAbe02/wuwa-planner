<template>
  <v-card class="quantity-dialog rounded-xl" elevation="8">
    <v-card-title class="d-flex align-center ga-4 pa-5">
      <v-avatar size="64" rounded="lg" :class="getRarityClass(material.rarity)">
        <v-img :src="getMaterialIconUrl(material.name)" :alt="material.name" cover />
      </v-avatar>
      <div class="min-width-0">
        <div class="text-overline text-medium-emphasis">Material inventory</div>
        <div class="text-h6 text-wrap">{{ material.name }}</div>
      </div>
    </v-card-title>

    <v-divider />

    <v-card-text class="pa-5">
      <v-form @submit.prevent="submit">
        <div class="quantity-fields">
          <div>
            <v-label class="field-label">Quantity</v-label>
            <v-text-field
              class="quantity-input"
              density="comfortable"
              variant="outlined"
              type="number"
              step="1"
              hide-details
              :model-value="material_qty"
              @update:model-value="setMaterialQuantity"
              @focus="selectAll"
              @click="selectAll"
            />
          </div>
          <div>
            <v-label class="field-label">Adjustment</v-label>
            <v-text-field
              class="quantity-input"
              density="comfortable"
              variant="outlined"
              type="number"
              step="1"
              hide-details
              placeholder="0"
              aria-label="Adjustment"
              :model-value="material_qty_adjustment"
              @update:model-value="setMaterialQuantityAdjustment"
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
      <v-btn variant="text" @click="emitCloseMaterialQtyForm">Cancel</v-btn>
      <v-btn color="primary" prepend-icon="mdi-check" @click="submit">Save changes</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script lang="ts">
// vue
import { PropType } from 'vue'

// stores
import { useInventoryStore } from '@/stores/inventory'

// utils
import getRarityClass from '@/utils/rarity_class'
import { getMaterialFileName } from '@/utils/planner_materials'
import { getMaterialIconUrl } from '@/utils/supabase'

// enums
import { MaterialType } from '@/enums/MaterialType'

export default defineComponent({
  name: 'MaterialQtyForm',
  props: {
    material_id: {
      type: String,
      required: true,
    },
    material_type: {
      type: String as PropType<MaterialType>,
      required: true,
    },
  },
  setup(props) {
    const inventory_store = useInventoryStore()
    const material = inventory_store.getInvMaterial(props.material_id, props.material_type)
    const material_qty = ref(material.quantity)
    const base_material_qty = ref(material.quantity)
    const material_qty_adjustment = ref<number | string>(0)

    return {
      inventory_store,
      material,
      material_qty,
      base_material_qty,
      material_qty_adjustment,
    }
  },
  methods: {
    getRarityClass,
    getMaterialFileName,
    getMaterialIconUrl,
    emitCloseMaterialQtyForm() {
      this.$emit('close_material_qty_form')
    },
    emitUpdates() {
      this.$emit('add_n_updates')
    },
    selectAll(event: Event) {
      (event.target as HTMLInputElement).select?.()
    },
    setMaterialQuantity(value: number | string | null) {
      const quantity = value === null || value === '' ? 0 : Number(value)
      if (!Number.isFinite(quantity)) return

      this.material_qty = quantity
      this.material_qty_adjustment = quantity - Number(this.base_material_qty)
    },
    setMaterialQuantityAdjustment(value: number | string | null) {
      this.material_qty_adjustment = value ?? ''
      const adjustment = Number(value || 0)
      if (!Number.isFinite(adjustment)) return

      this.material_qty = Number(this.base_material_qty) + adjustment
    },
    submit() {
      let material_to_change: any = {}

      material_to_change[this.material.id] = this.material_qty

      this.inventory_store.updateMaterialsQuantity(material_to_change, this.material_type, false)
      this.inventory_store.resetForgedInventory()
      this.emitUpdates()
      this.emitCloseMaterialQtyForm()
    },
  }
})
</script>

<style scoped>
.quantity-dialog {
  width: min(520px, 92vw);
}

.min-width-0 {
  min-width: 0;
}

.quantity-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.field-label {
  display: block;
  margin-bottom: 6px;
  font-size: 0.875rem;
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

@media (max-width: 420px) {
  .quantity-fields {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>
