import { query } from '@/lib/db'
import seedData from '@/data/democracy_records_seed_curated.json'
import ITDNHOApp from '@/components/ITDNHOApp'
function normalise(r: any) {
  return { ...r, date: r.date_start || r.date, year: r.date_start ? parseInt(r.date_start.slice(0,4)) : r.year, what: r.what_happened || r.what, why: r.why_it_matters || r.why, category: r.category_tags || r.category || [], institution: r.institution_tags || r.institution || [], preamble: r.preamble_tags || r.preamble || [] }
}
async function getRecords() {
  try {
    const records = await query(`SELECT * FROM records WHERE status = 'Published' ORDER BY date_start DESC`)
    const source = records.length > 0 ? records : (seedData as any).records
    return (source as any[]).map(normalise)
  } catch { return ((seedData as any).records as any[]).map(normalise) }
}
export default async function Home() {
  const records = await getRecords()
  return <ITDNHOApp initialRecords={records} />
}
