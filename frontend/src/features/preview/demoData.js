// Fictional Phase 2A fixtures. Dates use a fixed reference, not today's clock.
export const demoDate = '14 February 2027'
export const drives = [
  { id: 'meridian', company: 'Meridian Systems', initials: 'MS', role: 'Associate software engineer', location: 'Bengaluru', package: '₹9.5 LPA', deadline: '18 Feb', eligible: true, skills: ['Java', 'SQL', 'React', 'Git'] },
  { id: 'northstar', company: 'Northstar Labs', initials: 'NL', role: 'Frontend engineer', location: 'Hybrid · Pune', package: '₹8.0 LPA', deadline: '21 Feb', eligible: true, skills: ['React', 'JavaScript', 'CSS'] },
  { id: 'vertex', company: 'Vertex Analytics', initials: 'VA', role: 'Graduate data analyst', location: 'Hyderabad', package: '₹7.2 LPA', deadline: '24 Feb', eligible: false, skills: ['Python', 'SQL'] },
  { id: 'cedar', company: 'Cedar Networks', initials: 'CN', role: 'Cloud associate', location: 'Chennai', package: '₹8.6 LPA', deadline: '26 Feb', eligible: true, skills: ['Linux', 'Docker'] },
  { id: 'orbit', company: 'Orbit Works', initials: 'OW', role: 'Product engineer', location: 'Remote', package: '₹10.0 LPA', deadline: '28 Feb', eligible: false, skills: ['React', 'Java'] },
]
export const applications = [
  { id: 'a1', driveId: 'meridian', stage: 'Interview', tone: 'info', updated: '13 Feb' },
  { id: 'a2', driveId: 'northstar', stage: 'Assessment', tone: 'warning', updated: '12 Feb' },
  { id: 'a3', driveId: 'cedar', stage: 'Submitted', tone: 'neutral', updated: '11 Feb' },
]
export const interviews = [{ company: 'Meridian Systems', date: '17 Feb', time: '10:30–11:15 AM IST', round: 'Technical interview', mode: 'Online · demonstration' }]
export const skillCoverage = { matched: ['Java', 'SQL', 'React', 'Git', 'JavaScript', 'CSS'], missing: ['Spring Boot', 'Docker'] }
