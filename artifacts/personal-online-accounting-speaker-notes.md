# Personal online accounting · Speaker notes

**Interview version · 23 slides · Allow about 10 minutes.** Use bold lines as rehearsal prompts. Italics include cues for presenting the interactive slides.

## 1 · Personal online accounting

**The accountant could prepare the payment. Only the owner could decide when to pay.** At Tochka Bank, that handoff happened in chat. As a tax deadline approached, owners would go back to their accountant to ask how much they owed and how the amount had been calculated. I designed the part of the service that helped them see what was ready and what needed their attention.

## 2 · Hi, I’m Eliza Burenok.

I’m Eliza, a senior product designer with six years of experience. Before this project, I designed self-service accounting at Tochka. I knew how people worked through their own taxes. **Joining a team that offered a personal accountant changed the first question I needed to ask.** How much of that work did these clients actually want to see?

## 3 · Tochka Bank serves more than 700,000 business clients

Tochka is a Russian bank serving more than 700,000 business clients. They use its services for business accounts, payments and online accounting. **My project focused on owners who had chosen a dedicated accountant.**

## 4 · Final design

*Follow the looping animation.* Follow the owner from the simplified-tax row into the group drawer, then onto the payment page. **In the final design, owners could review the bills and choose whether to pay one or the whole group.**

## 5 · A personal accountant for each business

A dedicated accountant keeps the books and prepares tax filings. The owner shares documents, reviews the bills and decides when to pay.

## 6 · The service ran through a chat with a personal accountant

*Let the chat animation play.* **120 active clients, mostly founders and senior executives, used the personal accounting plan.** They hired an accountant to handle the books and prepare their taxes.

## 7 · Accountants managed client work in Knopka

*Click through the task list, tax forecast, reporting calendar and submitted reports.* On the accountant’s side, Knopka kept each client’s tasks in one place. Accountants worked through those tasks and compiled the documents they received from the tax authority.

## 8 · Payment instructions got buried in chat

*Click once for each point. On the third click, point to the owner’s last message.*

**Picture the Friday search for a tax bill.** The amount and deadline sat in the same conversation as documents and signature requests. Owners had to scroll back or ask the accountant again.

## 9 · We had only two months to launch the workspace

At kickoff, the team, business sponsor and I agreed on the goal for the next month. We had a near-term reason to act. A planned bank integration meant two accounting teams would need to work on the same platform. We wanted to make today’s setup and payment flows easier to follow and leave room for more requests later. **The structure had to work for the next team and the next workflow, too.** We had only two months to launch it.

## 10 · From the homepage to the full task list

*Switch from Main page to Task list.* The homepage showed three tasks. “Show all” opened a list where a tax payment could sit beside a return to file or a notice to send.

## 11 · What still fell to the owner?

I reviewed recurring requests to accountants and grouped them by what the owner was trying to get done. I also traced how a calculation became a payment task and compared how other accounting products presented obligations. **Owners wanted to know what had already been taken care of and when they needed to step in.** Those became the starting point for the workspace.

## 12 · Tested homepage variations

This version put overdue payments first.

*Advance to Payment list.* Here, owners could scan the due dates.

*Advance to Category cards.* This version grouped work by category.

## 13 · My hypothesis

**What did owners come back to check?** Even after the accountant had finished the work, owners asked what was ready. That led me to test whether a grouped overview would help them review the prepared bills.

## 14 · Where would an owner look first?

*Start on Payment list.* Point to the overdue employee payment and the monthly total beside the list. *Switch to Category cards.* Ask where an owner would look first to find a bill that needs attention.

## 15 · How much should I keep in my account?

**Point to the month-end total.** Participant 5 wanted to remember how much to reserve. Participant 1 missed the amount in the header. The prototype shows ₽136,250 to set aside for taxes and contributions.

## 16 · Show which bills “Pay all” settles

**Point to both quarterly bills and their total.** The owner can check the ₽18,400 and ₽42,600 payments before settling ₽61,000 with “Pay all”.

<!-- Hidden slide
## 17 · Give every payment row the same first step

*Switch between One bill and Five bills.* The prototype opened two different destinations. **We chose a consistent first step.** Every row opens its group before the owner chooses a payment.
-->

## 17 · Payment groups

*Drag the divider to compare the two drawers.* I mapped the tax types for both limited companies and sole proprietors. The simplified-tax group holds two quarterly bills. In the other drawer, property and vehicle taxes are overdue, while the fixed contribution is due later. The homepage flags two overdue payments, and the drawer shows which two.

## 18 · I specified how each payment scenario should work

**I prepared the scenarios and component specifications for development.** Walk through two routes from Employees: paying one overdue contribution or settling the group with Pay all. Then explain one rule a screenshot alone wouldn’t convey: how a row labels two overdue items inside a group of five.

## 19 · A map of the payment flow

I created a skill that maps every Figma frame to a step in the user flow. The team could follow a successful payment across the file or trace the branch where a payment failed.

## 20 · Group opens, completed payments and use of “Pay all”

**We agreed to measure three things after launch.** CTR tells us how often showing the navigator led to a click. Completion tells us what share of owners who entered the payment flow completed a payment. For Pay all, count the tasks it settled as a share of all closed payment tasks. One group payment can close several tasks.

*Move from the measurement plan to the available results.*

## 21 · Results

**Start with the 120 clients already active before the redesign.** Then point to the 433 new service connections recorded in November after release.

## 22 · I helped the team decide what to build

**I organized the work around three steps.** I used requests and job stories to define the owner’s decision with the team. I compared market patterns and prototyped alternatives. Then I moderated tests, refined the status rules and took the designs through handoff.

## 23 · The payment workspace

The homepage brings tax bills and employee payments together. An owner can see what’s due, check a VAT installment and choose the account to pay from. The figure at the bottom shows 311 new business clients.

*Pause for questions.*
