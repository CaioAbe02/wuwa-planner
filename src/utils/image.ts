export async function convertImageToWebp(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('O arquivo selecionado não é uma imagem válida.')

  const image = await createImageBitmap(file)
  const maxDimension = 512
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))

  const context = canvas.getContext('2d')
  if (!context) {
    image.close()
    throw new Error('Não foi possível processar a imagem selecionada.')
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.9))
  if (!blob || blob.type !== 'image/webp') throw new Error('Não foi possível converter a imagem para WebP.')

  return blob
}
