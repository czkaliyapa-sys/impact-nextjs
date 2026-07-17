import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import sql from '@/lib/db';

export async function POST(req: Request) {
  const { full_name, username, email, password } = await req.json();
  if (!full_name || !username || !email || !password)
    return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });

  const existing = await sql('SELECT id FROM impact_admin_users LIMIT 1');
  if (existing.length > 0)
    return NextResponse.json({ error: 'Admin already exists. Delete /app/setup after use.' }, { status: 403 });

  const hash = await bcrypt.hash(password, 10);
  await sql(
    'INSERT INTO impact_admin_users (username,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,$5)',
    [username, email, hash, full_name, 'super_admin']
  );
  return NextResponse.json({ success: true });
}
