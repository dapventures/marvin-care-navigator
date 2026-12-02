import { currentVisit, initialFlow, transition, type FlowState } from './onboarding.js'
import type { CareRelationship } from './guide.js'

export type MemberKind = 'new' | 'existing' | 'returning' | 'in_care'
export type AccountVisit = 'enter_discovery' | 'save_exit' | 'resume' | 'restart'
export type AccountSession = {
  kind: MemberKind
  surface: 'home' | 'discovery'
  saved: boolean
  flow: FlowState
}

export function initialAccount(kind: MemberKind = 'new', recordedRelationships?: readonly CareRelationship[], urgent = false, reviewBeforeCbt = false): AccountSession {
  let flow = initialFlow(urgent, recordedRelationships, reviewBeforeCbt)
  if (kind === 'returning' && !urgent) {
    flow = transition(flow, { type: 'answer', choice: 'guided' })
    flow = transition(flow, { type: 'answer', choice: 'independent' })
  }
  return { kind, surface: kind === 'new' || urgent ? 'discovery' : 'home', saved: kind === 'returning' && !urgent, flow }
}

export function changeAccount(account: AccountSession, action: AccountVisit): AccountSession {
  const { flow, saved, surface } = account
  if (currentVisit(flow).step === 'urgent') return account
  if (action === 'save_exit' && surface === 'discovery') {
    return { ...account, surface: 'home', saved: flow.cursor > 0 }
  }
  if (action === 'enter_discovery' && surface === 'home' && !saved) {
    return { ...account, surface: 'discovery' }
  }
  if (action === 'resume' && surface === 'home' && saved) {
    return { ...account, surface: 'discovery', saved: false }
  }
  if (action === 'restart' && surface === 'home' && saved) {
    return { ...account, surface: 'discovery', saved: false, flow: transition(flow, { type: 'reset' }) }
  }
  return account
}
