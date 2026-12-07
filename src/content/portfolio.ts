import introImage from '../images/intro.svg'
import invite from '../images/invite.svg'
import image1 from '../images/image 1.svg'
import invite1 from '../images/invite-1.svg'
import risks from '../images/risks.svg'
import invite2 from '../images/invite-2.svg'
import image4 from '../images/image 4.svg'
import logo from '../images/logo.svg'
import mp from '../images/mp.svg'
import accounting from '../images/Картинка 1.svg'
import post from '../images/post.svg'
import sno from '../images/sno.svg'
import tochkaLogo from '../images/logo/tochka.png'
import samokatLogo from '../images/logo/samokat.png'
import sberLogo from '../images/logo/sber.jpg'
import type { PortfolioCard } from '../design-system/CardStack'
import type { SectionData } from '../design-system/IndexSection'

// Preview copy from Desktop - 9. Add href only when a destination is confirmed.
export const intro = {
  title: 'AI DESIGN LEAD | TOCHKA BANK',
  description: 'Help design team to transform to AI journey',
}
const sampleEntries = [
  { label: 'dreams@com.true', detail: 'savings' },
  { label: 'invite', detail: 'social app' },
  { label: 'save studio', detail: 'collection tool' },
  { label: 'cowry appp', detail: 'fintech' },
]
export const projects: SectionData = { title: 'Projects', entries: [] }
export const experience: SectionData = {
  title: 'Experience',
  entries: [
    { label: 'Currently', detail: 'Tochka Bank', logos: [tochkaLogo] },
    { label: 'Ex', detail: 'Samokat; SberHealth', logos: [samokatLogo, sberLogo] },
  ],
}
export const publications: SectionData = { title: 'Public', entries: [...sampleEntries] }
export const personal: SectionData = { title: 'Personal', entries: [...sampleEntries] }
export const contacts: SectionData = {
  title: 'Links',
  entries: ['CV', 'LinkedIn', 'Substack', 'Are.na'].map(label => ({ label, detail: 'are.na/eliza-burenok' })),
}
export const cards: PortfolioCard[] = [
  { title: 'Intro', image: introImage, angle: 4.1 },
  { title: 'Invite', image: invite, angle: 4.74 },
  { title: 'Image 1', image: image1, angle: -3.1 },
  { title: 'Invite 1', image: invite1, angle: 2.9 },
  { title: 'Risks', image: risks, angle: -4.1 },
  { title: 'Invite 2', image: invite2, angle: -2.8 },
  { title: 'Image 4', image: image4, angle: 1.8 },
  { title: 'Logo', image: logo, angle: -2.49 },
  { title: 'MP', image: mp, angle: 4.1 },
  { title: 'Картинка 1', image: accounting, angle: 4.74 },
  { title: 'Post', image: post, angle: -3.1 },
  { title: 'SNO', image: sno, angle: 2.9 },
]
