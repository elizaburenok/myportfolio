import { OutsourceStory } from './OutsourceStory'
import type { CoverRegion } from '../design-system/coverFit'
import tochka from '../images/logo/tochka.png'
import edgeColors from './edge-colors.json'
import samokat from '../images/logo/samokat.png'
import sberHealth from '../images/logo/sber.jpg'
import inviteDetailsTexture from '../assets/covers/invite-2-texture.webp'
import outsourceScreen from '../assets/cases/outsource.png'
import dateInviteScreen from '../assets/cases/date-invite.jpg'
import inviteHome from '../assets/cases/date-invite-home.webp'
import inviteFeed from '../assets/cases/date-invite-feed.webp'
import inviteIntro from '../assets/cases/date-invite-intro.webp'
import inviteCards from '../assets/cases/date-invite-cards.webp'
import pulseDashboard from '../assets/cases/pulse-dashboard.jpg'
import pulseDetail from '../assets/cases/pulse-sphere-detail.webp'
import pulseScreen from '../assets/cases/pulse-dark-sphere.jpg'
import hypothesisScreen from '../assets/cases/hypothesis-details-full.jpg'
import accountingScreen from '../assets/covers/drawer.webp'
import accountingSignIn from '../assets/covers/signIn.webp'
import conceptCarPhoto from '../assets/covers/concept-car-photo.webp'
import outsourceCard from '../assets/covers/outsource-card.webp'
import taxSavingsCard from '../assets/covers/tax-savings-card.webp'
import selectedWorkCover from '../assets/covers/selected-work.webp'
import taxSavingsImage from '../assets/cases/tax-savings.png'
import taxSavingsIllustration from '../assets/cases/tax-savings-tasks.png'
import taxSavingsActivation from '../assets/cases/tax-savings-payment.png'
import taxSavingsOffer from '../assets/cases/tax-savings-offer.png'

export const categories = [
  { company: 'Tochka Bank', icon: tochka, href: 'https://tochka.com/' },
  { company: 'SberHealth', icon: sberHealth, href: 'https://sberhealth.ru/' },
  { company: 'Samokat', icon: samokat, href: 'https://samokat.ru/' },
] as const

export interface Project {
  id: string
  title: string
  image: string
  coverRegion?: CoverRegion
  texture?: string
  edge: string
  description?: string
  role?: string
  overview?: { feature: string; goal?: string; result?: string }
  prototypeUrl?: string
  Story?: import('react').ComponentType
  sections?: { title: string; body: string }[]
  gallery?: { image: string; alt: string }[]
}

