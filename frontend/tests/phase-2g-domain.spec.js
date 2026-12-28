import { expect, test } from '@playwright/test'
import { createDemoState } from '../src/features/demo/seed'
import { officerCommand } from '../src/features/officer/commands'
import { importErrorCsv, importFields, parseStudentCsv, previewStudentImport } from '../src/features/officer/import'
import { accessibleDrives, applyBlock, offerBlock } from '../src/features/student/rules'

const headers = importFields.join(',')
const row = (registration, overrides = {}) => Object.fromEntries(Object.entries({
  registration, name: 'Fictional Student', department: 'Computer Science', year: '2027',
  degree: 'B.Tech', cgpa: '8.50', grade10: '82', grade12: '79', active: '0', past: '1', ...overrides,
}).map(([key, value]) => [key, String(value)]))
const csvRow = record => importFields.map(key => `"${record[key].replaceAll('"','""')}"`).join(',')
const mapping = Object.fromEntries(importFields.map((field, index) => [field, index]))
const officer = (state, action) => officerCommand(state, { actor:'officer', ...action })

test('CSV parser, mapping, duplicate detection, atomic import and safe error report', () => {
  const data = parseStudentCsv(`\uFEFF${headers}\r\n${csvRow(row('LV-DEMO-088', { name:'Fictional, "Ada"' }))}\r\n${csvRow(row('LV-DEMO-088'))}\r\n${csvRow(row('LV-DEMO-027'))}\r\n${csvRow(row('LV-DEMO-099',{cgpa:'12'}))}`)
  const initial = createDemoState()
  const preview = previewStudentImport(data, mapping, initial.officer.students)
  expect(preview.map(item => item.errors.length === 0)).toEqual([true,false,false,false])
  expect(preview[0].value.name).toBe('Fictional, "Ada"')
  expect(preview[1].errors.join()).toContain('Duplicate')
  expect(preview[2].errors.join()).toContain('already exists')
  expect(preview[3].errors.join()).toContain('CGPA')
  const imported = officer(initial, { type:'officer/import', rows:[preview[0]] })
  expect(imported.result.ok).toBe(true)
  expect(imported.state.officer.students.find(s => s.registration === 'LV-DEMO-088').verification).toBe('Pending')
  expect(imported.state.officer.activity[0].label).toContain('Imported 1')
  expect(officer(imported.state, { type:'officer/import', rows:[preview[0]] }).result.ok).toBe(false)
  expect(officer(initial, { type:'officer/import', rows:preview }).state).toBe(initial)
  expect(importErrorCsv([{row:4,value:{registration:'=HYPERLINK("x")'},errors:['Invalid identifier']}])).toContain("'=HYPERLINK")
  for (const input of ['a,b\n"unclosed,b', 'a,b\nx', 'a,a\nx,y', 'a,b\n"x"y,z']) expect(() => parseStudentCsv(input)).toThrow()
  expect(() => previewStudentImport(data, { ...mapping, name: 0 }, [])).toThrow()
})

test('officer academic revision is canonical, requires review and preserves prior applications', () => {
  const initial = createDemoState()
  const id = 'lantern-demo-student'
  const before = initial.officer.students.find(s => s.id === id)
  const applications = initial.student.applications
  const updated = officer(initial, {type:'officer/academic/update',id, reason:'Synthetic evidence review',
    value:{ ...before, cgpa:6.4, active:1, department:'Electronics', year:2026, grade10:78, grade12:75, past:2 }})
  expect(updated.result.ok).toBe(true)
  const pending = updated.state.officer.students.find(s => s.id === id)
  expect(pending.verification).toBe('Pending')
  expect(pending.revision).toBe('academic-r3')
  expect(updated.state.student.applications).toBe(applications)
  expect(updated.state.student.notifications[0].path).toBe('profile')
  expect(accessibleDrives({ ...initial.student, academics:{...pending,verified:false} })).toEqual([])
  const corrected = officer(updated.state, {type:'officer/academic/correction',id,reason:'Check revised transcript'})
  expect(officer(corrected.state, {type:'officer/academic/verify',id}).result.ok).toBe(false)
  const amended = officer(corrected.state, {type:'officer/academic/update',id,reason:'Transcript reviewed',
    value:{ ...pending, cgpa:8.7, active:0, year:2027, past:1 }})
  const verified = officer(amended.state, {type:'officer/academic/verify',id})
  expect(verified.result.ok).toBe(true)
  expect(verified.state.officer.students.find(s => s.id === id).cgpa).toBe(8.7)
  expect(verified.state.student.applications).toBe(applications)
  expect(officer(verified.state, {type:'officer/academic/verify',id}).result.ok).toBe(false)
  expect(officer(initial, {type:'officer/academic/update',id,reason:'bad',value:{...before,cgpa:11}}).result.ok).toBe(false)
  expect(officer(initial, {type:'officer/academic/update',id:'missing',reason:'bad',value:before}).result.ok).toBe(false)
  expect(officer(initial, {type:'officer/academic/update',id,reason:'bad',value:before,actor:'student'}).result.ok).toBe(false)
})

