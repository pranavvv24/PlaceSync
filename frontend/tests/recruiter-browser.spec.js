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
  ['recruitment','Recruitment pipeline'],
  ['assessments','Assessments'],
  ['interviews','Interview scheduling'],
  ['evaluations','Candidate evaluations'],
  ['offers','Offer management'],
  ['analytics','Recruiter analytics'],
  ['reports','Recruiter reports'],
  ['notifications','Recruiter notifications'],
  ['settings','Recruiter settings'],
]
test('all 19 recruiter patterns and the recruitment alias render without errors or overflow', async ({page}) => {
  test.setTimeout(150000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text())})
  for (const [path,title] of screens) {
    await page.goto(`/recruiter/${path}`)
    await expect(page.locator('#workspace-main h1')).toHaveText(title)
    if(path==='recruitment') await expect(page).toHaveURL(/\/recruiter\/pipeline$/)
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
      if(width<1024) {
        await page.getByRole('button',{name:'Open navigation'}).click()
        await page.getByRole('dialog',{name:'PlaceSync navigation'}).getByRole('button',{name:`${theme} theme`}).click()
        await page.keyboard.press('Escape')
      } else {
        await page.getByRole('button',{name:`${theme} theme`}).click()
      }
      await expect(page.locator('html')).toHaveAttribute('data-theme',theme)
      await expect(page.locator('#workspace-main h1')).toHaveText('Recruiter dashboard')
      const dimensions=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}))
      expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.viewport+1)
      if(width>=1024) {
        const edges=await page.evaluate(()=>({
          sidebar:document.querySelector('.desktop-sidebar').getBoundingClientRect().right,
          content:document.querySelector('.workspace-body').getBoundingClientRect().left,
        }))
        expect(edges.content,`Sidebar overlaps content at ${width}px: ${JSON.stringify(edges)}`).toBeGreaterThanOrEqual(edges.sidebar-1)
      }
      await mkdir('../docs/screenshots/phase-2e',{recursive:true})
      await page.screenshot({path:`../docs/screenshots/phase-2e/dashboard-${width}-${theme}.png`,fullPage:width<1024})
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

test('route gallery captures real recruiter screens and the mobile navigation drawer', async ({page})=>{
  test.setTimeout(150000)
  await page.setViewportSize({width:1440,height:900})
  await mkdir('../docs/screenshots/phase-2e',{recursive:true})
  for(const [path,title] of screens) {
    await page.goto(`/recruiter/${path}`)
    await expect(page.locator('#workspace-main h1')).toHaveText(title)
    await page.screenshot({path:`../docs/screenshots/phase-2e/route-${path.replaceAll('/','-')}.png`,animations:'disabled'})
  }
  await page.setViewportSize({width:390,height:844})
  await page.goto('/recruiter/dashboard')
  await page.getByRole('button',{name:'Open navigation'}).click()
  await expect(page.getByRole('dialog',{name:'PlaceSync navigation'})).toBeVisible()
  await page.screenshot({path:'../docs/screenshots/phase-2e/mobile-navigation-390.png',animations:'disabled'})
})

test('sidebar, breadcrumbs, missing records, search and keyboard navigation remain accessible',async ({page})=>{
  await page.goto('/recruiter/dashboard')
  const navigation=page.getByRole('navigation',{name:'Recruiter navigation'}).first()
  await expect(navigation.getByRole('link',{name:'Dashboard'})).toHaveAttribute('aria-current','page')
  await navigation.getByRole('link',{name:'Applicants'}).click()
  await expect(page.getByRole('navigation',{name:'Breadcrumb'})).toContainText('Applicants')
  await expect(navigation.getByRole('link',{name:'Applicants'})).toHaveAttribute('aria-current','page')
  await page.getByRole('searchbox',{name:'Search applicants'}).fill('not-a-candidate')
  await expect(page.getByRole('table',{name:'Assigned applicants'})).toContainText('No matching records.')
  await page.goto('/recruiter/applicants/unknown')
  await expect(page.getByRole('heading',{name:'Applicant unavailable'})).toBeVisible()
  await expect(page.getByRole('link',{name:'Return to authorized applicants'})).toBeVisible()
  await page.goto('/recruiter/drives/unknown/edit')
  await expect(page.getByRole('heading',{name:'Drive unavailable'})).toBeVisible()
  await page.goto('/recruiter/drives/finch-junior')
  await expect(page.getByRole('heading',{name:'Drive unavailable'})).toBeVisible()
  await page.goto('/recruiter/drives/create')
  await page.getByRole('button',{name:'Save draft'}).click()
  await expect(page.getByRole('status').filter({hasText:'Enter a job title'})).toBeVisible()
})

test('system appearance follows OS and report controls work with keyboard and focus',async ({page})=>{
  await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'})
  await page.goto('/recruiter/reports')
  await page.getByRole('button',{name:'system theme'}).click()
  await expect(page.getByRole('button',{name:'system theme'})).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'})
  await expect(page.locator('html')).toHaveAttribute('data-theme','light')
  await page.getByRole('combobox',{name:'Report type'}).focus()
  await expect(page.getByRole('combobox',{name:'Report type'})).toBeFocused()
  await page.getByRole('combobox',{name:'Report type'}).press('ArrowDown')
  await page.getByRole('combobox',{name:'Report type'}).press('Enter')
  await expect(page.getByRole('combobox',{name:'Report type'})).not.toHaveValue('applicants')
  await expect(page.getByRole('heading',{name:/Report preview/})).toBeVisible()
  await expect(page.locator('#workspace-main')).toContainText('No matching records')
})

for(const width of [375,390,768,1024,1440]) {
  test(`data-heavy recruiter routes contain horizontal scrolling at ${width}px`,async ({page})=>{
    await page.setViewportSize({width,height:844})
    for(const route of ['applicants','pipeline','assessments','interviews','reports','analytics']) {
      await page.goto(`/recruiter/${route}`)
      const dimensions=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}))
      expect(dimensions.scroll,`${route} @ ${width}px`).toBeLessThanOrEqual(dimensions.viewport+1)
      await expect(page.locator('#workspace-main h1')).toBeVisible()
    }
  })
}
