import IResonator from "@/interfaces/Resonator/IResonator"
import IMaterial from "@/interfaces/Materials/INecessaryMaterial"
import { MaterialType } from "@/enums/MaterialType"

export default function ResonatorMaterials(resonator: IResonator): IMaterial[] {
  return [
    {
      ...resonator.resonator_ascention_material,
      quantity: 0,
      show: false,
      type: MaterialType.ResonatorAscention,
    },
    {
      ...resonator.ascention_material,
      quantity: 0,
      show: false,
      family_id: null,
      type: MaterialType.Ascention,
    },
    {
      ...resonator.ascention_family_forgery_material?.two_stars,
      quantity: 0,
      show: false,
      type: MaterialType.WeaponAndSkill,
    },
    {
      ...resonator.ascention_family_forgery_material?.three_stars,
      quantity: 0,
      show: false,
      type: MaterialType.WeaponAndSkill,
    },
    {
      ...resonator.ascention_family_forgery_material?.four_stars,
      quantity: 0,
      show: false,
      type: MaterialType.WeaponAndSkill,
    },
    {
      ...resonator.ascention_family_forgery_material?.five_stars,
      quantity: 0,
      show: false,
      type: MaterialType.WeaponAndSkill,
    },
    {
      ...resonator.forte_family_forgery_material?.two_stars,
      quantity: 0,
      show: false,
      type: MaterialType.WeaponAndSkill,
    },
    {
      ...resonator.forte_family_forgery_material?.three_stars,
      quantity: 0,
      show: false,
      type: MaterialType.WeaponAndSkill,
    },
    {
      ...resonator.forte_family_forgery_material?.four_stars,
      quantity: 0,
      show: false,
      type: MaterialType.WeaponAndSkill,
    },
    {
      ...resonator.forte_family_forgery_material?.five_stars,
      quantity: 0,
      show: false,
      type: MaterialType.WeaponAndSkill,
    },
    {
      ...resonator.skill_upgrade_material,
      quantity: 0,
      show: false,
      type: MaterialType.SkillUpgrade,
    },
  ]
}
