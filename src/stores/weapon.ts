import { defineStore } from 'pinia'
import IWeapon from '@/interfaces/Weapon/IWeapon'
import { supabase } from '@/supabase'

export const useWeaponStore = defineStore('weapon_store', {
  state: () => ({
    weapons: [] as IWeapon[]
  }),
  getters: {
    getWeapon(state) {
      return (weapon_id: string) => {
        const weapon = state.weapons.find((weapon) => weapon.id === weapon_id)

        if (weapon) {
          return weapon
        }
        throw new Error(`Weapon with ID ${weapon_id} not found.`)
      }
    },
  },
  actions: {
    async fetchWeapons() {
      const { data, error } = await supabase
        .from('weapons')
        .select(`
          id,name,type,rarity,
          ascention_family_forgery_material:family_material!ascention_family_forgery_material_id(
            id,name,two_stars_id,three_stars_id,four_stars_id,five_stars_id,
            two_stars:materials!two_stars_id(id,name,rarity,family_id),
            three_stars:materials!three_stars_id(id,name,rarity,family_id),
            four_stars:materials!four_stars_id(id,name,rarity,family_id),
            five_stars:materials!five_stars_id(id,name,rarity,family_id)
          ),
          ascention_family_forgery_material_2:family_material!ascention_family_forgery_material_2_id(
            id,name,two_stars_id,three_stars_id,four_stars_id,five_stars_id,
            two_stars:materials!two_stars_id(id,name,rarity,family_id),
            three_stars:materials!three_stars_id(id,name,rarity,family_id),
            four_stars:materials!four_stars_id(id,name,rarity,family_id),
            five_stars:materials!five_stars_id(id,name,rarity,family_id)
          )
        `)
        .order('name')
        .returns<IWeapon[]>()

      if (error) throw error

      this.weapons = data ?? []
    }
  }
})
