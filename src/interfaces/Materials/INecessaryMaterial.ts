import { MaterialType } from "@/enums/MaterialType"

export default interface IMaterial {
  id: string,
  name: string,
  rarity: number,
  quantity: number,
  show: boolean,
  family_id: string | null,
  type: MaterialType,
}