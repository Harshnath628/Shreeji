// Shrinks a photo straight off the phone to something a browser can store
// and a product card can use, without needing a server.
export function fileToImage(file, max = 1000, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Not an image'))
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read that file'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Could not open that image'))
      img.onload = () => {
        const side = Math.min(img.width, img.height)      // square centre crop
        const sx = (img.width - side) / 2
        const sy = (img.height - side) / 2
        const size = Math.min(side, max)
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = size
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
