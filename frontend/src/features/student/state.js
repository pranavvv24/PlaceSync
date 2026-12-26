import { applicationFor, categories, driveById, initialState, now } from './data'
import { applyBlock, offerBlock, skillId } from './rules'

function notice(state, category, title, path) {
  if (!state.preferences[category]) return state
  const entry = { id: `event-${state.notifications.length}`, category, title, path, read: false, at: now }
  return { ...state, notifications: [entry, ...state.notifications] }
}
export function studentReducer(state, action) {
  const { type, id, value } = action
  switch (type) {
    case 'apply': {
      const item = state.drives?.find(d => d.id === id) || driveById(id)
      if (applyBlock(state, item)) return state
      const app = applicationFor(item, 'Active', 0, now)
      return notice({ ...state, applications: [app, ...state.applications] }, 'Applications', `Demo application: ${item.title}`, `applications/${app.id}`)
    }
    case 'withdraw': {
      const app = state.applications.find(a => a.id === id)
      if (app?.status !== 'Active') return state
      const applications = state.applications.map(a => a.id !== id ? a : { ...a, status: 'Withdrawn', history: [...a.history, { at: now, label: 'Withdrawn in demo' }] })
      const interviews = state.interviews.map(i => i.applicationId === id && i.status === 'Scheduled' ? { ...i, status: 'Cancelled' } : i)
      return notice({ ...state, applications, interviews }, 'Applications', 'Application withdrawn in demo', `applications/${id}`)
    }
    case 'decide': {
      const offer = state.offers.find(o => o.id === id)
      if (!['Accepted', 'Declined'].includes(value) || offerBlock(state, offer, value)) return state
      const offers = state.offers.map(o => o.id === id ? { ...o, status: value } : o)
      const applications = state.applications.map(a => a.id !== offer.applicationId ? a : { ...a, history: [...a.history, { at: now, label: `Offer ${value.toLowerCase()} in demo` }] })
      return notice({ ...state, offers, applications }, 'Offers', `Offer ${value.toLowerCase()} in demo`, 'offers')
    }
    case 'profile': return { ...state, profile: { ...state.profile, ...value } }
    case 'skill': {
      const key = skillId(id)
      if (!key) return state
      const skills = { ...state.skills }
      if (value) skills[key] = value
      else delete skills[key]
      return { ...state, skills }
    }
    case 'resume': return { ...state, resume: value }
    case 'read': return { ...state, notifications: state.notifications.map(n => !id || n.id === id ? { ...n, read: true } : n) }
    case 'preference': return categories.includes(id) ? { ...state, preferences: { ...state.preferences, [id]: value } } : state
    case 'reset': return initialState()
    default: return state
  }
}
