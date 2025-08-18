import { defineStore } from 'pinia'
import IInventoryMaterial from '@/interfaces/Materials/IInventoryMaterial'
import { useMaterialStore } from './material'
import { MaterialType } from '@/enums/MaterialType';

export const useInventoryStore = defineStore('inventory', {
  state: () => {
    return {
      ascention_materials_inv: [] as IInventoryMaterial[],
      inventory: [] as IInventoryMaterial[],
      forged_inventory: [] as IInventoryMaterial[]
    }
  },
  getters: {
    getInvMaterial(state) {
      return (material_id: string, type: MaterialType) => {
        let material
        switch (type) {
          case (MaterialType.Ascention):
            material = state.ascention_materials_inv.find((material) => material.id === material_id)
            break
          default:
            material = state.inventory.find((material) => material.id === material_id)
        }

        if (material) {
          return material
        }

        throw new Error(`Material with ID ${material_id} not found.`)
      }
    },
    getForgedInvMaterial(state) {
      return (material_id: string) => state.forged_inventory.find((material) => material.id === material_id)
    },
  },
  actions: {
    setInventory() {
      const material_store  = useMaterialStore()
      const inventory_local: { id: string, quantity: number }[] = JSON.parse(localStorage.getItem('inventory') || '[]')
      const ascention_materials_local: { id: string, quantity: number }[] = JSON.parse(localStorage.getItem('ascention_materials_inv') || '[]')
      const materials = material_store.materials
      const ascention_materials = material_store.ascention_materials

      for (const material of materials) {
        const material_local = inventory_local.find(material_inv_local => material_inv_local.id === material.id)
        const inv_material: IInventoryMaterial = {
          ...material,
          quantity: material_local?.quantity || 0,
        }

        this.inventory.push(inv_material)
      }
      this.forged_inventory = JSON.parse(JSON.stringify(this.inventory))

      for (const ascention_material of ascention_materials) {
        const ascention_material_local = ascention_materials_local.find(ascention_material_local_storage => ascention_material_local_storage.id === String(ascention_material.id))
        const inv_material: IInventoryMaterial = {
          ...ascention_material,
          quantity: ascention_material_local?.quantity || 0,
          family_id: null
        }
        this.ascention_materials_inv.push(inv_material)
      }
    },
    updateMaterialQuantity(material_id: string, new_quantity: number, forged_inv: boolean) {
      let material

      if (forged_inv) {
        material = this.forged_inventory.find(material => material.id === material_id)
      }
      else {
        material = this.inventory.find(material => material.id === material_id)
      }

      if (material) {
        material.quantity = new_quantity
      }
    },
    updateMaterialsQuantity(materials: object, materials_type: MaterialType, forged_inv: boolean) {
      let material

      for (const [id, new_quantity] of Object.entries(materials)) {
        if (forged_inv) {
          material = this.forged_inventory.find(material => material.id === id)
        }
        else {
          let inventory_local: { id: string, quantity: number }[] = []
          switch (materials_type) {
            case (MaterialType.Ascention):
              inventory_local = JSON.parse(localStorage.getItem('ascention_materials_inv') || '[]')
              material = this.ascention_materials_inv.find(material => String(material.id) === id)
              const ascention_material_local = inventory_local.find(material => material.id === id)

              if (ascention_material_local) {
                ascention_material_local.quantity = parseInt(new_quantity)
              }
              else {
                inventory_local.push({id: id, quantity: parseInt(new_quantity)})
              }
              localStorage.setItem('ascention_materials_inv', JSON.stringify(inventory_local))
              console.log(material)
              break
            default:
              inventory_local = JSON.parse(localStorage.getItem('inventory') || '[]')
              material = this.inventory.find(material => material.id === id)
              const material_local = inventory_local.find(material => material.id === id)

              if (material_local) {
                material_local.quantity = parseInt(new_quantity)
              }
              else {
                inventory_local.push({id: id, quantity: parseInt(new_quantity)})
              }
              localStorage.setItem('inventory', JSON.stringify(inventory_local))
          }
        }
        if (material) {
          material.quantity = parseInt(new_quantity)
        }
      }
    },
    resetForgedInventory() {
      this.forged_inventory = JSON.parse(JSON.stringify(this.inventory))
    }
  }
});
