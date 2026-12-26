import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const screens = [
  ['dashboard','Recruiter dashboard'],
  ['company','Company profile'],
  ['institutions','Institutional participation'],
  ['drives','Placement drives'],
  ['drives/create','Create placement drive'],
  ['drives/quay-software','Software associate'],
  ['drives/quay-software/edit','Software associate'],
  ['applicants','Authorized applicants'],
  ['applicants/app-quay-platform','Applicant details'],
  ['shortlists','Shortlists'],
  ['pipeline','Recruitment pipeline'],
  ['assessments','Assessments'],
  ['interviews','Interview scheduling'],
  ['evaluations','Candidate evaluations'],
  ['offers','Offer management'],
  ['analytics','Recruiter analytics'],
  ['reports','Recruiter reports'],
  ['notifications','Recruiter notifications'],
  ['settings','Recruiter settings'],
]
test('all 19 recruiter paths render without console errors or page-level overflow', async ({page}) => {
  test.setTimeout(150000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text())})
  for (const [path,title] of screens) {
    await page.goto(`/recruiter/${path}`)
    await expect(page.locator('#workspace-main h1')).toHaveText(title)
    const size=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}))
    expect(size.scroll,`${path}: ${JSON.stringify(size)}`).toBeLessThanOrEqual(size.viewport+1)
  }
  expect(errors).toEqual([])
})
for (const width of [375,390,768,1024,1440]) {
  for(const theme of ['light','dark']) {
    test(`recruiter dashboard ${width}px ${theme}: responsive capture`,async ({page})=>{
      await page.setViewportSize({width,height:900})
      await page.goto('/recruiter/dashboard')
      await page.getByRole('button',{name:`${theme} theme`}).click()
      await expect(page.locator('#workspace-main h1')).toHaveText('Recruiter dashboard')
      const dimensions=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}))
      expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.viewport+1)
      await mkdir('../docs/screenshots/phase-2e',{recursive:true})
      await page.screenshot({path:`../docs/screenshots/phase-2e/dashboard-${width}-${theme}.png`,fullPage:true})
    })
  }
}
test('report controls, keyboard navigation and mobile drawer remain operable', async ({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto('/recruiter/reports')
  await expect(page.getByRole('heading',{name:'Recruiter reports'})).toBeVisible()
  const opener=page.getByRole('button',{name:/Open navigation/})
  await opener.click()
  await expect(page.getByRole('navigation',{name:'Recruiter navigation'}).last()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await page.getByRole('combobox',{name:'Report type'}).focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('combobox',{name:'Report type'})).not.toHaveValue('applicants')
})
