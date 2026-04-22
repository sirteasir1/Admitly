import { NextResponse } from 'next/server'

export async function GET() {
  const key = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || ''
  return NextResponse.json({
    keySet: !!key,
    keyPrefix: key ? key.substring(0, 12) + '...' : 'NOT SET',
    keyLength: key.length,
    envFile: '.env.local should be in project root',
  })
}
