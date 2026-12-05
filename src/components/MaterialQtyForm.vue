<template>
  <v-card>
    <v-card-title>
      {{ material.name }}
    </v-card-title>
    <v-form class="d-flex justify-center" @submit.prevent="submit">
      <v-sheet class="d-flex flex-column align-center">
        <v-sheet class="rounded-t" :class="getRarityClass(material.rarity)">
          <v-img
            :src="getMaterialIconUrl(material.name)"
            :width="50"
          >
          </v-img>
        </v-sheet>
        <v-sheet class="rounded-b" width="50px">
          <v-text-field
            class="centered_input"
            density="compact"
            variant="plain"
            type="number"
            step="1"
            hide-details
            :model-value="material_qty"
            @update:model-value="setMaterialQuantity"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
        <v-sheet class="rounded-b" width="80px">
          <v-text-field
            class="centered_input"
            density="compact"
            variant="plain"
            type="number"
            step="1"
            hide-details
            placeholder="0"
            aria-label="Adicionar ou remover quantidade"
            :model-value="material_qty_adjustment"
            @update:model-value="setMaterialQuantityAdjustment"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
      </v-sheet>
    </v-form>

    <v-card-actions>
      <v-btn
        text="Cancel"
        @click="emitCloseMaterialQtyForm()"
      ></v-btn>
      <v-btn
        text="Save"
        type="submit"
        @click="submit()"
      ></v-btn>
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
.centered_input >>> input {
  text-align: center;
}

.centered_input >>> input[type='number'] {
  appearance: textfield;
  -moz-appearance: textfield;
}

.centered_input >>> input[type='number']::-webkit-inner-spin-button,
.centered_input >>> input[type='number']::-webkit-outer-spin-button {
  margin: 0;
  -webkit-appearance: none;
}
</style>
