// A package observation is a sample, not one record per placed student.
export function summarizeCohorts(rows) {
  const eligible = rows.reduce((total, row) => total + row.eligible, 0)
  const placed = rows.reduce((total, row) => total + row.placed, 0)
  const amounts = rows.flatMap(row => row.packages)
  const campaigns = rows.flatMap(row => row.campaigns)
  return {
    eligible, placed, rate: eligible ? Math.round(100 * placed / eligible) : null,
    average: amounts.length ? Math.round(amounts.reduce((sum, value) => sum + value, 0) / amounts.length) : null,
    packages: amounts.length, campaigns: campaigns.length,
    companies: new Set(campaigns.map(campaign => campaign.companyId)).size,
  }
}
