import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = sp.get('q') ?? '';
  const location = sp.get('location') ?? '';
  const cats = sp.getAll('category[]');
  const regions = sp.getAll('region[]');
  const types = sp.getAll('type[]');
  const payMin = sp.get('pay_min') ? parseFloat(sp.get('pay_min')!) : null;
  const payMax = sp.get('pay_max') ? parseFloat(sp.get('pay_max')!) : null;
  const sort = sp.get('sort') ?? '';

  const conditions: string[] = ["status = 'active'"];
  const params: (string | number)[] = [];
  let pIdx = 1;

  if (q) {
    conditions.push(`(title ILIKE $${pIdx} OR description ILIKE $${pIdx+1} OR category ILIKE $${pIdx+2} OR tags ILIKE $${pIdx+3})`);
    const like = `%${q}%`;
    params.push(like, like, like, like); pIdx += 4;
  }
  if (location) {
    conditions.push(`(location ILIKE $${pIdx} OR region ILIKE $${pIdx+1})`);
    const like = `%${location}%`;
    params.push(like, like); pIdx += 2;
  }
  if (cats.length) {
    const ph = cats.map((_, i) => `$${pIdx + i}`).join(',');
    conditions.push(`category IN (${ph})`);
    params.push(...cats); pIdx += cats.length;
  }
  if (regions.length) {
    const ph = regions.map((_, i) => `$${pIdx + i}`).join(',');
    conditions.push(`region IN (${ph})`);
    params.push(...regions); pIdx += regions.length;
  }
  if (types.length) {
    const ph = types.map((_, i) => `$${pIdx + i}`).join(',');
    conditions.push(`type IN (${ph})`);
    params.push(...types); pIdx += types.length;
  }
  if (payMin !== null) {
    conditions.push(`(pay_max >= $${pIdx} OR pay_min >= $${pIdx+1})`);
    params.push(payMin, payMin); pIdx += 2;
  }
  if (payMax !== null) {
    conditions.push(`pay_min <= $${pIdx}`);
    params.push(payMax); pIdx++;
  }

  const orderSQL = sort === 'salary'
    ? 'pay_max DESC NULLS LAST, pay_min DESC NULLS LAST'
    : sort === 'closing'
    ? 'closing_date ASC NULLS LAST'
    : 'is_featured DESC, is_urgent DESC, created_at DESC';

  const jobs = await sql(
    `SELECT * FROM impact_jobs WHERE ${conditions.join(' AND ')} ORDER BY ${orderSQL}`,
    params
  );

  return NextResponse.json({ jobs });
}
