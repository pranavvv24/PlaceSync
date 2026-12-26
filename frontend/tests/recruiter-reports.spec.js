import { expect, test } from '@playwright/test'
import { createDemoState } from '../src/features/demo/seed'
import { demoCommand } from '../src/features/recruiter/commands'
import { buildRecruiterReport, recruiterReportScope, reportColumns, reportTypes, safeSpreadsheetValue, serializeCsv } from '../src/features/recruiter/reports'

test('every report selects only assigned company records and serializes the exact preview', () => {
  let state=createDemoState()
  state.student.applications.push({...state.student.applications[0],id:'app-unrelated',driveId:'finch-junior'})
  state.recruiter.assessments.push({id:'foreign',driveId:'finch-junior',title:'Private',maximum:100,attendance:{}})
  state.recruiter.assessmentResults.push({assessmentId:'foreign',applicationId:'app-unrelated',score:99})
  const scoped=recruiterReportScope(state)
  expect(scoped.applications.some(a=>a.id==='app-unrelated')).toBe(false)
  expect(scoped.assessments.some(a=>a.id==='foreign')).toBe(false)
  for (const type of Object.keys(reportTypes)) {
    const columns=reportColumns(type)
    const report=buildRecruiterReport(state,{type,columnIds:[columns[0].id]})
    expect(report.columns).toEqual([columns[0]])
    expect(report.rows.every(row=>!JSON.stringify(row).includes('app-unrelated'))).toBe(true)
    const lines=serializeCsv(report.columns,report.rows).replace(/^\uFEFF/,'').trimEnd().split('\r\n')
    expect(lines).toHaveLength(report.rows.length+1)
    expect(lines[0]).toBe(`"${columns[0].label}"`)
    report.rows.forEach((row,index)=>expect(lines[index+1]).toBe(`"${String(row[columns[0].id]).replaceAll('"','""')}"`))
  }
  expect(buildRecruiterReport(state,{type:'offers',driveId:'finch-junior'}).rows).toHaveLength(0)
  expect(buildRecruiterReport(state,{type:'applicants',columnIds:[]}).error).toMatch(/column/)
  expect(buildRecruiterReport(state,{type:'missing'}).error).toMatch(/report type/)
})
test('filters, results and offers are scoped to the same report projection', () => {
  let state=createDemoState()
  const command=action=>{const outcome=demoCommand(state,action);expect(outcome.result.ok,outcome.result.message).toBe(true);state=outcome.state}
  command({type:'application/shortlist',applicationId:'app-quay-platform',driveId:'quay-platform'})
  command({type:'assessment/create',driveId:'quay-platform',title:'Skills test',maximum:100,passing:60})
  const id=state.recruiter.assessments[0].id
  command({type:'assessment/assign',assessmentId:id,applicationId:'app-quay-platform'})
  command({type:'assessment/result',assessmentId:id,applicationId:'app-quay-platform',score:61})
  command({type:'application/select',applicationId:'app-quay-platform',driveId:'quay-platform'})
  command({type:'offer/issue',applicationId:'app-quay-platform',driveId:'quay-platform',fixed:900000,variable:0})
  expect(buildRecruiterReport(state,{type:'assessments',driveId:'quay-platform'}).rows[0]).toMatchObject({score:61,outcome:'Meets threshold'})
  expect(buildRecruiterReport(state,{type:'shortlists',status:'Active'}).rows).toHaveLength(1)
  expect(buildRecruiterReport(state,{type:'shortlists',status:'Unsuccessful'}).rows).toHaveLength(0)
  expect(buildRecruiterReport(state,{type:'offers'}).rows[0]).toMatchObject({total:900000,status:'Pending'})
  expect(buildRecruiterReport(state,{type:'institutions',driveId:'quay-platform'}).rows[0]).toMatchObject({applications:1,shortlisted:1,offers:1})
})
test('CSV rejects formulas, invalid numbers and invalid columns without altering safe text', () => {
  for(const value of ['=1+1',' +SUM(1,2)','\t@cmd','\n-1','\u0000=2']) expect(safeSpreadsheetValue(value).startsWith("'")).toBe(true)
  expect(safeSpreadsheetValue('ordinary - text')).toBe('ordinary - text')
  expect(safeSpreadsheetValue(Infinity)).toBe('')
  const csv=serializeCsv([{id:'drive',label:'Drive'}],[{drive:'=HYPERLINK("https://example.test","x")'}])
  expect(csv).toContain('"\'=HYPERLINK(""https://example.test"",""x"")"')
  expect(()=>serializeCsv([{id:'invalid',label:'Untrusted'}],[{invalid:'hello'}])).toThrow()
  expect(()=>serializeCsv([],[])).toThrow()
})
test('report UI download bytes match selected preview and print stylesheet is available', async ({page}) => {
  await page.goto('/recruiter/reports')
  await expect(page.getByRole('heading',{name:'Recruiter reports'})).toBeVisible()
  await page.getByLabel('Report type').selectOption('pipeline')
  await page.getByLabel('Assigned drive').selectOption('quay-platform')
  await page.getByRole('combobox',{name:'Status'}).selectOption('Active')
  const preview=page.getByRole('table')
  await expect(preview.locator('tbody tr')).toHaveCount(1)
  await page.getByRole('checkbox',{name:'Final selection'}).uncheck()
  const headers=await preview.locator('thead th').allTextContents()
  const cells=await preview.locator('tbody tr td').allTextContents()
  const download=page.waitForEvent('download')
  await page.getByRole('button',{name:'Download CSV'}).click()
  const artifact=await download
  expect(artifact.suggestedFilename()).toBe('placesync-pipeline-demo.csv')
  const bytes=await artifact.createReadStream()
  const chunks=[]
  for await (const chunk of bytes) chunks.push(chunk)
  const text=Buffer.concat(chunks).toString('utf8').replace(/^\uFEFF/,'')
  const lines=text.trimEnd().split('\r\n')
  expect(lines).toHaveLength(2)
  expect(lines[0]).toBe(headers.map(s=>`"${s.trim()}"`).join(','))
  expect(lines[1]).toBe(cells.map(s=>`"${s.trim().replaceAll('"','""')}"`).join(','))
  await page.getByRole('combobox',{name:'Status'}).selectOption('Unsuccessful')
  await expect(page.getByRole('button',{name:'Download CSV'})).toBeDisabled()
  expect(await page.locator('.report-print').evaluate(node=>getComputedStyle(node).display)).not.toBe('none')
  expect(await page.evaluate(()=>[...document.styleSheets].some(sheet=>{
    try { return [...sheet.cssRules].some(rule=>rule.conditionText==='print') } catch { return false }
  }))).toBe(true)
  await page.getByRole('combobox',{name:'Status'}).selectOption('Active')
  await page.emulateMedia({media:'print'})
  await expect(page.locator('.report-controls')).toBeHidden()
  await expect(page.locator('.report-print')).toBeVisible()
  await expect(page.locator('.desktop-sidebar')).toBeHidden()
})
