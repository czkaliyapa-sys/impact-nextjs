import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import sql from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { first_name, last_name, email, phone, password } = await req.json();

    if (!first_name || !last_name || !email || !password) {
      return NextResponse.json({ error: 'Required fields are missing.' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    }

    const existing = await sql(`SELECT id FROM impact_users WHERE email=$1 LIMIT 1`, [email]);
    if (existing.length) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    }

    const hash = await bcrypt.hash(password, 12);
    await sql(
      `INSERT INTO impact_users (first_name, last_name, email, phone, password_hash) VALUES ($1,$2,$3,$4,$5)`,
      [first_name, last_name, email, phone || null, hash]
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Registration failed.' }, { status: 500 });
  }
}
