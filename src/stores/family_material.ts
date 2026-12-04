import { defineStore } from 'pinia'
import { supabase } from '@/supabase'
import IFamilyForgeryMaterial from '@/interfaces/Materials/Forgery/IFamilyForgeryMaterial'

export const useFamilyMaterialStore = defineStore('family_material', {
  state: () => ({
    families: [] as IFamilyForgeryMaterial[]
  }),
  getters: {
    getFamily(state) {
      return (family_id: string) => {
        const family = state.families.find(family => family.id === family_id)

        if (family) {
          return family
        }
        throw new Error(`Family with ID ${family_id} not found.`)
      }
    }
  },
  actions: {
    async fetchFamilies() {
      const { data, error } = await supabase
        .from('family_material')
        .select(`
          id,name,two_stars_id,three_stars_id,four_stars_id,five_stars_id,
          two_stars:materials!two_stars_id(id,name,rarity,family_id),
          three_stars:materials!three_stars_id(id,name,rarity,family_id),
          four_stars:materials!four_stars_id(id,name,rarity,family_id),
          five_stars:materials!five_stars_id(id,name,rarity,family_id)
        `)
        .returns<IFamilyForgeryMaterial[]>()

      if (error) throw error

      this.families = data ?? []
    },
    async createFamily(name: string, materials: {
      twoStars: { name: string, image: Blob },
      threeStars: { name: string, image: Blob },
      fourStars: { name: string, image: Blob },
      fiveStars: { name: string, image: Blob },
    }) {
      const entries = [materials.twoStars, materials.threeStars, materials.fourStars, materials.fiveStars]
      const imagePaths: string[] = []
      let familyId: string

      try {
        for (const material of entries) {
          const imagePath = `${material.name.replaceAll(' ', '_')}.webp`
          const { error: uploadError } = await supabase.storage
            .from('materials')
            .upload(imagePath, material.image, { contentType: 'image/webp' })

          if (uploadError) throw uploadError
          imagePaths.push(imagePath)
        }

        const { data, error } = await supabase.rpc('create_material_family_with_materials', {
          p_family_name: name,
          p_two_stars_name: materials.twoStars.name,
          p_three_stars_name: materials.threeStars.name,
          p_four_stars_name: materials.fourStars.name,
          p_five_stars_name: materials.fiveStars.name,
        }).returns<string>()

        if (error) throw error
        if (!data) throw new Error('O Supabase não retornou a família criada.')
        familyId = data
      } catch (error) {
        if (imagePaths.length > 0) {
          await supabase.storage.from('materials').remove(imagePaths)
        }
        throw error
      }

      await this.fetchFamilies()
      return familyId
    },
  }
})
