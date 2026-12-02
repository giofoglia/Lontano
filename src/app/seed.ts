// Puts two letters in a fresh mailbox so the app is not empty on first launch.
import { planJourney } from '../journey'
import { defaultDesign } from '../composer'
import { addLetter, addFriend, uid, FRIENDS } from '../lib/store'
import { now } from '../lib/clock'
import { t, getLang } from '../lib/i18n'
import type { User, Letter, TransportId } from '../types'

async function make(from: User, to: User, transport: TransportId, text: string, fractionDone: number): Promise<Letter> {
  const journey = await planJourney(from.place, to.place, transport)
  const sentAt = now() - journey.totalMs * fractionDone
  return { id: uid(), fromId: from.id, toId: to.id, design: { ...defaultDesign(from), text }, transport, journey, sentAt, arrivesAt: sentAt + journey.totalMs }
}

export async function seedLetters(me: User) {
  try {
    const pm = addFriend({ name: getLang() === 'it' ? 'Il Mastro di Posta' : 'The Postmaster', place: { name: 'Bologna', country: 'Italy', lon: 11.3426, lat: 44.4949 } })
    addLetter(await make(pm, me, 'train', t('app.seed.welcome', { name: me.name }), 1.02))
    const tomas = FRIENDS[1]
    addLetter(await make(tomas, me, 'steamer', t('app.seed.friend', { name: me.name }), 0.55))
  } catch (e) { console.warn('seeding failed', e) }
}