const images = import.meta.glob('../assets/projects/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const cover = (name: string) => images[`../assets/projects/${name}.svg`]

// Temporary order and titles. Original images and company icons remain in src/images.
export const showcaseProjects: Project[] = [
  { id: 'intro', coverRegion: [.18, .16, .63, .53], title: 'Selected work', image: selectedWorkCover, texture: conceptCarPhoto, edge: '#a19a91' },
  {
    id: 'hypothesis-testing', coverRegion: [.30, .08, .26, .45], title: 'Prototype Hypothesis Testing', image: hypothesisScreen, texture: hypothesisScreen, edge: '#c4bbb5',
    overview: {
      feature: 'A workspace for testing hypotheses with prototypes.',
      goal: 'Use observed behaviour to guide design decisions.',
      result: 'A working tool for sessions, notes, screenshots, and hypothesis comparisons.',
    },
  },
  {
    prototypeUrl: './prototypes/date-invite/index.html',
    id: 'invite', coverRegion: [.39, .13, .22, .39], title: 'Date Invite', image: dateInviteScreen, texture: dateInviteScreen, edge: '#a5a89a',
    overview: {
      feature: 'Save favourite places and send date invitations in a digital envelope.',
    },
    gallery: [
      { image: inviteHome, alt: 'The Telegram builder home screen with the envelope and saved places library' },
      { image: inviteFeed, alt: 'Choosing places from the library to include in an invitation' },
      { image: inviteIntro, alt: 'The opening message a guest sees when they open the envelope' },
      { image: inviteCards, alt: 'Place cards inside the opened invitation, ready for the guest to choose from' },
    ],
  },
  {
    prototypeUrl: './prototypes/tax-savings/index.html',
    id: 'interface-1', coverRegion: [.07, .24, .86, .42], title: 'Tax Savings — Contextual Promotion', image: taxSavingsImage, texture: taxSavingsCard, edge: '#9d98ac',
    gallery: [
      { image: taxSavingsIllustration, alt: 'Tax Savings promotional illustration' },
      { image: taxSavingsActivation, alt: 'Tax Savings activation from the tax payment page' },
      { image: taxSavingsOffer, alt: 'Tax Savings promotional dialog' },
    ],
    overview: {
      feature: 'Tax Savings offers within paid-plan accounting tasks.',
      goal: 'Increase activation without disrupting tax payments.',
      result: 'Offers designed for tasks and completed payments. Activation impact unmeasured.',
    },
    sections: [
      { title: 'Choosing the moment', body: 'Around 8,000 existing paid-plan clients had not activated Tax Savings. Upcoming tasks offered a frequent touchpoint to explain its future value. A second offer appeared after tax payment, protecting completion of the main task.' },
      { title: 'Making automation visible', body: 'Research showed that clients could overlook automatic tax payment. The design clarified when Tax Savings would pay and offered an explicit choice to pay manually. Activation, offer dismissals, and tax payment completion were identified for evaluation.' },
    ],
  },
  {
    prototypeUrl: 'https://outsourcing-henna.vercel.app/home',
    id: 'accounting', coverRegion: [.10, .09, .80, .72], title: 'Outsource — Online Accounting', image: outsourceScreen, texture: outsourceCard, edge: '#9f99b2',
    description: 'An outsourced accounting service for businesses with employees. A personal accountant manages the books and prepares payments. The client sees what is due, when to pay, and what needs their attention.',
    role: 'Senior Product Designer · Tochka Bank',
    overview: {
      feature: 'A shared workspace for business owners and their personal accountants, with payments grouped by tax and payroll obligations.',
      goal: 'Help owners see whether everything is up to date and what needs their attention.',
      result: 'In usability testing, 12 out of 14 participants found how to pay a bill without getting stuck.',
    },
    Story: OutsourceStory,
    gallery: [
      { image: accountingScreen, alt: 'Accounting interface with payment details' },
      { image: accountingSignIn, alt: 'Introduction to the personal accounting service' },
      { image: cover('accounting'), alt: 'An accounting product interface' },
    ],
  },
  { id: 'invite-1', coverRegion: [.36, .36, .28, .23], title: 'Invite · Exploration', image: cover('invite-1'), edge: '#97a7ae' },
  {
    prototypeUrl: './prototypes/accounting-risks/index.html',
    id: 'risks', coverRegion: [.075, .155, .85, .53], title: 'Pulse — Accounting Risks', image: pulseDashboard, texture: pulseDashboard, edge: '#fff',
    overview: {
      feature: 'An accounting dashboard that shows what was checked, what needs attention, and where to act.',
      goal: 'Help business owners answer “Is everything in order?” before a deadline or a gap in their records becomes a problem.',
      result: 'Early analytics recorded a 43% page-click rate across 9,619 Pulse sessions.',
    },
    gallery: [
      { image: pulseScreen, alt: 'Early concept with an animated green sphere, accounting categories below, and upcoming payments on the right' },
      { image: pulseDetail, alt: 'Detail of the concept’s green sphere and its “Everything is in order” status' },
    ],
    sections: [
      { title: 'The question behind the task list', body: 'Tochka’s online accounting service already told owners when to pay or file. The product team estimated that 60–70% of clients completed tasks on time. That told us when people acted. It left a different question open: could an owner look at their accounts and tell whether anything had been missed?' },
      { title: 'My role', body: 'I gathered and researched the risks for the first version, designed the future product architecture, and worked through the system integrations needed to display each risk correctly. I built the interactive testing prototype and prepared the designs for development.' },
      { title: 'Deciding what Pulse could check', body: 'I researched the risks for the first version and mapped each one to the information the service could use. A filing had a due date and a submission status. Income was harder: a missing statement from another bank or a disconnected marketplace could leave money out of the calculation. I designed the path from each signal to an explanation and, where possible, a way to resolve it.' },
      { title: 'Two ways to show accounting health', body: 'In my early concept, an animated green sphere on a black screen gave the owner an immediate answer: everything was in order. Upcoming payments sat alongside it. In the white prototype, I paired an expressive face with individual checks. An owner could see exactly why Pulse was asking for attention, even when everything else looked fine.' },
      { title: 'What we tested', body: 'The prototype tested whether owners understood which checks had been completed and could connect a status to their next action. We explored a short list of priority tasks, a remaining-task count after completion, and accounting status outside the accounting section. We also tested how much detail owners wanted, including those who preferred to pay several bills together. I built scenarios for a healthy account, a warning, and an overdue obligation to make these questions concrete.' },
      { title: 'Making the status trustworthy', body: 'I worked through the rules behind each check. Payments needed to distinguish an approaching deadline, an overdue amount, and an unsuccessful submission. Reporting depended on deadlines and completion. Income and marketplace checks depended on the available transaction data and connections. The architecture linked each status to its source and a relevant action, including support when the owner could not resolve an issue alone.' },
      { title: 'From a warning to the next step', body: 'I designed the dashboard architecture around urgency. An overdue filing rose above routine checks. One outstanding task opened directly. Several payments opened a list with their deadlines. A blocked marketplace connection led to support. For development, I prepared the screen designs and specified how the category order and overall status should change as tasks were resolved.' },
      { title: 'Early results in use', body: 'Pulse reached real users. From 1 November to 7 December 2026, its main page recorded 9,619 sessions and a 43% page-click rate. These early figures gave us a first measure of engagement with the released service and a starting point for evaluating how owners used the risk overview.' },
    ],
  },
  { id: 'invite-2', coverRegion: [.38, .05, .24, .60], title: 'Invite · Details', image: cover('invite-2'), texture: inviteDetailsTexture, edge: '#9ca7a2' },
  { id: 'interface-2', title: 'Interface details', image: cover('interface-2'), edge: '#a8a0ab' },
  { id: 'identity', title: 'Identity', image: cover('identity'), edge: '#9fa79c' },
  { id: 'marketplace', title: 'Marketplace', image: cover('marketplace'), edge: '#9c99ad' },
  { id: 'post', title: 'Post', image: cover('post'), edge: '#9b9ea9' },
  { id: 'taxes', title: 'Tax systems', image: cover('taxes'), edge: '#a4a098' },
]

const galleryTextures = import.meta.glob('../assets/textures/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
for (const project of showcaseProjects) {
  if (project.id !== 'accounting') project.texture ??= galleryTextures[`../assets/textures/${project.id}.webp`]
  project.edge = edgeColors[project.id as keyof typeof edgeColors] ?? project.edge
}

const placeholderImages = import.meta.glob('../assets/placeholders/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const placeholderColors = ['#b9b0d8', '#c4d6b1', '#e9bd9e', '#9cbfcf', '#d8abc1', '#d9d19b']
// Distribute the temporary studies between the existing projects around the ring.
placeholderColors.forEach((edge, index) => {
  showcaseProjects.splice(index * 3 + 2, 0, {
    id: `study-${index + 1}`,
    title: `Study ${String(index + 1).padStart(2, '0')} · Work in progress`,
    image: placeholderImages[`../assets/placeholders/study-${index + 1}.webp`],
    edge,
    description: 'A placeholder for an upcoming project.',
  })
})

export const carouselProjects = showcaseProjects.filter(project => !project.id.startsWith('study-')).slice(0, 4)
