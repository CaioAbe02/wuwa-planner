import { defineStore } from 'pinia'
import { supabase } from '@/supabase'
import IForgeryMaterial from '@/interfaces/Materials/Forgery/IForgeryMaterial'
import IAscentionMaterial from '@/interfaces/Materials/Ascention/IAscentionMaterial'

export const useMaterialStore = defineStore('material', {
  state: () => ({
    materials: [] as IForgeryMaterial[],
    ascention_materials: [] as IAscentionMaterial[],
  }),
  actions: {
    async fetchMaterials() {
      const { data, error } = await supabase
        .from('materials')
        .select('id,name,rarity,family_id')
        .returns<IForgeryMaterial[]>()

      if (error) throw error

      this.materials = data ?? []
    },
    async fetchAscentionMaterials() {
      const { data, error } = await supabase
        .from('ascention_materials')
        .select('id,name,rarity')
        .returns<IAscentionMaterial[]>()

      if (error) throw error

      this.ascention_materials = data ?? []
    }
  }
})
