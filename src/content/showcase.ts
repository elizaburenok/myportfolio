import hypothesisMobileCover from '../assets/covers/hypothesis-mobile.webp'
import savingsMobileCover from '../assets/covers/savings-mobile.webp'
import risksMobileCover from '../assets/covers/risks-mobile.webp'
import accountingMobileCover from '../assets/covers/accounting-mobile.webp'
import { OutsourceStory } from './OutsourceStory'
import type { CoverRegion } from '../design-system/coverFit'
import tochka from '../images/logo/tochka.png'
import edgeColors from './edge-colors.json'
import samokat from '../images/logo/samokat.png'
import sberHealth from '../images/logo/sber.jpg'
import inviteDetailsTexture from '../assets/covers/invite-2-texture.webp'
import accountingPaymentPreview from '../assets/cases/accounting/payment-preview.webp'
import accountingPaymentFlow from '../assets/cases/accounting/payment-flow.webp'
import outsourceCover from '../assets/covers/outsource-cover.webp'
import dateInviteScreen from '../assets/cases/date-invite.jpg'
import inviteHome from '../assets/cases/date-invite-home.webp'
import inviteFeed from '../assets/cases/date-invite-feed.webp'
import inviteIntro from '../assets/cases/date-invite-intro.webp'
import inviteCards from '../assets/cases/date-invite-cards.webp'
import pulseDashboard from '../assets/cases/pulse-dashboard.jpg'
import clientsRisksCover from '../assets/covers/clients-risks-cover.webp'
import pulseScreen from '../assets/covers/pulse-risks-en.jpg'
import pulseSphereLoop from '../assets/cases/pulse-sphere-loop.webp'
import risksEntryBank from '../assets/cases/risks/entry-bank.webp'
import risksEntryAccounting from '../assets/cases/risks/entry-accounting.webp'
import risksStateClear from '../assets/cases/risks/state-clear.webp'
import risksStateAttention from '../assets/cases/risks/state-attention.webp'
import risksStateRisk from '../assets/cases/risks/state-risk.webp'
import risksDesignApproaches from '../assets/cases/risks/design-approaches.webp'
import type { CaseImage } from '../design-system/CaseImageSwitcher'
import hypothesisHome from '../assets/cases/hypothesis/home.webp'
import hypothesisProjectDetails from '../assets/cases/hypothesis/project-details.webp'
import hypothesisCover from '../assets/covers/hypothesis-testing-cover.webp'
import conceptCarPhoto from '../assets/covers/concept-car-photo.webp'
import outsourceCard from '../assets/covers/outsource-card.webp'
import taxSavingsCard from '../assets/covers/tax-savings-card.webp'
import moneySavingsCover from '../assets/covers/money-savings-cover.webp'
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
  status?: 'in-progress'
  image: string
  animatedPreview?: string
  mobileCardImage?: string
  cardImage?: string
  coverRegion?: CoverRegion
  texture?: string
  edge: string
  description?: string
  role?: string
  overview?: { feature: string; goal?: string; result?: string }
  prototypeUrl?: string
  hideCasePagePrototype?: boolean
  prototypeLabel?: string
  Story?: import('react').ComponentType
  sections?: { title: string; body: string | string[]; image?: string; imageAlt?: string; views?: CaseImage[]; viewsBeforeBody?: boolean }[]
  gallery?: { image: string; alt: string }[]
}

