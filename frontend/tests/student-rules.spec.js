import { test, expect } from '@playwright/test'
import { academics, catalog, companyFor, driveById, drives, initialState } from '../src/features/student/data'
import { academicChecks, applyBlock, coverage, eligible, offerBlock, policyCheck, upcoming } from '../src/features/student/rules'
import { studentReducer } from '../src/features/student/state'
import { summarizeCohorts } from '../src/features/student/trends'

test('historical rates weight by cohort size; missing observations stay unavailable', () => {
  expect(summarizeCohorts([])).toMatchObject({rate:null,average:null,companies:0})
  const campaign = { companyId:'sample' }
  const result = summarizeCohorts([
    { eligible:10,placed:10,packages:[400000],campaigns:[campaign] },
    { eligible:90,placed:0,packages:[],campaigns:[campaign] },
  ])
  expect(result).toMatchObject({rate:10,average:400000,campaigns:2,companies:1})
})

test('fixture relationships and academic boundaries', () => {
  const state = initialState()
  for (const d of drives) {
    expect(companyFor(d)).toBeDefined()
    for (const id of d.skills) expect(catalog.some(s => s.id === id)).toBe(true)
  }
  for (const a of state.applications) expect(driveById(a.driveId).rounds[a.stage]).toBeTruthy()
  for (const i of state.interviews) expect(driveById(state.applications.find(a => a.id === i.applicationId).driveId).rounds[i.round]).toBeTruthy()
  for (const o of state.offers) expect(state.applications.find(a => a.id === o.applicationId)?.status).toBe('Offered')
  const d = driveById('finch-data')
  expect(eligible(d)).toBe(false)
  expect(eligible(d, {...academics, cgpa:8.5})).toBe(true)
  expect(eligible(d, {...academics, cgpa:8.4999})).toBe(false)
  expect(eligible(d, {...academics, cgpa:8.5, active:1})).toBe(false)
  expect(academicChecks({...academics, grade10:null},d.criteria).find(r => r.label.startsWith('Grade 10')).reason).toContain('missing')
  expect(academics.cgpa).toBe(8.03)
})

test('coverage deduplicates canonical names; policy thresholds use comparable annual INR', () => {
  expect(coverage(['SQL',' sql ','Spring Boot'], {SQL:'Learning'})).toMatchObject({percent:50,matched:['sql'],missing:['spring']})
  expect(coverage([],{}).percent).toBeNull()
  const drive = {annual:1500000,dream:true}
  expect(policyCheck('single',[],drive).pass).toBe(true)
  expect(policyCheck('single',[1000000],drive).pass).toBe(false)
  expect(policyCheck('dream',[1000000],drive).pass).toBe(true)
  expect(policyCheck('dream',[1000000],{...drive,dream:false}).pass).toBe(false)
  expect(policyCheck('multiplier',[1000000],drive).pass).toBe(true)
  expect(policyCheck('multiplier',[1000000,1100000],drive).pass).toBe(false)
  expect(policyCheck('higher',[drive.annual],drive).pass).toBe(false)
  expect(policyCheck('higher',[NaN],drive).pass).toBe(false)
})

test('reducer enforces repeat, closed, ineligible, expired and terminal transitions', () => {
  const original = initialState()
  for (const id of ['finch-data','moss-data','unknown']) expect(studentReducer(original,{type:'apply',id})).toBe(original)
  const apply = {type:'apply',id:'quay-software'}
  const applied = studentReducer(original,apply)
  expect(studentReducer(applied,apply)).toBe(applied)
  expect(original.applications.length + 1).toBe(applied.applications.length)
  const withdrawal = {type:'withdraw',id:'app-quay-platform'}
  const withdrawn = studentReducer(applied,withdrawal)
  expect(upcoming(withdrawn)).toHaveLength(0)
  expect(studentReducer(withdrawn,withdrawal)).toBe(withdrawn)
  expect(applyBlock(withdrawn, driveById('quay-platform'))).toContain('already')
  const decision = {type:'decide',id:original.offers[1].id,value:'Accepted'}
  const accepted = studentReducer(withdrawn,decision)
  expect(studentReducer(accepted,decision)).toBe(accepted)
  expect(offerBlock(accepted,accepted.offers[0],'Accepted')).toContain('exceed')
  expect(offerBlock(original,{...original.offers[0],deadline:'2027-01-01'},'Declined')).toContain('passed')
  expect(studentReducer(accepted,{type:'reset'})).toEqual(original)
})
