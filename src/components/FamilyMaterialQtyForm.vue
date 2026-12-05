<template>
  <v-card>
    <v-card-title>
      {{ material_family.name }}
    </v-card-title>
    <v-form class="d-flex ga-2 px-6" @submit.prevent="submit">
      <v-sheet class="material_card d-flex flex-column align-center">
        <v-sheet class="rounded-t" :class="getRarityClass(material_family.five_stars.rarity)">
          <v-img
            :src="getMaterialIconUrl(material_family.five_stars.name)"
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
            :model-value="five_stars_material_qty"
            @update:model-value="setFiveStarsQuantity"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
        <v-sheet class="rounded-b" width="64px">
          <v-text-field
            class="centered_input"
            density="compact"
            variant="plain"
            type="number"
            step="1"
            hide-details
            placeholder="0"
            aria-label="Adicionar ou remover material de 5 estrelas"
            :model-value="five_stars_adjustment"
            @update:model-value="adjustFiveStarsQuantity"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
      </v-sheet>
      <v-sheet class="material_card d-flex flex-column align-center">
        <v-sheet class="rounded-t" :class="getRarityClass(material_family.four_stars.rarity)">
          <v-img
            :src="getMaterialIconUrl(material_family.four_stars.name)"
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
            :model-value="four_stars_material_qty"
            @update:model-value="setFourStarsQuantity"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
        <v-sheet class="rounded-b" width="64px">
          <v-text-field
            class="centered_input"
            density="compact"
            variant="plain"
            type="number"
            step="1"
            hide-details
            placeholder="0"
            aria-label="Adicionar ou remover material de 4 estrelas"
            :model-value="four_stars_adjustment"
            @update:model-value="adjustFourStarsQuantity"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
      </v-sheet>
      <v-sheet class="material_card d-flex flex-column align-center">
        <v-sheet class="rounded-t" :class="getRarityClass(material_family.three_stars.rarity)">
          <v-img
            :src="getMaterialIconUrl(material_family.three_stars.name)"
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
            :model-value="three_stars_material_qty"
            @update:model-value="setThreeStarsQuantity"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
        <v-sheet class="rounded-b" width="64px">
          <v-text-field
            class="centered_input"
            density="compact"
            variant="plain"
            type="number"
            step="1"
            hide-details
            placeholder="0"
            aria-label="Adicionar ou remover material de 3 estrelas"
            :model-value="three_stars_adjustment"
            @update:model-value="adjustThreeStarsQuantity"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
      </v-sheet>
      <v-sheet class="d-flex flex-column align-center">
        <v-sheet class="rounded-t" :class="getRarityClass(material_family.two_stars.rarity)">
          <v-img
            :src="getMaterialIconUrl(material_family.two_stars.name)"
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
            :model-value="two_stars_material_qty"
            @update:model-value="setTwoStarsQuantity"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
        <v-sheet class="rounded-b" width="64px">
          <v-text-field
            class="centered_input"
            density="compact"
            variant="plain"
            type="number"
            step="1"
            hide-details
            placeholder="0"
            aria-label="Adicionar ou remover material de 2 estrelas"
            :model-value="two_stars_adjustment"
            @update:model-value="adjustTwoStarsQuantity"
            @focus="selectAll"
            @click="selectAll"
          ></v-text-field>
        </v-sheet>
      </v-sheet>
    </v-form>

    <v-card-actions>
      <v-btn
        text="Cancel"
        @click="emitCloseFamilyMaterialQtyForm()"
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
