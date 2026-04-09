import { z } from 'zod'

const culturalDNASchema = z.object({
  targetAudience: z.string(),
  hashtags: z.array(z.string()),
  vibeLabel: z.string(),
  oneLiner: z.string(),
  doDont: z.array(z.object({ do: z.string(), dont: z.string() })).optional(),
  trendAlignmentScore: z.number().min(0).max(100).optional(),
})

const scriptSchema = z.object({
  hook: z.string(),
  body: z.string(),
  cta: z.string(),
  trendNote: z.string(),
  shotList: z.array(z.string()).optional(),
  onScreenText: z.array(z.string()).optional(),
})

const creatorSchema = z.object({
  name: z.string(),
  handle: z.string(),
  profileUrl: z.string(),
  matchScore: z.number().min(0).max(100),
  matchReasoning: z.string(),
  er: z.number().min(0).max(20),
  avgViews: z.string(),
  nicheAuthority: z.number().min(0).max(100),
  estimatedCPV: z.string(),
  projectedROI: z.string(),
})

const productVsMarketSchema = z.object({
  metric: z.string(),
  product: z.string(),
  marketAvg: z.string(),
  delta: z.string(),
})

const milestoneSchema = z.object({
  id: z.string(),
  label: z.string(),
  status: z.enum(['pending', 'active', 'done']),
})

const visionSchema = z.object({
  bullets: z.array(z.string()),
})

export const analyzeResponseSchema = z.object({
  culturalDNA: culturalDNASchema,
  script: scriptSchema,
  creators: z.array(creatorSchema),
  productVsMarket: z.array(productVsMarketSchema),
  trendSentiment: z.number().min(0).max(100),
  trendVelocity: z.array(z.object({ name: z.string(), value: z.number(), fill: z.string().optional() })),
  smartEscrow: z.object({
    contractHash: z.string(),
    milestones: z.array(milestoneSchema),
  }),
  globalHeatmap: z.object({
    regions: z.array(z.string()),
    summary: z.string(),
  }),
  vision: visionSchema.optional(),
})

export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>
