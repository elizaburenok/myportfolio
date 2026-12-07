export function OutsourceStory() {
  return <>
    <section className="story-section">
      <h3>Context</h3>
      <p>Tochka offered businesses with up to 130 employees and ₽490 million in revenue a personal accountant to keep their books and prepare payments. <strong>Almost all collaboration happened in a support chat.</strong></p>
      <ul>
        <li><strong>Setup lacked visibility.</strong> Owners connected their other banks and marketplaces to provide income data. Their accountant couldn’t see which connections were ready.</li>
        <li><strong>Complex requests lived in chat.</strong> Getting an electronic signature involved choosing a type, completing an application, and waiting for approval.</li>
        <li><strong>The service needed to scale.</strong> A planned integration with another major bank required a reliable platform for both accounting teams.</li>
      </ul>
    </section>
    <section className="story-section">
      <h3>Design challenges</h3>
      <h4>Understanding when the owner needed to step in</h4>
      <p>I brought experience in self-service accounting to an established service team, supported by engineers responsible for accounting and tax calculations. Designing for larger businesses that delegated this work raised a new question. <em>Once the accountant takes over, what still lands on the owner’s desk?</em></p>
      <p>I compared sole proprietors and limited liability companies, studied recurring requests to accountants, and grouped them into two jobs. Owners wanted to <strong>confirm everything was up to date</strong> and <strong>know what needed their attention</strong>.</p>
      <p>I investigated client difficulties, reviewed comparable products, built a concept, and ran usability sessions. I established regular user research and agreed with my manager to collect data after release. Then I translated the findings into a delivery backlog for the team and myself.</p>
      <h4>Building one architecture for two client profiles</h4>
      <p>A tight timeline meant designing for sole proprietors and companies in parallel. I built a shared architecture around <em>Have I made every payment that’s due?</em> Amounts, deadlines, and payment status formed a consistent structure that accommodated both an individual owner’s taxes and an employer’s payroll obligations.</p>
    </section>
    <section className="story-section">
      <h3>The decision I’m most proud of</h3>
      <p>The bank’s established task list prompted clients to pay taxes or submit reports. My research showed that owners expected their accountant to close those tasks. I designed a payments view around the actions owners still needed to take.</p>
      <p>I grouped payments into <strong>simplified tax (УСН), VAT, and employee-related payments</strong>. I broke tasks into individual payments and defined their statuses and display rules, keeping current and overdue payments easy to find. Each payment opened into its details.</p>
      <p>Product managers who had tested similar layouts elsewhere were skeptical. I pushed to test with our own clients. <strong>12 of 14 participants found how to pay a bill without getting stuck.</strong> They also found the experience familiar from their self-service product.</p>
      <p>The results showed our team the value of testing established patterns against the needs of the people using this service.</p>
    </section>
  </>
}
