import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';

function randomHex(n: number): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < n; i++) result += chars[Math.floor(Math.random() * chars.length)];
  return result;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      job_id, first_name, last_name, email, phone, postcode, address,
      right_to_work, ni_number, experience, current_position, preferred_hours, driver,
      availability, compliance, cv_url, cover_letter, how_heard, earliest_start,
    } = body;

    if (!first_name || !last_name || !email || !phone || !postcode || !right_to_work || !experience || !preferred_hours || !driver) {
      return NextResponse.json({ error: 'Required fields are missing.' }, { status: 400 });
    }

    // Generate unique ref number
    let ref = '';
    for (let attempts = 0; attempts < 10; attempts++) {
      const candidate = 'IH-' + randomHex(6);
      const existing = await sql(`SELECT id FROM impact_applications WHERE ref_number=$1 LIMIT 1`, [candidate]);
      if (!existing.length) { ref = candidate; break; }
    }
    if (!ref) return NextResponse.json({ error: 'Could not generate ref number.' }, { status: 500 });

    await sql(`
      INSERT INTO impact_applications
        (ref_number, job_id, first_name, last_name, email, phone, postcode, address,
         right_to_work, ni_number, experience, current_position, preferred_hours, driver,
         availability, compliance, cv_url, cover_letter, how_heard, earliest_start)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
    `, [
      ref, job_id, first_name, last_name, email, phone, postcode, address || null,
      right_to_work, ni_number || null, experience, current_position || null, preferred_hours, driver,
      availability || null, compliance || null, cv_url || null,
      cover_letter || null, how_heard || null,
      earliest_start || null,
    ]);

    return NextResponse.json({ success: true, ref_number: ref });
  } catch (err: any) {
    console.error('Apply error:', err);
    return NextResponse.json({ error: 'Failed to submit application.' }, { status: 500 });
  }
}
