import sharp from 'sharp'
import { stat } from 'node:fs/promises'

const images = [
  ['src/assets/covers/outsource-cover.svg', 'src/assets/covers/outsource-cover.webp', 1600],
  ['src/assets/covers/hypothesis-testing-cover.svg', 'src/assets/covers/hypothesis-testing-cover.webp', 1600],
  ['src/assets/covers/clients-risks-cover.svg', 'src/assets/covers/clients-risks-cover.webp', 1600],
  ['src/assets/covers/money-savings-cover.svg', 'src/assets/covers/money-savings-cover.webp', 1600],
  ['src/assets/cases/accounting/tax-flow-retina-poster.webp', 'src/assets/cases/accounting/payment-preview.webp', 1600],
  ['src/assets/cases/accounting/chat-deadline.webp', 'src/assets/cases/accounting/chat-deadline-preview.webp', 1600],
  ['src/assets/cases/accounting/homepage-prototype.png', 'src/assets/cases/accounting/homepage-prototype-preview.webp', 1600],
  ['src/assets/cases/accounting/tested-grid.webp', 'src/assets/cases/accounting/tested-grid-preview.webp', 1600],
  ['src/assets/cases/accounting/month-end-total.png', 'src/assets/cases/accounting/month-end-total-preview.webp', 1600],
  ['src/assets/cases/accounting/simplified-tax-group.webp', 'src/assets/cases/accounting/simplified-tax-group-preview.webp', 1600],
  ['src/assets/cases/accounting/tax-contributions-group.webp', 'src/assets/cases/accounting/tax-contributions-group-preview.webp', 1600],
  ['src/assets/cases/accounting/user-flow-map.png', 'src/assets/cases/accounting/user-flow-map-preview.webp', 2000],
]
for (const [source, destination, width] of images) {
  // These supplied SVGs contain embedded PNG strings larger than the XML text limit.
  await sharp(source, { unlimited: source.endsWith('.svg') })
    .resize({ width, withoutEnlargement: true }).webp({ quality: 88 }).toFile(destination)
  console.log(`${destination}: ${(await stat(source)).size} → ${(await stat(destination)).size} bytes`)
}

const animations = [
  ['src/assets/cases/accounting/tax-flow-retina.webp', 'src/assets/cases/accounting/payment-flow.webp', 1280],
  ['src/assets/cases/pulse-sphere-loop.gif', 'src/assets/cases/pulse-sphere-loop.webp', 1000],
]
for (const [source, destination, width] of animations) {
  // The known source animation stacks 61 retina frames above Sharp's default
  // total pixel limit. Resize every frame while retaining its timing and loop.
  await sharp(source, { animated: true, limitInputPixels: false })
    .resize({ width, withoutEnlargement: true }).webp({ quality: 85, effort: 4 }).toFile(destination)
  console.log(`${destination}: ${(await stat(source)).size} → ${(await stat(destination)).size} bytes`)
}
