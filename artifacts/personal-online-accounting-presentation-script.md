# Personal online accounting · Ten-minute interview story

*Use the slide titles to find your place. Only the paragraphs are spoken. The timing includes pauses to compare the prototype screens.*

## 1 · Personal online accounting

*0:00–0:30*

One owner in our research saw an overdue payment and told us the first thing he’d do was call his accountant. I can see why. If I thought someone was already looking after my taxes, I’d want to know what had happened, too. That reaction explains a lot about the payment screen I’m going to show you.

## 2 · Hi, I’m Eliza Burenok.

*0:30–1:00*

I’m Eliza. When I joined this team, I’d already spent time designing tools for people who did their own bookkeeping. That helped me follow the conversations about taxes. It also gave me a habit I had to question. I was used to assuming the person looking at the screen wanted to work through the details.

## 3 · Tochka Bank serves more than 700,000 business clients

*1:00–1:10*

Tochka serves more than 700,000 business clients. They use the bank to receive payments, pay suppliers and manage their accounts.

## 4 · Final design

*1:10–1:35*

*The animation loops. When the drawer opens, point out the quarterly bill.*

I showed the team the route an owner could take. Open simplified tax and you see what the accountant has prepared. Open the quarterly bill and you can check the amount and the account it’ll come from before you pay. In the final design, the group was always the first stop. If all the bills were ready to pay, the owner could settle them together from that same list.

## 5 · A personal accountant for each business

*1:35–1:45*

A dedicated accountant keeps the books and prepares tax filings. The owner shares documents, reviews the bills and decides when to pay.

## 6 · The service ran through a chat with a personal accountant

*1:45–1:57*

*Let the chat animation play.* 120 clients used this service, mostly people running companies. They had a particular accountant they could message. That relationship mattered. You knew who to ask when something about your business changed.

## 7 · Accountants managed client work in Knopka

*1:57–2:05*

*Click through the task list, tax forecast, reporting calendar and submitted reports.* On the accountant’s side, Knopka kept each client’s tasks in one place. Accountants worked through those tasks and compiled the documents they received from the tax authority.

## 8 · Payment instructions got buried in chat

*2:05–2:25*

*Click once for each point. On the third click, point to the owner’s last message.*

Imagine it’s Friday and you’re looking for the amount you need to pay. Since your accountant sent it, you’ve exchanged documents and arranged a signature in that same chat. Now the deadline is coming up. Do you scroll back through the thread, or ask your accountant to send it again?

## 9 · We had only two months to launch the workspace

*2:25–3:10*

We wanted owners to see what was ready to pay without searching that thread. Another bank was due to join us. If each accounting team had to explain the next step to every client in chat, we’d carry the same problem into the integration. We also wanted a place for new kinds of requests as the service grew. We had only two months to launch it.

## 10 · From the homepage to the full task list

*3:10–3:25*

*Switch from Main page to Task list.* The homepage showed three tasks. “Show all” opened a list where a tax payment could sit beside a return to file or a notice to send.

## 11 · What still fell to the owner?

*3:25–4:00*

I started with the support chats. A request to explain a calculation sounds quite different from a question about a missed deadline. In both, the owner might be trying to establish whether anyone was waiting for them. I grouped the requests that way, traced a bill through our system, and looked at how other services handled similar questions.

## 12 · Tested homepage variations

*4:00–4:10*

This version put overdue payments first.

*Advance to Payment list.* Here, owners could scan the due dates.

*Advance to Category cards.* This version grouped work by category.

## 13 · My hypothesis

*4:10–4:35*

What struck me in those chats was that the accountant could have finished a piece of work and the owner would still have a question. What’s ready for me to look at? My hunch was that if we brought the prepared payments together, someone could check the work in one visit and open a bill when they needed the detail.

## 14 · Where would an owner look first?

*4:35–5:15*

*Start on Payment list. Switch to Category cards after the question.*

Looking at the list, which payment would you check first? The warning and due date sit beside the amount. In the card version, red caught people’s attention straight away, but it took more work to understand what needed action.

## 15 · How much should I keep in my account?

*5:15–5:50*

One owner explained that seeing the total helped them remember how much cash to leave in the bank. Another missed it up in the header. So I put it beside the payments and gave it a label that says what the money is for and when it’s needed. In this example, I’d want 136,250 rubles available by month-end.

## 16 · Show which bills “Pay all” settles

*5:50–6:05*

One owner wanted to settle several bills at once. We put the action inside the group so you could check what it covered. Here you can see both quarters. Before you pay the 61,000 rubles, you can check exactly how much goes toward each bill.

<!-- Hidden slide
## 17 · Give every payment row the same first step

*6:05–6:30*

We also tried saving a click for a group with one bill. Here’s where that took you.

*Switch from One bill to Five bills.*

The row looked the same, but now you got a panel. We decided every row should open the group first, however many bills were inside.
-->

## 17 · Payment groups

*6:05–6:25*

*Drag the divider to compare the two drawers.* I mapped the tax types for both limited companies and sole proprietors. The simplified-tax group holds two quarterly bills. In the other drawer, property and vehicle taxes are overdue, while the fixed contribution is due later. The homepage flags two overdue payments, and the drawer shows which two.

## 18 · I specified how each payment scenario should work

*6:25–6:55*

For the developers, I wrote out what should happen even in the smallest case. We’d tried saving a click when there was only one bill. That sent you straight to a payment page. Click the row below it and you got a panel instead. We dropped the shortcut. That’s the sort of rule I documented alongside the screens.

## 19 · A map of the payment flow

*6:55–7:15*

I created a skill that maps every Figma frame to a step in the user flow. The team could follow a successful payment across the file or trace the branch where a payment failed.

## 20 · Group opens, completed payments and use of “Pay all”

*7:15–7:50*

We also agreed on what to watch after launch. How often would someone open a group after seeing it? Of those who started paying, how many would finish? And what share of the bills people settled would they pay through Pay all? One click might clear five bills, so counting clicks alone would miss most of the work that button did.

## 21 · Results

*7:50–8:20*

When we started, 120 clients were already using the personal accounting service. We shipped the grouped navigator for companies and designed the flows so sole proprietors could follow. In November, after the redesign, the service recorded 433 new connections that month.

## 22 · I helped the team decide what to build

*8:20–9:00*

I helped the team turn what we learned into job stories. Take someone deciding whether they can afford to pay a supplier this week. They need a figure they can budget around. Once we talked through that situation, we had a reason to put the total on the homepage. The calculation behind an individual bill could sit one click deeper.

## 23 · The payment workspace

*9:00–9:20*

The homepage brings tax bills and employee payments together. An owner can see what’s due, check a VAT installment and choose the account to pay from. The figure at the bottom shows 311 new business clients.