test('policy drafts cannot affect active decisions; activation versions future rules only', () => {
  const initial = createDemoState()
  const draft = officer(initial, {type:'officer/policy/draft',value:{title:'Single accepted offer demo',mode:'single'}})
  expect(draft.result.ok).toBe(true)
  expect(draft.state.officer.activePolicyId).toBe('policy-1')
  const id = draft.state.officer.policies[1].id
  expect(officer(initial,{type:'officer/policy/draft',value:{title:'Bad',mode:'dream'}}).result.ok).toBe(false)
  expect(officer(initial,{type:'officer/policy/draft',value:{title:'Conflict',mode:'higher',exceptionReason:'override'}}).result.ok).toBe(false)
  expect(officer(draft.state,{type:'officer/policy/activate',id,actor:'student'}).result.ok).toBe(false)
  const active = officer(draft.state,{type:'officer/policy/activate',id})
  expect(active.state.officer.policies.map(p=>p.status)).toEqual(['Superseded','Active'])
  expect(active.state.student.offers).toBe(initial.student.offers)
  expect(active.state.student.notifications[0].title).toContain('policy')
  const acceptedOffer = {...active.state.student.offers[0],status:'Accepted'}
  expect(offerBlock({...active.state.student, policy:'single',offers:[acceptedOffer,...active.state.student.offers.slice(1)]},
    active.state.student.offers[1],'Accepted')).toContain('Single-offer')
  expect(officer(active.state,{type:'officer/policy/activate',id}).result.ok).toBe(false)
})

test('announcement drafts are audience scoped, idempotent and read status is independent', () => {
  const initial=createDemoState()
  expect(officer(initial,{type:'officer/announcement/draft',value:{title:'',content:'Body',audience:'Both'}}).result.ok).toBe(false)
  expect(officer(initial,{type:'officer/announcement/draft',value:{title:'Hello',content:'Body',audience:'Unknown'}}).result.ok).toBe(false)
  const draft=officer(initial,{type:'officer/announcement/draft',value:{title:'Recruitment update',content:'Fictional message',audience:'Recruiters'}})
  const id=draft.state.officer.announcements[0].id
  expect(draft.state.student.notifications).toBe(initial.student.notifications)
  const published=officer(draft.state,{type:'officer/announcement/publish',id})
  expect(published.state.student.notifications).toBe(initial.student.notifications)
  expect(published.state.recruiter.notifications[0].content).toBe('Fictional message')
  expect(published.state.officer.activity[0].label).toContain('published')
  expect(officer(published.state,{type:'officer/announcement/publish',id}).state).toBe(published.state)
  const excluded = structuredClone(initial)
  excluded.recruiter.institutions[0].status='Pending'
  const noRelationship = officer(officer(excluded,{type:'officer/announcement/draft',value:{
    title:'Restricted',content:'Not delivered',audience:'Recruiters'}}).state,{type:'officer/announcement/publish',id})
  expect(noRelationship.state.recruiter.notifications).toEqual(excluded.recruiter.notifications)
  expect(applyBlock(initial.student,initial.student.drives[0])).toBe('') // existing application/policy regression
})
