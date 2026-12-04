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
    async addMaterial(material: Omit<IForgeryMaterial, 'id'>, image: Blob) {
      const imagePath = `${material.name.replaceAll(' ', '_')}.webp`
      const { error: uploadError } = await supabase.storage
        .from('materials')
        .upload(imagePath, image, { contentType: 'image/webp' })

      if (uploadError) throw uploadError

      const { data, error } = await supabase
        .from('materials')
        .insert(material)
        .select('id,name,rarity,family_id')
        .single()

      if (error || !data) {
        await supabase.storage.from('materials').remove([imagePath])
        if (error) throw error
        throw new Error('O Supabase não retornou o material criado.')
      }

      this.materials = [...this.materials, data].sort((a, b) => a.name.localeCompare(b.name))
      return data
    },
    async fetchAscentionMaterials() {
      const { data, error } = await supabase
        .from('ascention_materials')
        .select('id,name,rarity')
        .order('name')
        .returns<IAscentionMaterial[]>()

      if (error) throw error

      this.ascention_materials = data ?? []
    },
    async addAscentionMaterial(material: Omit<IAscentionMaterial, 'id'>, image: Blob) {
      const imagePath = `${material.name.replaceAll(' ', '_')}.webp`
      const { error: uploadError } = await supabase.storage
        .from('materials')
        .upload(imagePath, image, { contentType: 'image/webp' })

      if (uploadError) throw uploadError

      const { data, error } = await supabase
        .from('ascention_materials')
        .insert(material)
        .select('id,name,rarity')
        .single()

      if (error || !data) {
        await supabase.storage.from('materials').remove([imagePath])
        if (error) throw error
        throw new Error('O Supabase não retornou o material de ascensão criado.')
      }

      this.ascention_materials = [...this.ascention_materials, data].sort((a, b) => a.name.localeCompare(b.name))
      return data
    }
  }
})
