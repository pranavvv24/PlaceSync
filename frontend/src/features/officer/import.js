import { safeSpreadsheetValue } from '../recruiter/reports'

export const importFields = ['registration', 'name', 'department', 'year', 'degree', 'cgpa', 'grade10', 'grade12', 'active', 'past']
export const departments = ['Computer Science', 'Electronics']
const identifier = /^[A-Z0-9][A-Z0-9-]{3,31}$/i

// RFC-style quoted cells, escaped quotes and CRLF; reject broken quoting rather than guessing columns.
export function parseStudentCsv(text) {
  if (typeof text !== 'string' || text.length > 1024 * 1024) throw new Error('CSV must be at most 1 MiB.')
  const rows = []
  let row = [], cell = '', quoted = false, closed = false
  const source = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < source.length; i++) {
    const ch = source[i]
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') { quoted = false; closed = true }
      else cell += ch
    } else if (ch === '"' && !cell && !closed) quoted = true
    else if (ch === ',') { row.push(cell); cell = ''; closed = false }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && source[i + 1] === '\n') i++
      row.push(cell)
      if (row.some(value => value.trim())) rows.push(row)
      row = []; cell = ''; closed = false
    } else if (closed || ch === '"') throw new Error(`Malformed CSV quoting near row ${rows.length + 1}.`)
    else cell += ch
  }
  if (quoted) throw new Error('Malformed CSV: an unclosed quoted field was found.')
  if (cell || row.length) { row.push(cell); if (row.some(value => value.trim())) rows.push(row) }
  if (!rows.length || rows.length > 501) throw new Error('CSV must have a header and no more than 500 records.')
  if (rows.some(row => row.length !== rows[0].length)) throw new Error('CSV rows have different column counts.')
  if (new Set(rows[0].map(value => value.trim().toLowerCase())).size !== rows[0].length) throw new Error('CSV headers must be unique.')
  return { headers: rows[0].map(value => value.trim()), rows: rows.slice(1) }
}

export function previewStudentImport(parsed, mapping, existing) {
  if (importFields.some(field => !Number.isInteger(mapping[field]) || mapping[field] < 0 || mapping[field] >= parsed.headers.length)) throw new Error('Map every required academic field.')
  if (new Set(importFields.map(field => mapping[field])).size !== importFields.length) throw new Error('Each CSV column may be mapped once.')
  const known = new Set(existing.map(student => student.registration.toUpperCase()))
  const seen = new Set()
  return parsed.rows.map((cells, index) => {
    const value = Object.fromEntries(importFields.map(field => [field, cells[mapping[field]].trim()]))
    const errors = []
    if (!identifier.test(value.registration)) errors.push('Invalid student identifier.')
    if (known.has(value.registration.toUpperCase())) errors.push('Student identifier already exists.')
    if (seen.has(value.registration.toUpperCase())) errors.push('Duplicate student identifier in file.')
    seen.add(value.registration.toUpperCase())
    if (!value.name || value.name.length > 100) errors.push('Name is required (at most 100 characters).')
    if (!departments.includes(value.department)) errors.push('Department is not recognized.')
    if (!value.degree || value.degree.length > 60) errors.push('Degree is required (at most 60 characters).')
    const year = Number(value.year), cgpa = Number(value.cgpa), grade10 = Number(value.grade10), grade12 = Number(value.grade12)
    const active = Number(value.active), past = Number(value.past)
    if (!/^\d{4}$/.test(value.year) || year < 2020 || year > 2040) errors.push('Graduation year must be 2020–2040.')
    if (!value.cgpa || !Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) errors.push('CGPA must be 0–10.')
    for (const [key, number] of [['grade10', grade10], ['grade12', grade12]])
      if (!value[key] || !Number.isFinite(number) || number < 0 || number > 100) errors.push(`${key} must be 0–100.`)
    for (const [key, number] of [['active', active], ['past', past]])
      if (!/^\d+$/.test(value[key]) || !Number.isSafeInteger(number) || number > 30) errors.push(`${key} must be a whole number from 0–30.`)
    return { row: index + 2, value: { ...value, year, cgpa, grade10, grade12, active, past }, errors }
  })
}

export function importErrorCsv(preview) {
  const quote = value => `"${String(safeSpreadsheetValue(value)).replaceAll('"', '""')}"`
  return '\uFEFF' + ['Row', 'Identifier', 'Errors'].map(quote).join(',') + '\r\n' +
    preview.filter(item => item.errors.length).map(item => [item.row, item.value.registration, item.errors.join('; ')].map(quote).join(',')).join('\r\n') + '\r\n'
}
