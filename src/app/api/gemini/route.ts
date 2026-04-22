import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash-8b']

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY
  if (!key) return NextResponse.json({ error: 'GEMINI_API_KEY not set' }, { status: 500 })

  const { prompt, systemPrompt, history } = await req.json()
  const genAI = new GoogleGenerativeAI(key)

  for (const modelName of MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        ...(systemPrompt ? { systemInstruction: systemPrompt } : {}),
      })
      let result
      if (history?.length > 0) {
        result = await model.startChat({ history }).sendMessage(prompt)
      } else {
        result = await model.generateContent(prompt)
      }
      return NextResponse.json({ text: result.response.text() })
    } catch (err: any) {
      const msg = err?.message || ''
      if (msg.includes('429') || msg.includes('404') || msg.includes('quota') || msg.includes('not found')) {
        console.warn(`[admitai] ${modelName} unavailable, trying next...`)
        continue
      }
      return NextResponse.json({ error: msg }, { status: 500 })
    }
  }
  return NextResponse.json({ error: 'All models quota exceeded. Get a new key at https://aistudio.google.com/app/apikey' }, { status: 503 })
}
