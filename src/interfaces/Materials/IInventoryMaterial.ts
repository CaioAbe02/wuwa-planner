export default interface IMaterial {
  id: string,
  name: string,
  rarity: number,
  quantity: number,
  family_id: string | null,
}