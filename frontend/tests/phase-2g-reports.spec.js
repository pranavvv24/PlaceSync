import { expect, test } from '@playwright/test'
import { createDemoState } from '../src/features/demo/seed'
import { officerReport, officerReportCsv } from '../src/features/officer/reports'

test('officer report preview, filters and downloaded CSV use the same formula-safe rows', async () => {
  const state = createDemoState()
  const students = officerReport(state, {type:'students',department:'Electronics'})
  expect(students.rows.map(row => row.name)).toEqual(['Ishan Rao','Kabir Shah'])
  expect(officerReport(state,{type:'applications'}).rows.length).toBe(state.student.applications.length)
  expect(officerReport(state,{type:'interviews'}).rows.length).toBe(state.student.interviews.length)
  expect(officerReport(state,{type:'offers'}).rows.length).toBe(state.student.offers.length)
  expect(officerReport(state,{type:'offers',department:'Electronics'}).rows).toEqual([])
  expect(officerReport(state,{type:'missing'}).error).toBeTruthy()
  state.officer.students[1].name = '=1+1'
  const report = officerReport(state,{type:'students',department:'Electronics'})
  expect(report.rows[0].name).toBe("'=1+1")
  expect(officerReportCsv(report.columns,report.rows)).toContain('"\'=1+1"')
  expect(() => officerReportCsv([{id:'password',label:'Private'}], report.rows)).toThrow()
})

test('officer report browser filters and downloads current workspace records', async ({page}) => {
  await page.goto('/officer/reports')
  const table=page.getByRole('table',{name:'Current officer report preview'})
  await expect(table.getByRole('row')).toHaveCount(5)
  await page.getByRole('combobox',{name:'Department'}).selectOption('Electronics')
  await expect(table.getByRole('row')).toHaveCount(3)
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download current CSV'}).click()])
  expect(download.suggestedFilename()).toBe('placesync-officer-students.csv')
  await page.getByRole('combobox',{name:'Report type'}).selectOption('offers')
  await expect(page.getByRole('button',{name:'Download current CSV'})).toBeDisabled()
  await page.getByRole('combobox',{name:'Department'}).selectOption('')
  await expect(table.getByRole('row')).toHaveCount(3)
})
