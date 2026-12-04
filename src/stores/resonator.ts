import { defineStore } from 'pinia'
import IResonator from '@/interfaces/Resonator/IResonator'
import { supabase } from '@/supabase'

export const useResonatorStore = defineStore('resonator_store', {
  state: () => ({
    resonators: [] as IResonator[]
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
    }
  }
})
