import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, email, message } = body;

    // Basic validation
    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: 'Name and phone are required.' },
        { status: 400 }
      );
    }

    // Log the enquiry (email sending can be added later)
    console.log('[Contact Enquiry]', {
      name,
      phone,
      email: email || '(not provided)',
      message: message || '(not provided)',
      timestamp: new Date().toISOString(),
    });

    // TODO: Send email notification via nodemailer / Resend / SendGrid
    // TODO: Optionally save to database

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Contact API Error]', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error.' },
      { status: 500 }
    );
  }
}
