import { expect, test } from '@playwright/test'
import { createDemoState } from '../src/features/demo/seed'
import { officerCommand } from '../src/features/officer/commands'

const form = {companyId:'company-1',title:'Synthetic systems engineer',role:'Software',
  location:'Pune',annual:1200000,deadline:'2027-02-28T17:00:00+05:30',
  cgpa:7.5,department:'Computer Science'}
const command = (state, action) => officerCommand(state,{actor:'officer',type:'officer/drive/save',reason:'Synthetic review',...action})

test('officer creates a scoped published drive and versions edits without rewriting applications', () => {
  const state=createDemoState()
  expect(command(state,{value:{...form,annual:0}}).result.ok).toBe(false)
  expect(command(state,{value:{...form,deadline:'2027-02-01T17:00:00+05:30'}}).result.ok).toBe(false)
  expect(command(state,{id:'missing',value:form}).result.ok).toBe(false)
  expect(command(state,{value:form,actor:'student'}).result.ok).toBe(false)
  const created=command(state,{value:form})
  expect(created.result.ok).toBe(true)
  const drive=created.state.student.drives.at(-1)
  expect(drive.id).toBe('officer-drive-1')
  expect(drive.criteria.version).toBe('officer-drive-1-v1')
  expect(created.state.recruiter.drives.at(-1).id).toBe(drive.id)
  expect(created.state.student.notifications[0].path).toBe(`drives/${drive.id}`)
  const edited=command(created.state,{id:'quay-platform',value:{...form,companyId:'company-1',role:'Platform',title:'Platform revised',cgpa:8}})
  expect(edited.result.ok).toBe(true)
  expect(edited.state.student.drives.find(d=>d.id==='quay-platform').criteria.version).toBe('quay-platform-v2')
  expect(edited.state.student.applications.find(a=>a.driveId==='quay-platform').criteriaVersion).toBe('quay-platform-v1')
  expect(command(edited.state,{id:'quay-platform',value:{...form,companyId:'company-2'}}).result.ok).toBe(false)
  const revision=command(edited.state,{id:'quay-platform',value:{...form,role:'Platform',title:'Platform latest',cgpa:9}})
  expect(revision.state.student.drives.find(d=>d.id==='quay-platform').criteria.version).toBe('quay-platform-v3')
  expect(revision.state.student.applications.find(a=>a.driveId==='quay-platform').criteriaVersion).toBe('quay-platform-v1')
})

test('officer drive browser form publishes a student-visible opportunity in one tab', async ({page}) => {
  await page.goto('/officer/drives/create')
  await page.getByRole('textbox',{name:'Job title'}).fill('Synthetic systems engineer')
  await page.getByRole('textbox',{name:'Staff decision reason'}).fill('Synthetic committee review')
  await page.getByRole('button',{name:'Publish staff drive'}).click()
  await expect(page.getByRole('status').filter({hasText:'Drive published as version 1'})).toBeVisible()
  await page.getByRole('button',{name:'Officer account menu'}).click()
  await page.getByRole('menuitem',{name:'Student demo'}).click()
  await page.getByRole('navigation',{name:'Student navigation'}).getByRole('link',{name:'Placement drives'}).click()
  await page.getByRole('searchbox').fill('Synthetic systems engineer')
  await expect(page.getByRole('table',{name:'Placement drives'})).toContainText('Synthetic systems engineer')
})
