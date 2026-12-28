// One fictional campus and clock for the entire student demo.
export const now = '2027-02-14T09:00:00+05:30'
export const zone = 'Asia/Kolkata'
export const date = (value, time = false) => new Intl.DateTimeFormat('en-IN', {
  timeZone: zone, dateStyle: 'medium', ...(time && { timeStyle: 'short' }),
}).format(new Date(value))
export const lpa = amount => `₹${(amount / 100000).toFixed(2)} LPA`

export const academics = {
  institution: 'Lantern Vale Institute', registration: 'LV-DEMO-027', degree: 'B.Tech',
  department: 'Computer Science', year: 2027, cgpa: 8.03, grade10: 84, grade12: 80,
  active: 0, past: 1, verified: true, revision: 'academic-r2',
}
export const catalog = [
  ['java', 'Java', 'Programming languages'], ['python', 'Python', 'Programming languages'],
  ['react', 'React', 'Frontend development'], ['css', 'CSS', 'Frontend development'],
  ['spring', 'Spring Boot', 'Backend development'], ['sql', 'SQL', 'Databases'],
  ['docker', 'Docker', 'Cloud and DevOps'], ['stats', 'Statistics', 'Data science and AI'],
  ['algorithms', 'Algorithms', 'Core computer science'], ['writing', 'Technical writing', 'Professional skills'],
].map(([id, name, category]) => ({ id, name, category }))
export const roles = {
  Software: ['java', 'spring', 'sql'], Frontend: ['react', 'css', 'writing'],
  Data: ['python', 'sql', 'stats'], Platform: ['docker', 'java', 'algorithms'],
}
const companies = [
  ['Lumen Quay', 'Builds scheduling software for port operators.'],
  ['Fieldnote Studio', 'Designs interfaces for field research teams.'],
  ['Copper Finch', 'Develops reporting tools for manufacturers.'],
  ['Mosslight Cloud', 'Operates infrastructure for small software teams.'],
  ['Paper Kite Tools', 'Creates collaborative publishing tools.'],
].map(([name, overview], i) => ({ id: `company-${i + 1}`, name, overview }))
export const companyFor = drive => companies.find(c => c.id === drive.companyId)
const coreRounds = ['Application submitted', 'Eligibility screening', 'Technical interview', 'Final decision', 'Offer received']
const dataRounds = ['Application submitted', 'Online assessment', 'HR interview', 'Final decision', 'Offer received']
function drive(id, company, role, city, annual, day, rules = {}, extra = {}) {
  return {
    id, openingId: `opening-${id}`, companyId: `company-${company}`, role,
    title: `${role} associate`, location: city, annual, type: 'Full time',
    description: {
      Software: 'Build an API endpoint, write its integration tests and document how the team can maintain it.',
      Frontend: 'Implement a responsive workflow and test its keyboard navigation with the product team.',
      Data: 'Prepare a reproducible analysis of sample records and explain the quality limits of the data.',
      Platform: 'Package a service, review deployment logs and maintain its local development environment.',
    }[role],
    opened: '2027-02-01T09:00:00+05:30', deadline: `2027-02-${day}T17:00:00+05:30`,
    skills: roles[role], rounds: role === 'Data' ? dataRounds : coreRounds,
    criteria: { version: `${id}-v1`, cgpa: 7.5, grade10: 60, grade12: 60, active: 0, past: 2,
      departments: ['Computer Science', 'Electronics'], years: [2027], ...rules },
    ...extra,
  }
}
export const drives = [
  drive('quay-software', 1, 'Software', 'Pune', 900000, '18'),
  drive('fieldnote-ui', 2, 'Frontend', 'Remote', 850000, '22'),
  drive('finch-data', 3, 'Data', 'Chennai', 1150000, '25', { cgpa: 8.5 }, { dream: true }),
  drive('moss-platform', 4, 'Platform', 'Pune', 1350000, '28', { past: 0 }, { dream: true }),
  drive('kite-fellow', 5, 'Frontend', 'Remote', 600000, '20', {}, { type: 'Fixed term', skills: [] }),
  drive('quay-platform', 1, 'Platform', 'Mumbai', 1000000, '12'),
  drive('finch-junior', 3, 'Data', 'Chennai', 700000, '06'),
  drive('kite-software', 5, 'Software', 'Remote', 800000, '07'),
  drive('moss-data', 4, 'Data', 'Pune', 950000, '08'),
]
export const driveById = id => drives.find(item => item.id === id)
export const policies = {
  single: 'Single accepted offer',
  multiplier: 'Upgrade: at least 1.5× annual compensation',
  dream: 'Exception for designated dream drives',
  higher: 'Exception for strictly higher annual compensation',
}
export const campusPolicy = 'higher'
const studentId = 'lantern-demo-student'
export function applicationFor(item, status, stage, at) {
  return { id: `app-${item.id}`, studentId, driveId: item.id, openingId: item.openingId,
    criteriaVersion: item.criteria.version, revision: academics.revision, at, status, stage,
    history: [{ at, label: 'Application submitted' }] }
}
function seededApplication(id, status, stage, updates) {
  const item = driveById(id)
  const app = applicationFor(item, status, stage, '2027-02-03T10:00:00+05:30')
  return { ...app, history: [...app.history, ...updates.map(([day, label]) => ({ at: `2027-02-${day}T12:00:00+05:30`, label }))] }
}
const seedApplications = [
  seededApplication('quay-platform', 'Active', 2, [['06', 'Eligibility screening completed'], ['13', 'Technical interview scheduled']]),
  ...['finch-junior', 'kite-software'].map(id => seededApplication(id, 'Offered', 4, [['10', 'Recruitment rounds completed'], ['12', 'Offer received']])),
  seededApplication('moss-data', 'Unsuccessful', 1, [['09', 'Online assessment unsuccessful']]),
]
export const categories = ['Drives', 'Applications', 'Interviews', 'Offers', 'Verification', 'Deadlines', 'Announcements']
const seedNotices = [
  ['Drives', 'New software opening at Lumen Quay', 'drives/quay-software'],
  ['Applications', 'Platform application advanced', 'applications/app-quay-platform'],
  ['Interviews', 'Technical interview on 17 February', 'interviews'],
  ['Offers', 'Review your two offer letters', 'offers'],
  ['Verification', 'Academic revision verified', 'profile'],
  ['Deadlines', 'Lumen Quay closes on 18 February', 'drives/quay-software'],
]
export function initialState() {
  return {
    profile: { name: 'Mira Vale', email: 'mira@example.test', phone: '', location: 'Pune',
      summary: 'Interested in building useful tools for small teams.', interests: 'Developer tools',
      preferredRole: 'Software', preferredLocations: 'Pune, Remote', github: '', linkedin: '', portfolio: '',
      projects: 'Campus reading list', internships: '', certifications: '', achievements: '' },
    skills: { java: 'Practising', sql: 'Confident', react: 'Learning' }, resume: null,
    applications: structuredClone(seedApplications),
    interviews: [
      { id: 'iv-platform', applicationId: 'app-quay-platform', round: 2, at: '2027-02-17T10:30:00+05:30', status: 'Scheduled', mode: 'Online', venue: 'Fictional room: Quay Green', notes: 'Explain one project and practise tracing an API request.' },
      { id: 'iv-data', applicationId: 'app-finch-junior', round: 2, at: '2027-02-09T14:00:00+05:30', status: 'Completed', mode: 'On campus', venue: 'Demo Hall B', notes: 'Discuss teamwork and a data project.' },
    ],
    offers: ['finch-junior', 'kite-software'].map((id, i) => ({
      id: `offer-${id}`, applicationId: `app-${id}`, status: 'Pending', fixed: driveById(id).annual - 50000,
      variable: 50000, deadline: `2027-02-${19 + i}T17:00:00+05:30`, joins: '2027-07-01T09:00:00+05:30',
    })),
    notifications: seedNotices.map(([category, title, path], i) => ({ id: `notice-${i}`, category, title, path, read: i === 4, at: now })),
    preferences: Object.fromEntries(categories.map(key => [key, true])),
  }
}

// Historical observations are independent of the current student's recruitment cycle.
export const cohorts = [
  [2024, 'Computer Science', 90, 64, [620000, 680000, 720000], [0, 1, 2]],
  [2024, 'Electronics', 60, 38, [550000, 600000], [2, 3]],
  [2025, 'Computer Science', 96, 72, [700000, 810000, 850000], [0, 1, 3]],
  [2025, 'Electronics', 68, 44, [560000, 650000], [0, 3]],
  [2026, 'Computer Science', 100, 82, [720000, 890000, 970000, 1050000], [0, 1, 2, 3]],
  [2026, 'Electronics', 72, 51, [620000, 710000, 760000], [0, 2, 4]],
].map(([year, department, eligible, placed, packages, driveIndices]) => ({
  year, department, eligible, placed, packages,
  campaigns: driveIndices.map(i => ({ companyId: drives[i].companyId, skills: drives[i].skills })),
}))
