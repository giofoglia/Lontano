// The enclose step: the folded letter on the desk, and every keepsake chosen for it dropped beside it,
// large enough to be looked at properly. A tap on one picks it for its caption in the panel.
import { useT, registerStrings } from '../../lib/i18n'
import type { Attachment } from '../../types'
import { AttachmentCard } from '../sheet'
import './table.css'

registerStrings({
  en: { 'composer.table.empty': 'The table is clear. Choose something from the list and it will land here.', 'composer.table.letter': 'Your letter, folded' },
  it: { 'composer.table.empty': 'Il tavolo è sgombro. Scegli qualcosa dall’elenco e cadrà qui.', 'composer.table.letter': 'La tua lettera, piegata' },
})

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }
// where each of the (up to four) things comes to rest, as a share of the table
const SLOTS = [[27, 30], [73, 33], [29, 72], [72, 70]]

export function KeepTable({ atts, selected, onSelect, paper, family, ink }: {
  atts: Attachment[]; selected: string | null; onSelect: (id: string) => void; paper: string; family: string; ink: string
}) {
  const t = useT()
  return (
    <div className="kt" aria-label={t('composer.att.title')}>
      <div className="kt-letter" style={{ background: paper }} role="img" aria-label={t('composer.table.letter')}><i /><i /></div>
      {atts.length === 0 && <p className="kt-empty">{t('composer.table.empty')}</p>}
      {atts.map((a, i) => {
        const h = hash(a.id), [x, y] = SLOTS[i % SLOTS.length]
        const dx = (h % 9) - 4, dy = ((h >> 4) % 9) - 4
        return (
          <button key={a.id} type="button" className={'kt-item' + (a.kind === 'photo' ? ' is-photo' : '')} aria-pressed={selected === a.id}
            style={{ left: x + dx + '%', top: y + dy + '%', zIndex: 2 + i }} onClick={() => onSelect(a.id)}>
            <AttachmentCard att={a} family={family} ink={ink} />
          </button>
        )
      })}
    </div>
  )
}
