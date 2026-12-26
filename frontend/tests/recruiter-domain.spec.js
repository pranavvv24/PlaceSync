import { test, expect } from '@playwright/test'
import { createDemoState } from '../src/features/demo/seed'
import { recruiterCommand } from '../src/features/recruiter/commands'

test('recruiter commands preserve ownership and validate drive submission', () => {
  const state = createDemoState()
  const draft = recruiterCommand(state, { type:'drive/createDraft', title:'Demo analyst' })
  expect(draft.result.ok).toBe(true)
  const id = draft.state.recruiter.drives.at(-1).id
  expect(recruiterCommand(draft.state, { type:'drive/submitForApproval', driveId:id }).result.ok).toBe(true)
  expect(recruiterCommand(state, { type:'drive/submitForApproval', driveId:'unknown' }).result.ok).toBe(false)
})

test('assessment, interview and evaluation commands validate boundaries', () => {
  const state = createDemoState()
  const assessment = recruiterCommand(state, { type:'assessment/create', driveId:'quay-software', title:'Technical screen', maximum:100, passing:60 })
  expect(assessment.result.ok).toBe(true)
  const assessmentId = assessment.state.recruiter.assessments[0].id
  expect(recruiterCommand(assessment.state, { type:'assessment/result', assessmentId, applicationId:'app-quay-platform', score:101, maximum:100 }).result.ok).toBe(false)
  expect(recruiterCommand(assessment.state, { type:'evaluation/save', applicationId:'app-quay-platform', scores:{technical:6} }).result.ok).toBe(false)
})

test('interview overlap rejects an overlapping appointment and allows adjacent slots', () => {
  const state = createDemoState()
  const adjacent = recruiterCommand(state, { type:'interview/schedule', applicationId:'app-quay-platform', at:'2027-02-17T11:30:00+05:30', duration:30 })
  expect(adjacent.result.ok).toBe(true)
  const overlap = recruiterCommand(state, { type:'interview/schedule', applicationId:'app-quay-platform', at:'2027-02-17T10:45:00+05:30', duration:30 })
  expect(overlap.result.ok).toBe(false)
})
