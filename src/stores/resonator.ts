import { defineStore } from 'pinia'
import IResonator from '@/interfaces/Resonator/IResonator'
import IStatBonus from '@/interfaces/Forte/IStatBonus'
import { supabase } from '@/supabase'

export type INewResonator = {
  name: string,
  rarity: number,
  element: string,
  resonator_ascention_material_id: string,
  ascention_material_id: string,
  ascention_family_forgery_material_id: string,
  forte_family_forgery_material_id: string,
  skill_upgrade_material_id: string,
  inherent_skills: string[],
  stats_bonus: IStatBonus[],
}

type IResonatorImages = {
  icon: Blob,
  inherentSkill0: Blob,
  inherentSkill1: Blob,
}

export const useResonatorStore = defineStore('resonator_store', {
  state: () => ({
    resonators: [] as IResonator[],
  }),
  getters: {
    getResonator(state) {
      return (resonator_id: string) => {
        const resonator = state.resonators.find((resonator) => resonator.id === resonator_id)

        if (resonator) {
          return resonator
        }

        throw new Error(`Resonator with ID ${resonator_id} not found.`)
      }
    },
  },
  actions: {
    async fetchResonators() {
      const { data, error } = await supabase
        .from('resonators_view')
        .select('id,name,rarity,element,resonator_ascention_material,ascention_material,ascention_family_forgery_material,forte_family_forgery_material,skill_upgrade_material,inherent_skills,stats_bonus')
        .order('name')
        .returns<IResonator[]>()

      if (error) throw error

      this.resonators = data ?? []
    },
    async addResonator(resonator: INewResonator, images: IResonatorImages) {
      const folder = resonator.name
      const imagePaths = [
        `${folder}/icon.webp`,
        `${folder}/inherent_skill_0.webp`,
        `${folder}/inherent_skill_1.webp`,
      ]
      const imageBlobs = [images.icon, images.inherentSkill0, images.inherentSkill1]
      const uploadedPaths: string[] = []

      try {
        for (const [index, image] of imageBlobs.entries()) {
          const { error } = await supabase.storage
            .from('resonators')
            .upload(imagePaths[index], image, { contentType: 'image/webp' })

          if (error) throw error
          uploadedPaths.push(imagePaths[index])
        }

        const { error } = await supabase.from('resonators').insert(resonator)
        if (error) throw error
      } catch (error) {
        if (uploadedPaths.length > 0) {
          await supabase.storage.from('resonators').remove(uploadedPaths)
        }
        throw error
      }

      await this.fetchResonators()
    }
  }
})
