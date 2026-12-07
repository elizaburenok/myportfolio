import sharp from 'sharp'
import { mkdir, readFile, stat } from 'node:fs/promises'

const covers = [
  ['src/images/selected-work.png', 'src/assets/covers/selected-work.webp'],
  ['src/images/intro.png', 'src/assets/covers/intro.webp'],
  ['src/images/invite.png', 'src/assets/covers/invite.webp'],
  ['src/images/image 1.png', 'src/assets/covers/interface-1.webp'],
  ['src/assets/covers/invite-2-texture.svg', 'src/assets/covers/invite-2-texture.webp'],
]

await mkdir('src/assets/covers', { recursive: true })
for (const [source, destination] of covers) {
  let input = await readFile(source)
  if (source.endsWith('.svg')) {
    // The SVG rasterizer needs PNG for embedded WebP images.
    let svg = input.toString()
    for (const match of [...svg.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)]) {
      const png = await sharp(Buffer.from(match[1], 'base64')).png().toBuffer()
      svg = svg.replace(match[0], `data:image/png;base64,${png.toString('base64')}`)
    }
    input = Buffer.from(svg)
  }
  // Preserve the current dimensions and crop; only change the encoding.
  const result = await sharp(input).webp({ quality: 95, smartSubsample: true }).toFile(destination)
  const original = await stat(source)
  console.log(`${destination}: ${original.size} → ${result.size} bytes`)
}
