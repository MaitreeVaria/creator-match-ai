import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { randomBytes } from 'crypto'
import { analyzeResponseSchema } from '@/lib/schema'
import { REAL_CREATORS } from '@/lib/creators'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

const CREATOR_POOL_JSON = JSON.stringify(
  REAL_CREATORS.map((c) => ({ name: c.name, handle: c.handle, niche: c.niche, er: c.er, avgViews: c.avgViews, authority: c.authority }))
)

function generateContractHash(): string {
  const hex = randomBytes(8).toString('hex')
  return `0x${hex}...${hex.slice(0, 6)}`
}

export async function POST(request: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: 'OPENAI_API_KEY is not set. Add it to .env.local.' },
      { status: 500 }
    )
  }

  try {
    const body = await request.json()
    const { productDescription, imageBase64, persona } = body as {
      productDescription?: string
      imageBase64?: string | null
      persona?: string
    }

    const description = productDescription?.trim() || 'No description provided.'
    const personaLabel = persona?.trim() || 'Trend-conscious shoppers'

    const systemPrompt = `You are a TikTok Shop Command Center AI. Given a product description (and optionally a product image), return JSON only (no markdown).

1. culturalDNA: Analyze the product's "Cultural DNA" — targetAudience (one short sentence), hashtags (3-5, e.g. #TechTok #CleanGirl), vibeLabel (one word), oneLiner (one punchy sentence describing the vibe).

2. script: Viral script engine with hook (first 3 sec), body (main value/benefit 2-3 sentences), cta (call to action), trendNote (current trend it fits).

3. creators: Pick the TOP 15 best-matching creators from this EXACT list (use EXACT name and handle from the list). For each: name, handle, matchScore (1-100), matchReasoning (2 sentences why they fit), er (use the pool's er number), avgViews (use the pool's avgViews), nicheAuthority (use the pool's authority), estimatedCPV (e.g. "$0.02"), projectedROI (e.g. "2.4x"). Return as many as 15 in descending match order.
Creator pool: ${CREATOR_POOL_JSON}

4. productVsMarket: "Product vs. Market Average" — array of 3-4 objects: metric (e.g. "CPV", "Engagement", "Conversion Lift"), product (your product estimate), marketAvg (category average), delta (e.g. "-12%" or "+1.2x").

5. trendSentiment: Number 85-99 (positive trend sentiment %).

6. trendVelocity: Array of 5-7 objects for a time-series chart: name (e.g. "Mon", "Tue", or "W1" "W2"), value (number 20-100). Represents trend momentum over time.

7. globalHeatmap: regions (array of 2-4 region names where this product is trending, e.g. "UK", "SE Asia", "Brazil"), summary (one sentence e.g. "Rising in UK & SE Asia").

8. vision: If a product image is provided, add a quick visual summary of what you see in the image: { "bullets": ["short bullet 1", "short bullet 2", "short bullet 3"] }. Focus on product type, materials/finish, aesthetic, and any clear visual hook (e.g. "satisfying pour", "before/after", "magnetic close").

Respond ONLY with valid JSON in this exact shape:
{
  "culturalDNA": { "targetAudience": "", "hashtags": [], "vibeLabel": "", "oneLiner": "" },
  "script": { "hook": "", "body": "", "cta": "", "trendNote": "" },
  "creators": [ { "name": "", "handle": "", "matchScore": 0, "matchReasoning": "", "er": 0, "avgViews": "", "nicheAuthority": 0, "estimatedCPV": "", "projectedROI": "" } ],
  "productVsMarket": [ { "metric": "", "product": "", "marketAvg": "", "delta": "" } ],
  "trendSentiment": 0,
  "trendVelocity": [ { "name": "", "value": 0 } ],
  "globalHeatmap": { "regions": [], "summary": "" },
  "vision": { "bullets": [] }
}`

    const userText = `Product: ${description}\nTarget persona: ${personaLabel}${imageBase64 ? '\n(An image is attached: describe what you see and use it to inform the analysis.)' : ''}`

    const completion = await openai.chat.completions.create({
      model: 'gpt-5.2',
      messages: imageBase64
        ? [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: [
                { type: 'text', text: userText },
                {
                  type: 'image_url',
                  image_url: {
                    url: imageBase64,
                  },
                },
              ],
            },
          ]
        : [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userText },
          ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    })

    const raw = completion.choices[0]?.message?.content
    if (!raw) {
      return NextResponse.json(
        { error: 'No response from AI' },
        { status: 500 }
      )
    }

    type RawParsed = {
      culturalDNA?: { targetAudience?: string; hashtags?: string[]; vibeLabel?: string; oneLiner?: string }
      script?: { hook?: string; body?: string; cta?: string; trendNote?: string }
      creators?: Array<Record<string, unknown>>
      productVsMarket?: Array<{ metric?: string; product?: string; marketAvg?: string; delta?: string }>
      trendSentiment?: number
      trendVelocity?: Array<{ name?: string; value?: number }>
      globalHeatmap?: { regions?: string[]; summary?: string }
      vision?: { bullets?: string[] }
    }
    const parsed: RawParsed = JSON.parse(raw)

    const contractHash = generateContractHash()
    const milestones = [
      { id: '1', label: 'Content Approval', status: 'done' as const },
      { id: '2', label: 'Post Verification', status: 'active' as const },
      { id: '3', label: 'Auto-Release Funds', status: 'pending' as const },
    ]

    const creatorPoolByName = new Map(REAL_CREATORS.map((c) => [c.name.toLowerCase().trim(), c]))
    const creatorPoolByHandle = new Map(REAL_CREATORS.map((c) => [c.handle.toLowerCase(), c]))
    const TIKTOK_BASE = 'https://www.tiktok.com/@'

    const rawCreators = Array.isArray(parsed.creators) ? parsed.creators : []
    const creators = rawCreators
      .slice(0, 15)
      .map((c: Record<string, unknown>) => {
        const name = String(c?.name ?? '').trim()
        const handle = String(c?.handle ?? '').trim()
        const lookup = creatorPoolByName.get(name.toLowerCase()) ??
          creatorPoolByHandle.get(handle.toLowerCase())
        const base = lookup ?? REAL_CREATORS[0]
        const safeHandle = /^[\w.]+$/.test(handle) ? handle : base.handle
        return {
          name: base.name,
          handle: safeHandle,
          profileUrl: `${TIKTOK_BASE}${safeHandle}`,
          matchScore: typeof c.matchScore === 'number' ? Math.min(100, Math.max(0, c.matchScore)) : 88,
          matchReasoning: typeof c.matchReasoning === 'string' ? c.matchReasoning : 'Strong alignment with product niche.',
          er: typeof c.er === 'number' ? c.er : base.er,
          avgViews: typeof c.avgViews === 'string' ? c.avgViews : base.avgViews,
          nicheAuthority: typeof c.nicheAuthority === 'number' ? Math.min(100, c.nicheAuthority) : base.authority,
          estimatedCPV: typeof c.estimatedCPV === 'string' ? c.estimatedCPV : '$0.03',
          projectedROI: typeof c.projectedROI === 'string' ? c.projectedROI : '2.0x',
        }
      })

    const productVsMarket = Array.isArray(parsed.productVsMarket)
      ? parsed.productVsMarket.slice(0, 4)
      : [
          { metric: 'CPV', product: '$0.02', marketAvg: '$0.04', delta: '-50%' },
          { metric: 'Engagement', product: '5.2%', marketAvg: '4.1%', delta: '+1.3x' },
          { metric: 'Conversion Lift', product: '2.4x', marketAvg: '1.8x', delta: '+33%' },
        ]

    const trendVelocity = Array.isArray(parsed.trendVelocity)
      ? parsed.trendVelocity.map((d) => ({ ...d, fill: '#FE2C55' }))
      : [
          { name: 'W1', value: 42, fill: '#FE2C55' },
          { name: 'W2', value: 58, fill: '#FE2C55' },
          { name: 'W3', value: 71, fill: '#FE2C55' },
          { name: 'W4', value: 65, fill: '#FE2C55' },
          { name: 'W5', value: 88, fill: '#FE2C55' },
          { name: 'W6', value: 94, fill: '#FE2C55' },
        ]

    const visionBullets = Array.isArray(parsed.vision?.bullets)
      ? parsed.vision.bullets.filter((b) => typeof b === 'string' && b.trim().length > 0)
      : []

    const result = {
      culturalDNA: {
        targetAudience: parsed.culturalDNA?.targetAudience ?? 'Trend-conscious young adults',
        hashtags: Array.isArray(parsed.culturalDNA?.hashtags) ? parsed.culturalDNA.hashtags : ['#TikTokShop', '#Viral'],
        vibeLabel: parsed.culturalDNA?.vibeLabel ?? 'Trendy',
        oneLiner: parsed.culturalDNA?.oneLiner ?? 'Built for the FYP.',
      },
      script: {
        hook: parsed.script?.hook ?? 'POV: You just found the one thing you didn’t know you needed.',
        body: parsed.script?.body ?? 'Show the main benefit in 5–10 seconds with clear visuals.',
        cta: parsed.script?.cta ?? 'Link in bio. Tap to shop.',
        trendNote: parsed.script?.trendNote ?? 'Fits POV and GRWM trends.',
      },
      creators,
      productVsMarket,
      trendSentiment:
        typeof parsed.trendSentiment === 'number'
          ? Math.min(99, Math.max(85, parsed.trendSentiment))
          : 94,
      trendVelocity,
      smartEscrow: {
        contractHash,
        milestones,
      },
      globalHeatmap: {
        regions: Array.isArray(parsed.globalHeatmap?.regions) ? parsed.globalHeatmap.regions : ['UK', 'SE Asia', 'US'],
        summary: parsed.globalHeatmap?.summary ?? 'Rising in UK & SE Asia.',
      },
      vision: {
        bullets:
          visionBullets.length > 0
            ? visionBullets
            : imageBase64
            ? [
                'Detected a clear product shot suitable for TikTok.',
                'Visual style appears polished enough for FYP-ready content.',
                'Potential visual hook (e.g. unboxing, reveal, or transformation) visible in frame.',
              ]
            : [],
      },
    }

    const validated = analyzeResponseSchema.safeParse(result)
    if (!validated.success) {
      console.error('Analyze response validation failed:', validated.error.flatten())
      return NextResponse.json(
        { error: 'Analysis response validation failed. Please try again.', details: validated.error.flatten() },
        { status: 422 }
      )
    }

    return NextResponse.json(validated.data)
  } catch (err) {
    console.error('Analyze API error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Analysis failed' },
      { status: 500 }
    )
  }
}