const images = import.meta.glob('../assets/projects/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const cover = (name: string) => images[`../assets/projects/${name}.svg`]

// Temporary order and titles. Original images and company icons remain in src/images.
export const showcaseProjects: Project[] = [
  { id: 'intro', coverRegion: [.18, .16, .63, .53], title: 'Selected work', image: selectedWorkCover, texture: conceptCarPhoto, edge: '#a19a91' },
  {
    id: 'hypothesis-testing', coverRegion: [.30, .08, .26, .45], title: 'Prototype Hypothesis Testing', image: hypothesisHome, cardImage: hypothesisCover, mobileCardImage: hypothesisMobileCover, texture: hypothesisHome, edge: '#c4bbb5',
    prototypeUrl: 'https://elizaburenok.github.io/hypothesis-testing-demo/',
    prototypeLabel: 'Try moderator prototype',
    overview: {
      feature: 'A workspace for moderated prototype testing.',
      goal: 'Keep hypotheses, observations, and results together.',
      result: 'A working local pilot for sessions and evidence review.',
    },
    sections: [
      { title: 'From a prototype to a research session', body: 'I built a workspace around the questions a researcher wants to test. Each project brings together a prototype link, a participant task, and a set of hypotheses. Researchers can organize projects into folders and return to the sessions and evidence collected for each one.' },
      { title: 'A concrete question to test', body: 'The accounting pilot asked where an owner would first go to request a document from their accountant. Would they choose the Create task button, open the chat, or use another route? The participant received a task to complete, while the moderator kept the hypothesis and observations alongside the session.' },
      {
        title: 'Supporting the moderator during the task',
        body: 'The moderator starts a named session, shares its prototype link, and records observations against the relevant hypothesis and action. The integrated accounting prototype records marked actions and screen states automatically. Other prototype links support manual action logging. A preview of the starting screen helps the moderator stay oriented, and connection status shows when the integrated prototype is ready to record.',
        image: hypothesisProjectDetails,
        imageAlt: 'A Date Invitation research project with the participant task and a results matrix comparing hypotheses across sessions',
      },
      { title: 'Keeping conclusions connected to evidence', body: 'After the task, the researcher reviews the participant’s path, adds notes and screenshots to actions or hypotheses, and assesses each hypothesis. Participant background is stored separately from action notes. The project view brings session results together so researchers can compare observations across participants and revisit the evidence behind a conclusion.' },
      { title: 'A working local pilot', body: 'The implemented flow covers project setup, session launch, observations, hypothesis assessment, and review. Results persist between server restarts, and a project export includes sessions, actions, notes, and screenshots in JSON. The pilot runs locally, with automatic action recording available for the integrated accounting prototype. It provides a practical foundation for testing the research workflow and refining it through use.' },
    ],
  },
  {
    prototypeUrl: './prototypes/date-invite/index.html',
    id: 'invite', coverRegion: [.39, .13, .22, .39], title: 'Date Invite', image: dateInviteScreen, texture: dateInviteScreen, edge: '#a5a89a',
    overview: {
      feature: 'Send saved places as invitations in a digital envelope.',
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
    id: 'interface-1', coverRegion: [.07, .24, .86, .42], title: 'Money savings', status: 'in-progress', image: taxSavingsImage, cardImage: moneySavingsCover, mobileCardImage: savingsMobileCover, texture: taxSavingsCard, edge: '#9d98ac',
    gallery: [
      { image: taxSavingsIllustration, alt: 'Tax Savings promotional illustration' },
      { image: taxSavingsActivation, alt: 'Tax Savings activation from the tax payment page' },
      { image: taxSavingsOffer, alt: 'Tax Savings promotional dialog' },
    ],
    overview: {
      feature: 'Tax Savings offers within paid-plan tasks.',
      goal: 'Increase activation without interrupting payments.',
      result: 'Offers for tasks and paid bills. Activation impact unmeasured.',
    },
    sections: [
      { title: 'Choosing the moment', body: 'Around 8,000 existing paid-plan clients had not activated Tax Savings. Upcoming tasks offered a frequent touchpoint to explain its future value. A second offer appeared after tax payment, protecting completion of the main task.' },
      { title: 'Making automation visible', body: 'Research showed that clients could overlook automatic tax payment. The design clarified when Tax Savings would pay and offered an explicit choice to pay manually. Activation, offer dismissals, and tax payment completion were identified for evaluation.' },
    ],
  },
  {
    prototypeUrl: 'https://elizaburenok.github.io/Outsourcing/home',
    id: 'accounting', coverRegion: [.10, .09, .80, .72], title: 'Personal online accounting', image: accountingPaymentPreview, animatedPreview: accountingPaymentFlow, cardImage: outsourceCover, mobileCardImage: accountingMobileCover, texture: outsourceCard, edge: '#9f99b2',
    description: 'An outsourced accounting service for businesses with employees. A personal accountant manages the books and prepares payments. The client sees what is due, when to pay, and what needs their attention.',
    role: 'Senior Product Designer · Tochka Bank',
    overview: {
      feature: 'A shared workspace for owners and accountants to manage payments.',
      goal: 'Reduce requests to accountants by letting business owners pay their taxes themselves.',
      result: '433 new service connections in November, 94% of target.',
    },
    Story: OutsourceStory,
  },
  { id: 'invite-1', coverRegion: [.36, .36, .28, .23], title: 'Invite · Exploration', image: cover('invite-1'), edge: '#97a7ae' },
  {
    prototypeUrl: './prototypes/accounting-risks/index.html#/risks',
    hideCasePagePrototype: true,
    id: 'risks', coverRegion: [.075, .155, .85, .53], title: "Clients' risks", image: pulseScreen, cardImage: clientsRisksCover, mobileCardImage: risksMobileCover, texture: pulseScreen, edge: '#fff',
    animatedPreview: pulseSphereLoop,
    overview: {
      feature: 'A dashboard of accounting checks, risks, and next steps.',
      goal: 'Help owners spot issues before deadlines and reduce support requests.',
      result: '43% page-click rate across 9,619 sessions in early use.',
    },
    sections: [
      { title: 'The question behind the task list', body: 'Tochka’s online accounting service already told owners when to pay or file. The product team estimated that 60–70% of clients completed tasks on time, yet support kept receiving the same question: “Is my accounting in order?” Completing tasks did not give owners a clear picture of their accounting health. We wanted them to see whether anything had been missed without having to ask support.' },
      { title: 'My role and risk prioritization', body: 'I brought together the risk information available from different services and systems, then prioritized checks for the first version by technical feasibility and integration speed. I mapped each risk to its data source and worked through the integrations needed to display it correctly. Filing checks could use deadlines and submission status. Income checks also depended on statements from other banks and marketplace connections. I designed the product architecture and the path from each signal to an explanation and action, built the interactive testing prototype, and prepared the designs for development.' },
      {
        title: 'Exploring different design approaches',
        body: 'I explored several ways to communicate accounting health, from expressive faces with individual checks to an animated sphere. The sphere concept paired an overall status with detailed checks and a payment timeline. We agreed to implement the animated sphere in a later iteration.',
        image: risksDesignApproaches,
        imageAlt: 'Alternative accounting health concept with yellow and green spheres, individual checks, and a payment timeline',
      },
      {
        title: 'Entry points',
        body: 'I explored two entry points: a widget on the bank homepage and a status above tasks in the accounting overview. Testing showed that accounting health conflicted with the existing accounting tasks. We planned a future iteration to reshape accounting tasks and clarify how they work together with the health overview.',
        views: [
          { label: 'Bank homepage', image: risksEntryBank, alt: 'Bank homepage with an Accounting health widget in the right sidebar' },
          { label: 'Accounting overview', image: risksEntryAccounting, alt: 'Online accounting overview with accounting health above tasks and government correspondence' },
        ],
      },
      { title: 'What we tested', body: 'We tested the prototype with 12 respondents to understand whether owners knew which checks had been completed and could connect a status to their next action. We explored a short list of priority tasks, a remaining-task count after completion, and accounting status outside the accounting section. We also tested how much detail owners wanted, including those who preferred to pay several bills together. I built scenarios for a healthy account, a warning, and an overdue obligation to make these questions concrete.' },
      {
        title: 'Final result',
        viewsBeforeBody: true,
        body: [
          'The dashboard’s overall message reflects urgency, while each check keeps its own status. I defined the rules behind those checks: payments distinguish approaching deadlines, overdue amounts, and failed submissions. Reporting depends on deadlines and completion. Income and marketplace checks depend on available transaction data and connections. Each status links to its source and a relevant action. A side panel explains issues in more detail, with a route to support when the owner cannot resolve them alone.',
          'Pulse reached real users. From 1 November to 7 December 2026, its main page recorded 9,619 sessions and a 43% page-click rate. These early figures gave us a first measure of engagement with the released service and a starting point for evaluating how owners used the risk overview.',
          'We plan further iterations of Pulse, adding new risk checks to address users’ requests and cover more of their accounting needs.',
        ],
        views: [
          { label: 'All on track', image: risksStateClear, alt: 'Accounting health in a green All on track state with individual checks below' },
          { label: 'Needs attention', image: risksStateAttention, alt: 'Yellow Needs attention state with an income warning and a tax regime explanation in a side panel' },
          { label: 'High risk', image: risksStateRisk, alt: 'Red High risk state with an overdue tax payment highlighted among the checks' },
        ],
      },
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
