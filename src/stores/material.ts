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
      const { data } = await supabase
      .from('materials')
      .select()
      .returns<IForgeryMaterial[]>()

      if (data) {
        this.materials = data
      }
      return true
    },
    async fetchAscentionMaterials() {
      const { data } = await supabase
      .from('ascention_materials')
      .select()
      .returns<IAscentionMaterial[]>()

      if (data) {
        this.ascention_materials = data
      }
      return true
    }
  }
})
