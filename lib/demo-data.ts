import type { AnalyzeResponse } from './schema'
import { REAL_CREATORS } from './creators'

const TIKTOK_BASE = 'https://www.tiktok.com/@'

const REASONING_TEMPLATES = [
  'Strong fit for this product category; audience aligns with target demographic.',
  'High engagement in this niche; content style matches brand voice.',
  'Cost-effective option with solid reach; good for testing campaigns.',
  'Mass reach and broad appeal; best for brand awareness.',
  'Niche authority drives trust; converts well for considered purchases.',
  'Trend-forward content; fits current FYP patterns.',
  'Lifestyle overlap with product use case; authentic fit.',
  'Entertainment value drives shares; strong viral potential.',
]

/** Build a long list of creators from REAL_CREATORS with varied stats for demo. */
function buildDemoCreators(): AnalyzeResponse['creators'] {
  const cpvOptions = ['$0.006', '$0.008', '$0.010', '$0.012', '$0.014', '$0.018', '$0.022', '$0.028']
  const roiOptions = ['2.0x', '2.2x', '2.4x', '2.6x', '2.8x', '3.0x', '3.1x', '3.2x']
  return REAL_CREATORS.map((c, i) => ({
    name: c.name,
    handle: c.handle,
    profileUrl: `${TIKTOK_BASE}${c.handle}`,
    matchScore: Math.min(98, 70 + (i % 29)),
    matchReasoning: REASONING_TEMPLATES[i % REASONING_TEMPLATES.length],
    er: c.er,
    avgViews: c.avgViews,
    nicheAuthority: c.authority,
    estimatedCPV: cpvOptions[i % cpvOptions.length],
    projectedROI: roiOptions[i % roiOptions.length],
  }))
}

/** Deterministic demo payload when API fails or demo fallback is used. */
export function getDemoAnalysisPayload(productName?: string): AnalyzeResponse {
  return {
    culturalDNA: {
      targetAudience: 'Gen Z and millennial shoppers who discover products on TikTok.',
      hashtags: ['#TikTokShop', '#CleanGirl', '#GRWM', '#POV', '#ViralFinds'],
      vibeLabel: 'Trendy',
      oneLiner: 'Built for the FYP — authentic, scroll-stopping, and conversion-ready.',
      doDont: [
        { do: 'Lead with the product in frame in the first 1–2 sec', dont: 'Don’t bury the hook in text or long intro' },
        { do: 'Use trending audio or a clear voiceover', dont: 'Don’t use muted or unclear audio' },
        { do: 'Show one clear benefit and one CTA', dont: 'Don’t list more than 2–3 features' },
      ],
      trendAlignmentScore: 94,
    },
    script: {
      hook: 'POV: You just found the one thing you didn’t know you needed.',
      body: 'Show the main benefit in 5–10 seconds with clear visuals. Highlight one key differentiator. Keep energy high and pace quick.',
      cta: 'Link in bio. Tap to shop before it’s gone.',
      trendNote: 'Aligns with POV and GRWM trends; best posted 7–9 PM local.',
      shotList: ['Open on product in hand or on desk', 'Quick cut to feature close-up (e.g. battery icon)', 'You or creator using product', 'End frame with CTA text overlay'],
      onScreenText: ['"24hr battery"', '"Link in bio"', '"Tap to shop"'],
    },
    creators: buildDemoCreators(),
    productVsMarket: [
      { metric: 'CPV', product: '$0.015', marketAvg: '$0.032', delta: '-53%' },
      { metric: 'Engagement', product: '5.2%', marketAvg: '4.1%', delta: '+1.3x' },
      { metric: 'Conversion Lift', product: '2.4x', marketAvg: '1.8x', delta: '+33%' },
      { metric: 'Payback Period', product: '14 days', marketAvg: '21 days', delta: '-7 days' },
    ],
    trendSentiment: 94,
    trendVelocity: [
      { name: 'D1', value: 62 },
      { name: 'D3', value: 68 },
      { name: 'D5', value: 71 },
      { name: 'D7', value: 75 },
      { name: 'D9', value: 82 },
      { name: 'D11', value: 88 },
      { name: 'D14', value: 94 },
    ].map((d) => ({ ...d, fill: '#0D9488' })),
    smartEscrow: {
      contractHash: '0x7a4f2e1c9b...3d8e',
      milestones: [
        { id: '1', label: 'Content Approval', status: 'done' },
        { id: '2', label: 'Post Verification', status: 'active' },
        { id: '3', label: 'Auto-Release Funds', status: 'pending' },
      ],
    },
    globalHeatmap: {
      regions: ['US', 'UK', 'SE Asia', 'Brazil'],
      summary: 'Rising in US and SE Asia; steady in UK. Brazil showing early momentum.',
    },
    vision: {
      bullets: [
        'Wireless in‑ear earbuds in matte finish.',
        'Lifestyle shoot on clean, minimal desk setup.',
        'Clear visual hook: charging case opening + LED/battery moment.',
      ],
    },
  }
}

export const EXAMPLE_PRODUCT = {
  productName: 'AuraBuds Pro',
  description: 'Wireless earbuds with 32hr battery, ANC, and transparency mode. Perfect for students and commuters. Comes in matte black and cream.',
  persona: 'Tech early adopters',
  price: '79',
  category: 'Electronics',
  region: 'US',
}

export const PERSONAS = [
  'Trend-conscious shoppers',
  'Gen Z / Millennial',
  'Beauty & lifestyle',
  'Tech early adopters',
  'Budget-conscious',
] as const

export const CATEGORIES = [
  'Electronics',
  'Beauty',
  'Fashion',
  'Home',
  'Fitness',
  'Food & Beverage',
  'Other',
] as const

export const REGIONS = ['US', 'UK', 'EU', 'SE Asia', 'LATAM', 'ANZ'] as const
