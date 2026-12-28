import { academics, campusPolicy, catalog, driveById, drives, lpa, now } from './data'

export const openDrive = item => Date.parse(item.opened) <= Date.parse(now) && Date.parse(now) <= Date.parse(item.deadline)
export function academicChecks(record, criteria) {
  const checks = []
  function check(label, required, value, passes) {
    const missing = value === undefined || value === null || value === ''
    const pass = !missing && passes
    checks.push({ label, required, value: missing ? 'Unavailable' : String(value), pass,
      reason: missing ? 'Cannot assess: value missing' : pass ? 'Meets requirement' : `Requires ${required}` })
  }
  check('Verification', 'verified record', record.verified, record.verified === true)
  for (const [key, label] of [['cgpa', 'CGPA'], ['grade10', 'Grade 10 (%)'], ['grade12', 'Grade 12 (%)']]) {
    if (criteria[key] != null) check(label, `at least ${criteria[key]}`, record[key], record[key] >= criteria[key])
  }
  for (const [key, label] of [['active', 'Active backlogs'], ['past', 'Past backlogs']]) {
    if (criteria[key] != null) check(label, `at most ${criteria[key]}`, record[key], record[key] <= criteria[key])
  }
  if (criteria.departments) check('Department', criteria.departments.join(' or '), record.department, criteria.departments.includes(record.department))
  if (criteria.years) check('Graduation year', criteria.years.join(' or '), record.year, criteria.years.includes(record.year))
  return checks
}
export const eligible = (item, record = academics) => academicChecks(record, item.criteria).every(row => row.pass)
export function skillId(value) {
  const key = value.trim().toLowerCase()
  return catalog.find(s => s.id === key || s.name.toLowerCase() === key)?.id
}
export const skillName = id => catalog.find(s => s.id === id)?.name || id
export function coverage(requirements, skills) {
  const required = [...new Set(requirements.map(value => skillId(value) || value.trim().toLowerCase()).filter(Boolean))]
  const owned = new Set(Object.keys(skills).map(skillId))
  const matched = required.filter(id => owned.has(id))
  return { required, matched, missing: required.filter(id => !owned.has(id)),
    percent: required.length ? Math.round(100 * matched.length / required.length) : null }
}
export function policyCheck(policy, acceptedAmounts, item) {
  if (!acceptedAmounts.length) return { pass: true, reason: 'No accepted offer restricts this drive.' }
  if (policy === 'single') return { pass: false, reason: 'Single-offer limit reached.' }
  if (policy === 'dream') return { pass: !!item.dream, reason: item.dream ? 'Designated dream exception applies.' : 'Not a designated dream drive.' }
  if (![item.annual, ...acceptedAmounts].every(n => Number.isFinite(n) && n > 0)) return { pass: false, reason: 'Comparable annual compensation unavailable.' }
  const highest = Math.max(...acceptedAmounts)
  if (policy === 'multiplier') return { pass: item.annual >= highest * 1.5, reason: `${lpa(item.annual)} compared with the inclusive 1.5× threshold of ${lpa(highest * 1.5)}.` }
  return { pass: item.annual > highest, reason: `${lpa(item.annual)} must exceed the highest accepted amount, ${lpa(highest)}.` }
}
export const accepted = state => state.offers.filter(o => o.status === 'Accepted').map(o => o.fixed + o.variable)
export const offerDrive = (state, offer) => {
  const id = state.applications.find(a => a.id === offer.applicationId)?.driveId
  return state.drives?.find(d => d.id === id) || driveById(id)
}
export function applyBlock(state, item) {
  if (!item) return 'Drive not found.'
  if (state.applications.some(a => a.driveId === item.id)) return 'Application already recorded for this drive.'
  if (!openDrive(item)) return 'Applications are closed.'
  if (!eligible(item, state.academics || academics)) return 'Academic criteria not met.'
  const check = policyCheck(state.policy || campusPolicy, accepted(state), item)
  return check.pass ? '' : check.reason
}
export function offerBlock(state, offer, decision) {
  if (!offer || offer.status !== 'Pending') return 'Offer already decided or unavailable.'
  if (Date.parse(offer.deadline) < Date.parse(now)) return 'Response deadline passed.'
  if (decision === 'Accepted') {
    const check = policyCheck(state.policy || campusPolicy, accepted(state), { ...offerDrive(state, offer), annual: offer.fixed + offer.variable })
    if (!check.pass) return check.reason
  }
  return ''
}
export const requiredProfile = ['name', 'email', 'phone', 'location', 'summary', 'interests', 'preferredRole', 'preferredLocations']
export const completeFields = profile => requiredProfile.filter(key => profile[key]?.trim())
export const upcoming = state => state.interviews.filter(i => i.status === 'Scheduled' && Date.parse(i.at) >= Date.parse(now)).sort((a,b) => a.at.localeCompare(b.at))
export const accessibleDrives = (state, record = state.academics || academics) => (state.drives || drives).filter(d => openDrive(d) && eligible(d, record) && policyCheck(state.policy || campusPolicy, accepted(state), d).pass)
