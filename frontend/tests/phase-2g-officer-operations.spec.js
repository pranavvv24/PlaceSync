import { expect, test } from '@playwright/test'
import { createDemoState } from '../src/features/demo/seed'
import { officerCommand } from '../src/features/officer/commands'

const send=(state,action)=>officerCommand(state,{actor:'officer',reason:'Synthetic staff review',...action})

test('officer stage and schedule commands preserve history and reject invalid or overlapping actions', () => {
  const initial=createDemoState()
  const app=initial.student.applications.find(a=>a.id==='app-quay-platform')
  const advanced=send(initial,{type:'officer/recruitment/advance',applicationId:app.id})
  expect(advanced.result.ok).toBe(true)
  expect(advanced.state.student.applications.find(a=>a.id===app.id).stage).toBe(app.stage+1)
  expect(advanced.state.student.notifications[0].path).toBe(`applications/${app.id}`)
  expect(initial.student.applications.find(a=>a.id===app.id).stage).toBe(app.stage)
  expect(send(initial,{type:'officer/recruitment/advance',applicationId:'missing'}).result.ok).toBe(false)
  expect(send(initial,{type:'officer/recruitment/advance',applicationId:app.id,actor:'student'}).result.ok).toBe(false)
  const at='2027-02-18T11:00:00+05:30'
  const booking=send(initial,{type:'officer/interview/schedule',applicationId:app.id,at,duration:60,interviewerId:'demo-interviewer'})
  expect(booking.result.ok).toBe(true)
  expect(booking.state.student.interviews.at(-1).id).toBe('iv-officer-1')
  expect(send(booking.state,{type:'officer/interview/schedule',applicationId:app.id,
    at:'2027-02-18T11:30:00+05:30',duration:60,interviewerId:'other-interviewer'}).result.ok).toBe(false)
  expect(send(initial,{type:'officer/interview/schedule',applicationId:app.id,
    at:'2027-02-17T10:45:00+05:30',duration:60,interviewerId:'other-interviewer'}).result.ok).toBe(false)
  expect(send(initial,{type:'officer/interview/schedule',applicationId:app.id,
    at:'2027-02-01T10:45:00+05:30',duration:60,interviewerId:'other-interviewer'}).result.ok).toBe(false)
  expect(send(initial,{type:'officer/interview/schedule',applicationId:app.id,
    at,duration:0,interviewerId:'demo-interviewer'}).result.ok).toBe(false)
})

test('officer recruitment and schedule actions are visible to student and recruiter in one tab', async ({page}) => {
  await page.goto('/officer/recruitment')
  await page.getByRole('textbox',{name:'Staff decision reason'}).fill('Synthetic academic review')
  await page.getByRole('button',{name:'Advance reviewed stage'}).click()
  await expect(page.getByRole('status').filter({hasText:'Officer advanced'})).toBeVisible()
  await page.getByRole('navigation',{name:'Officer navigation'}).getByRole('link',{name:'Interviews'}).click()
  await page.getByRole('textbox',{name:'Staff decision reason'}).fill('Committee confirmed schedule')
  await page.getByRole('button',{name:'Schedule institution interview'}).click()
  await expect(page.getByRole('status').filter({hasText:'Institution interview scheduled'})).toBeVisible()
  await page.getByRole('button',{name:'Officer account menu'}).click()
  await page.getByRole('menuitem',{name:'Student demo'}).click()
  await page.getByRole('navigation',{name:'Student navigation'}).getByRole('link',{name:'Interviews'}).click()
  await expect(page.locator('#workspace-main')).toContainText('18 Feb 2027')
  await page.getByRole('button',{name:'Student account menu'}).click()
  await page.getByRole('menuitem',{name:'Recruiter demo'}).click()
  await page.getByRole('navigation',{name:'Recruiter navigation'}).getByRole('link',{name:'Recruitment pipeline'}).click()
  await expect(page.getByRole('row',{name:/app-quay-platform/})).toContainText('Final decision')
})
