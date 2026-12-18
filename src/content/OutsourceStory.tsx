import paymentStatusCards from '../assets/cases/accounting/payment-status-cards.gif'
import paymentStatusPoster from '../assets/cases/accounting/payment-status-card-poster.webp'
import groupPayment from '../assets/cases/accounting/quarterly-tax-payment.gif'
import groupReview from '../assets/cases/accounting/quarterly-tax-review.webp'
import chatDeadline from '../assets/cases/accounting/chat-deadline-preview.webp'
import flowMap from '../assets/cases/accounting/user-flow-map-preview.webp'

export function OutsourceStory() {
  return <>
    <section className="story-section">
      <h2>Payment instructions got buried in chat</h2>
      <p>Tochka’s personal accounting service had 120 active clients before the redesign. A dedicated accountant kept the books and prepared tax filings. Owners shared documents, reviewed bills, and decided when to pay. Most collaboration happened in a support chat.</p>
      <p>Payment instructions shared the thread with documents, signatures, and other requests. As a deadline approached, owners had to find an earlier message or ask their accountant to send the details again.</p>
      <figure className="accounting-story-image">
        <img src={chatDeadline} loading="lazy" width="1440" height="900" alt="An owner asks for the tax payment details again on the day the bill is due, after exchanging documents with the accountant in the same chat." />
      </figure>
    </section>
    <section className="story-section">
      <h2>My role and the two-month deadline</h2>
      <p>As the senior product designer, I researched recurring client requests, compared accounting services, and turned the findings into job stories. I designed the workspace architecture, built prototypes, moderated usability sessions, and prepared the screens and interaction rules for development.</p>
      <p>We had two months to launch. Another bank was due to join the service, so both accounting teams needed a shared workspace. The architecture also had to accommodate onboarding, bank and marketplace connections, and future requests alongside payments.</p>
    </section>
    <section className="story-section">
      <h2>Finding the owner’s next decision</h2>
      <p>I grouped support requests by what owners wanted to achieve, traced tax calculations through to the payment task, and reviewed comparable services. Two needs kept appearing—checking that everything was up to date and understanding what required the owner’s attention.</p>
      <p>My hypothesis was that bringing prepared payments together would help owners review their accountant’s work in one visit. I explored payment statuses, a single payment list, and category cards, then tested two homepage prototypes to see where owners looked first.</p>
      <figure className="accounting-story-image">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={groupReview} />
          <img src={groupPayment} loading="lazy" width="1440" height="900" alt="Two quarterly tax bills total ₽57,000. The first account has insufficient funds. The owner selects another account and sees the payment confirmation." />
        </picture>
      </figure>
    </section>
    <section className="story-section">
      <h2>What usability testing changed</h2>
      <p>In testing, 12 of 14 participants found how to pay a bill without getting stuck. The familiar payment pattern helped, while the sessions exposed details that needed clearer treatment.</p>
      <ul>
        <li>Owners used the total to decide how much money to leave in their account. I placed it beside the payments and labelled what it covered and when it was needed.</li>
        <li>Owners wanted to settle several bills together. I put “Pay all” inside the group, where they could review exactly which bills it would pay.</li>
        <li>Participants were unsure what the Tasks section was for. They told us they left it to their accountant to keep track of the work, so we removed the Tasks section and the “Create task” button from the first version.</li>
      </ul>
    </section>
    <section className="story-section">
      <h2>One architecture for different tax obligations</h2>
      <p>I mapped the tax types for limited companies and sole proprietors, grouping payments into simplified tax, VAT, and employee obligations. The homepage showed amounts, deadlines, and payment status. Opening a group revealed individual bills, including overdue items alongside payments due later.</p>
      <figure className="accounting-story-image">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={paymentStatusPoster} />
          <img src={paymentStatusCards} loading="lazy" width="1280" height="846" alt="Five payment cards show how the navigator displays due dates, overdue payments, a payment in progress, and grouped payments." />
        </picture>
      </figure>
    </section>
    <section className="story-section">
      <h2>Taking the flow through development</h2>
      <p>I specified what each row opened, which amount and deadline it showed, and how overdue items affected a group’s status. The handoff covered paying an individual bill, settling a group, choosing an account, and handling payment success or failure.</p>
      <p>I also created a skill that mapped Figma frames to steps in the user flow. The team could follow a payment from start to finish and trace the branches when something went wrong.</p>
      <figure className="accounting-story-image">
        <a href="https://www.figma.com/design/GkgjSvgnazNklJKlKwV2PT/?node-id=4059-19806" target="_blank" rel="noopener noreferrer">
          <img src={flowMap} loading="lazy" width="4096" height="1914" alt="Payment flow map connecting Figma screens through access checks, payment statuses, and success or failure branches." />
        </a>
      </figure>
    </section>
    <section className="story-section">
      <h2>Release and early results</h2>
      <p>We released the grouped payment navigator for companies and designed the flows for sole proprietors to follow. In November, after the redesign, the service recorded 433 new connections—94% of the target of 460. Some partner connections were still being reconciled, and delayed activations had yet to appear in the dashboard.</p>
      <p>To evaluate the payment experience after launch, we agreed to track group opens, payment completion, and the share of payment tasks settled through “Pay all”. These measures would connect navigation choices to completed work.</p>
    </section>
  </>
}
