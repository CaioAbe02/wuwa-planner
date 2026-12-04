import { MaterialType } from "@/enums/MaterialType"
import IFamilyForgeryMaterial from "@/interfaces/Materials/Forgery/IFamilyForgeryMaterial"

export function addMaterialFromMatrix(necessary_materials: any[], materials: any, i: number, j: number) {
  const existing_material = necessary_materials.find(material => material.id === materials[i][j].id)
  if (existing_material) {
    existing_material.quantity += materials[i][j].quantity
    existing_material.show = true
  }
}

export function getForgedMaterialQuantity(card_inv: any[], material_id: string) {
  return (card_inv.find(material => material.id === material_id)?.forged_quantity)
}

export function getMaterialFileName(material_name: string): string {
  return (material_name.replace(/ /g, '_'))
}

export function isMaterialCompleted(card_inv: any[], material_id: string) {
  const material = card_inv.find(card_material => card_material.id === material_id)

  if (material) {
    if (material.quantity + material.forged_quantity >= material.necessary_quantity) {
      return true
    }
  }
  return false
}

export function getInitialMaterialQuantity(initial_materials: any[], material_id: string) {
  const material = initial_materials.find(material => material.id === material_id)

  if (material) {
    return material.quantity
  }

  return 0
}

export function getInvMaterialQuantity(inv_store: any, card_inv: any[], initial_materials: any[], material_id: string, necessary_quantity: number, material_type: MaterialType) {
  let material

  switch (material_type) {
    case (MaterialType.Ascention):
      material = inv_store.getInvMaterial(material_id, material_type)
      break
    default:
      material = inv_store.getForgedInvMaterial(material_id)
  }

  const card_inv_material = card_inv.find(card_material => card_material.id === material?.id)
  const initial_material = initial_materials.find(initial_material => initial_material.id === material?.id)

  if (material) {
    if (card_inv_material) {
      card_inv_material.quantity += material.quantity
      card_inv_material.necessary_quantity += necessary_quantity

      initial_material.quantity += material.quantity
    }
    else {
      card_inv.push({
        id: material_id,
        quantity: material.quantity,
        necessary_quantity: necessary_quantity,
        forged_quantity: 0,
      })
      initial_materials.push({
        id: material_id,
        quantity: material.quantity,
      })
    }
  }
}

export function forgeMaterial(inv_store: any, card_inv: any[], family_material: IFamilyForgeryMaterial[], materials_to_change: any, material_id: string) {
  const material = inv_store.getForgedInvMaterial(material_id)
  const card_inv_material = card_inv.find(card_material => card_material.id === material?.id)

  if (!material || !card_inv_material) return

  const setRemainingQuantity = (id: string, current_quantity: number, quantity_to_consume: number) => {
    if (!(id in materials_to_change)) materials_to_change[id] = current_quantity
    materials_to_change[id] -= quantity_to_consume
  }

  const direct_quantity = Math.min(material.quantity, card_inv_material.necessary_quantity)
  setRemainingQuantity(material_id, material.quantity, direct_quantity)

  if (material.family_id === null || material.rarity <= 2) return

  const family = family_material.find(candidate => candidate.id === material.family_id)
  if (!family) return

  let remaining_to_forge = Math.max(0, card_inv_material.necessary_quantity - material.quantity)
  if (remaining_to_forge === 0) return

  const family_materials = [family.two_stars, family.three_stars, family.four_stars, family.five_stars]
  const source_materials = family_materials
    .filter(candidate => candidate.rarity < material.rarity)
    .sort((a, b) => b.rarity - a.rarity)

  for (const source of source_materials) {
    if (remaining_to_forge === 0) break

    const source_card_material = card_inv.find(candidate => candidate.id === source.id)
    if (!source_card_material) continue

    const source_surplus = Math.max(0, source_card_material.quantity - source_card_material.necessary_quantity)
    const conversion_rate = 3 ** (material.rarity - source.rarity)
    const forge_count = Math.min(remaining_to_forge, Math.floor(source_surplus / conversion_rate))
    if (forge_count === 0) continue

    const consumed_quantity = forge_count * conversion_rate
    source_card_material.quantity -= consumed_quantity
    card_inv_material.forged_quantity += forge_count
    remaining_to_forge -= forge_count
    setRemainingQuantity(source.id, inv_store.getForgedInvMaterial(source.id)?.quantity ?? source_card_material.quantity + consumed_quantity, consumed_quantity)
  }
}
