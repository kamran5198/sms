import { buildPrompt, offlineAnalyst } from "@/lib/suite/ai-prompts"

export const runtime = "nodejs"
export const maxDuration = 60

/*
  One secure AI endpoint for every simulator.
  Provider order: Gemini (free key) -> Groq (free key) -> built-in offline analyst.
  Keys live only in Vercel environment variables, never in the browser.
*/

async function callGemini(system: string, prompt: string, key: string) {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash"
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 2048 },
    }),
  })
  if (!r.ok) throw new Error(`Gemini ${r.status}`)
  const j = await r.json()
  const text = j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? ""
  if (!text.trim()) throw new Error("Gemini returned no text")
  return text
}

async function callGroq(system: string, prompt: string, key: string) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      temperature: 0.6,
      max_tokens: 2048,
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    }),
  })
  if (!r.ok) throw new Error(`Groq ${r.status}`)
  const j = await r.json()
  const text = j?.choices?.[0]?.message?.content ?? ""
  if (!text.trim()) throw new Error("Groq returned no text")
  return text
}

export async function POST(req: Request) {
  let body: { task?: string; payload?: unknown; prompt?: string; system?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const task = String(body.task || "generic").slice(0, 60)
  const built = buildPrompt(task, body.payload, typeof body.prompt === "string" ? body.prompt.slice(0, 12000) : undefined)
  const system = body.system ? String(body.system).slice(0, 2000) : built.system
  const prompt = built.prompt.slice(0, 14000)

  const errors: string[] = []
  const gemini = process.env.GEMINI_API_KEY
  const groq = process.env.GROQ_API_KEY

  if (gemini) {
    try {
      return Response.json({ text: await callGemini(system, prompt, gemini), source: "gemini" })
    } catch (e) {
      errors.push(String(e))
    }
  }
  if (groq) {
    try {
      return Response.json({ text: await callGroq(system, prompt, groq), source: "groq" })
    } catch (e) {
      errors.push(String(e))
    }
  }

  return Response.json({
    text: offlineAnalyst(task, body.payload),
    source: "offline",
    ...(errors.length ? { note: "AI providers failed; used the built-in analyst." } : {}),
  })
}

export async function GET() {
  return Response.json({
    ok: true,
    providers: { gemini: Boolean(process.env.GEMINI_API_KEY), groq: Boolean(process.env.GROQ_API_KEY) },
  })
}
