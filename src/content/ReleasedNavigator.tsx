import { useLayoutEffect, useRef, useState } from 'react'

type Payment = { name: string; amount: number; due: string; overdue?: boolean }
type Group = { name: string; items: Payment[] }

// Example amounts and deadlines from the September prototype recording.
const groups: Group[] = [
  { name: 'Simplified tax', items: [{ name: 'Third-quarter simplified tax', amount: 42600, due: '28 October' }] },
  { name: 'VAT', items: [{ name: 'First instalment for the third quarter', amount: 12822, due: '28 October' }] },
  { name: 'Employees', items: [
    { name: 'August insurance contributions', amount: 6000, due: '28 September', overdue: true },
    { name: 'September salary', amount: 42000, due: '10 October' },
    { name: 'Employee income tax', amount: 6828, due: '28 October' },
    { name: 'September insurance contributions', amount: 6000, due: '28 October' },
    { name: 'October salary advance', amount: 20000, due: '25 October' },
  ] },
]
const format = new Intl.NumberFormat('en-GB')
const rubles = (value: number) => '₽' + format.format(value)
const total = (items: Payment[]) => items.reduce((sum, item) => sum + item.amount, 0)
const reserve = rubles(total(groups.flatMap(group => group.items)))

export function ReleasedNavigator() {
  const [group, setGroup] = useState<Group>()
  const [item, setItem] = useState<Payment>()
  const panel = useRef<HTMLDivElement>(null)
  const returnTo = useRef('')
  useLayoutEffect(() => {
    if (!returnTo.current) return
    const target = panel.current?.querySelector<HTMLElement>(returnTo.current)
    target?.focus({ preventScroll: true })
  }, [group, item])
  const openGroup = (next: Group) => {
    returnTo.current = '.ac-nav-heading'
    setGroup(next)
  }
  const openPayment = (next: Payment) => {
    returnTo.current = '.ac-nav-heading'
    setItem(next)
  }
  const back = () => {
    if (item && group) {
      returnTo.current = '#payment-' + group.items.indexOf(item)
      setItem(undefined)
    } else if (group) {
      returnTo.current = '#group-' + groups.indexOf(group)
      setGroup(undefined)
    }
  }
  const restart = () => {
    returnTo.current = '#group-0'
    setItem(undefined)
    setGroup(undefined)
  }
  return <section className="ac-object" aria-label="Interactive payment navigator" ref={panel}>
    <div className="ac-nav-demo">
      <div className="ac-nav-bar"><span>Tochka · Online accounting</span><span>Owner view</span></div>
      {!group ? <div className="ac-nav-home">
        <div className="ac-nav-list"><h2>Payments</h2>{groups.map((entry, index) => {
          const overdue = entry.items.find(payment => payment.overdue)
          return <button id={'group-' + index} key={entry.name} onClick={() => openGroup(entry)}>
            <span>{entry.name}<small className={overdue ? 'ac-late' : undefined}>{overdue ? '1 overdue · due ' + overdue.due : 'Due ' + entry.items[0].due}</small></span>
            <span className="ac-nav-value">{rubles(total(entry.items))}{entry.items.length > 1 && <small>{entry.items.length} payments</small>}</span>
          </button>
        })}</div>
        <aside className="ac-reserve"><strong>{reserve}</strong><span>To set aside for listed payments</span></aside>
      </div> : <div className="ac-nav-panel">
        <button className="ac-back" onClick={back}>← {item ? group.name : 'All payments'}</button>
        <h2 className="ac-nav-heading" tabIndex={-1}>{item ? item.name : group.name}</h2>
        <strong className="ac-nav-amount">{rubles(item ? item.amount : total(group.items))}</strong>
        {item ? <p className={item.overdue ? 'ac-late' : ''}>{item.overdue ? 'Overdue · due ' : 'Due '}{item.due}</p> :
          <div className="ac-nav-list">{group.items.map((payment, index) => <button key={payment.name} id={'payment-' + index} onClick={() => openPayment(payment)}>
            <span>{payment.name}<small className={payment.overdue ? 'ac-late' : undefined}>{payment.overdue ? 'Overdue · due ' : 'Due '}{payment.due}</small></span>
            <span className="ac-nav-value">{rubles(payment.amount)} ›</span>
          </button>)}</div>}
      </div>}
    </div>
    <p className="ac-caption">Released navigator layout, recreated in English with sample payments from the September prototype.</p>
    <div aria-live="polite">
      {item && !item.overdue && <p className="ac-response">This payment is still within its deadline. Look for an overdue item in Employees.</p>}
      {item?.overdue && <div className="ac-nav-finish"><strong>You found the overdue contribution.</strong><p>The owner can pay ₽6,000 now while planning for {reserve} in total.</p><button onClick={restart}>Try again ↺</button></div>}
    </div>
  </section>
}
