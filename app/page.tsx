'use client'

import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import {
  Upload,
  Sparkles,
  Quote,
  Users,
  Shield,
  CheckCircle2,
  Circle,
  Clock,
  BarChart3,
  Globe,
  Copy,
  RefreshCw,
  FileCheck,
  ExternalLink,
  ChevronRight,
  Zap,
  TrendingUp,
  DollarSign,
  Eye,
  Award,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import Tabs from '@/components/ui/Tabs'
import Stepper from '@/components/ui/Stepper'
import MetricCard from '@/components/ui/MetricCard'
import { SkeletonCard, SkeletonChart } from '@/components/ui/Skeleton'
import Drawer from '@/components/ui/Drawer'
import Timeline, { type TimelineItem } from '@/components/ui/Timeline'
import { analyzeResponseSchema, type AnalyzeResponse } from '@/lib/schema'
import { getDemoAnalysisPayload, EXAMPLE_PRODUCT, PERSONAS, CATEGORIES, REGIONS } from '@/lib/demo-data'

const ANALYSIS_STEPS = [
  'Scanning FYP…',
  'Analyzing Product Visuals…',
  'Fetching Creator ROI Data…',
  'Generating Brief…',
]

const CREATOR_TABS = [
  { id: 'top', label: 'Top Matches' },
  { id: 'budget', label: 'Budget Friendly' },
  { id: 'reach', label: 'High Reach' },
]

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.2 },
}

/** Parse CPV string e.g. "$0.018" to number for sorting. */
function parseCPV(cpv: string): number {
  const n = parseFloat(cpv.replace(/[^0-9.]/g, ''))
  return Number.isFinite(n) ? n : 999
}

/** Parse views string e.g. "8.2M", "45M" to number for sorting. */
function parseViews(views: string): number {
  const m = views.replace(/,/g, '').trim().toUpperCase()
  const match = m.match(/^([0-9.]+)\s*([KM])?$/i)
  if (!match) return 0
  const num = parseFloat(match[1])
  const unit = match[2]
  if (unit === 'K') return num * 1e3
  if (unit === 'M') return num * 1e6
  return num
}

function buildOutreachMessage(params: {
  creator: AnalyzeResponse['creators'][0]
  productName: string
  persona: string
  region: string
}) {
  const { creator, productName, persona, region } = params
  const safeName = productName || 'our TikTok Shop product'
  const audience = persona || 'your audience'
  const market = region || 'your primary markets'

  return (
    `Hey ${creator.name},\n\n` +
    `We’re working on ${safeName} and think you’d be an incredible fit based on your content and audience.\n\n` +
    `Here’s what we have in mind:\n` +
    `• 1x TikTok video posted natively on your account\n` +
    `• Hook focused on a strong “TikTok made me buy it” moment\n` +
    `• Clear demo of the key benefit in the first 3–5 seconds\n\n` +
    `Timing & usage:\n` +
    `• Draft within 5–7 days of agreement\n` +
    `• 30–60 days of paid usage rights on TikTok Spark Ads\n` +
    `• Posting window optimized for your audience in ${market}\n\n` +
    `If you’re open to this, we’d love to align on:\n` +
    `• Rate and payment terms\n` +
    `• Any creative guardrails or “must-have”s on your side\n` +
    `• Final deliverables and timeline\n\n` +
    `Looking forward to hearing your thoughts and making something high-performing for ${audience} together.\n\n` +
    `Thanks!\n` +
    `– Your TikTok Shop team`
  )
}

export default function HomePage() {
  const [productName, setProductName] = useState('')
  const [productDescription, setProductDescription] = useState('')
  const [persona, setPersona] = useState<string>(PERSONAS[0])
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState<string>(CATEGORIES[0])
  const [region, setRegion] = useState<string>(REGIONS[0])
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progressStep, setProgressStep] = useState(0)
  const [result, setResult] = useState<AnalyzeResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [creatorTab, setCreatorTab] = useState('top')
  const [expandedCreator, setExpandedCreator] = useState<AnalyzeResponse['creators'][0] | null>(null)
  const [drawerCreator, setDrawerCreator] = useState<AnalyzeResponse['creators'][0] | null>(null)
  const [drawerMode, setDrawerMode] = useState<'collab' | 'contract' | null>(null)
  const [activityLog, setActivityLog] = useState<TimelineItem[]>([])
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const logEndRef = useRef<HTMLDivElement>(null)

  const addLog = useCallback((item: Omit<TimelineItem, 'id'>) => {
    setActivityLog((prev) => [...prev, { ...item, id: `log-${Date.now()}` }])
  }, [])

  const copyToClipboard = useCallback(async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopyFeedback(label)
      setTimeout(() => setCopyFeedback(null), 2000)
    } catch {
      setCopyFeedback('Copy failed')
    }
  }, [])

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activityLog])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleFile = useCallback((file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result)
        setImageDataUrl(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files?.[0] ?? null
      handleFile(file)
    },
    [handleFile]
  )

  const loadExample = useCallback(() => {
    setProductName(EXAMPLE_PRODUCT.productName)
    setProductDescription(EXAMPLE_PRODUCT.description)
    setPersona(EXAMPLE_PRODUCT.persona)
    setPrice(EXAMPLE_PRODUCT.price)
    setCategory(EXAMPLE_PRODUCT.category)
    setRegion(EXAMPLE_PRODUCT.region)
    setImagePreview(null)
    setImageDataUrl(null)
    setError(null)
  }, [])

  const runAnalysis = useCallback(async () => {
    setError(null)
    setResult(null)
    setIsAnalyzing(true)
    setProgressStep(0)
    setActivityLog([])
    addLog({ icon: <Zap className="h-4 w-4" />, title: 'Analysis started', timestamp: new Date().toISOString().slice(11, 19), meta: 'Product submitted for analysis', payload: JSON.stringify({ productName: productName || 'Untitled', persona, region }, null, 2) })

    let step = 0
    progressRef.current = setInterval(() => {
      step += 1
      setProgressStep(Math.min(step, 4))
      if (step >= 4 && progressRef.current) {
        clearInterval(progressRef.current)
        progressRef.current = null
      }
    }, 600)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productDescription: productDescription || 'Product (no description)',
          imageBase64: imageDataUrl || undefined,
          persona,
        }),
      })
      const data = await res.json()

      if (progressRef.current) {
        clearInterval(progressRef.current)
        progressRef.current = null
      }
      setProgressStep(4)

      if (!res.ok) {
        // If the live API fails or returns invalid data, silently fall back to a deterministic demo payload.
        const demo = getDemoAnalysisPayload()
        const validatedDemo = analyzeResponseSchema.safeParse(demo)
        if (validatedDemo.success) {
          setResult(validatedDemo.data)
          addLog({
            icon: <CheckCircle2 className="h-4 w-4" />,
            title: 'Creators ranked',
            meta: `${validatedDemo.data.creators.length} matches`,
          })
          addLog({ icon: <Quote className="h-4 w-4" />, title: 'Brief generated' })
          addLog({
            icon: <FileCheck className="h-4 w-4" />,
            title: 'Contract initiated',
            timestamp: new Date().toISOString().slice(11, 19),
            meta: validatedDemo.data.smartEscrow.contractHash,
            payload: JSON.stringify({ contractHash: validatedDemo.data.smartEscrow.contractHash }, null, 2),
          })
          return
        }
        throw new Error(data.error || 'Analysis failed')
      }

      const validated = analyzeResponseSchema.safeParse(data)
      if (!validated.success) {
        const demo = getDemoAnalysisPayload()
        const demoValidated = analyzeResponseSchema.safeParse(demo)
        if (demoValidated.success) {
          setResult(demoValidated.data)
          addLog({
            icon: <CheckCircle2 className="h-4 w-4" />,
            title: 'Creators ranked',
            meta: `${demoValidated.data.creators.length} matches`,
          })
          addLog({ icon: <Quote className="h-4 w-4" />, title: 'Brief generated' })
          addLog({
            icon: <FileCheck className="h-4 w-4" />,
            title: 'Contract initiated',
            timestamp: new Date().toISOString().slice(11, 19),
            meta: demoValidated.data.smartEscrow.contractHash,
            payload: JSON.stringify({ contractHash: demoValidated.data.smartEscrow.contractHash }, null, 2),
          })
          return
        }
        throw new Error('Invalid response from server. Try again.')
      }

      setResult(validated.data)
      addLog({
        icon: <CheckCircle2 className="h-4 w-4" />,
        title: 'Creators ranked',
        meta: `${validated.data.creators.length} matches`,
      })
      addLog({ icon: <Quote className="h-4 w-4" />, title: 'Brief generated' })
      addLog({
        icon: <FileCheck className="h-4 w-4" />,
        title: 'Contract initiated',
        timestamp: new Date().toISOString().slice(11, 19),
        meta: validated.data.smartEscrow.contractHash,
        payload: JSON.stringify({ contractHash: validated.data.smartEscrow.contractHash }, null, 2),
      })
    } catch (err) {
      if (progressRef.current) {
        clearInterval(progressRef.current)
        progressRef.current = null
      }
      setProgressStep(0)
      const message = err instanceof Error ? err.message : 'Something went wrong'
      setError(message)
      const demo = getDemoAnalysisPayload()
      const validated = analyzeResponseSchema.safeParse(demo)
      if (validated.success) {
        setResult(validated.data)
        addLog({
          icon: <Zap className="h-4 w-4" />,
          title: 'Creators ranked',
          meta: `${validated.data.creators.length} matches`,
        })
        addLog({ icon: <Quote className="h-4 w-4" />, title: 'Brief generated' })
        addLog({
          icon: <FileCheck className="h-4 w-4" />,
          title: 'Contract initiated',
          timestamp: new Date().toISOString().slice(11, 19),
          meta: validated.data.smartEscrow.contractHash,
          payload: JSON.stringify({ contractHash: validated.data.smartEscrow.contractHash }, null, 2),
        })
      }
    } finally {
      setIsAnalyzing(false)
    }
  }, [productDescription, imageDataUrl, persona, addLog, productName, region])

  const displayCreators = useMemo(() => {
    const list = result?.creators ?? []
    if (list.length === 0) return []
    if (creatorTab === 'top') return [...list].sort((a, b) => b.matchScore - a.matchScore).slice(0, 3)
    if (creatorTab === 'budget') return [...list].sort((a, b) => parseCPV(a.estimatedCPV) - parseCPV(b.estimatedCPV)).slice(0, 3)
    if (creatorTab === 'reach') return [...list].sort((a, b) => parseViews(b.avgViews) - parseViews(a.avgViews)).slice(0, 3)
    return list.slice(0, 3)
  }, [result?.creators, creatorTab])

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-neutral-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-6 py-4">
          <a href="/" className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">CreatorMatch AI</span>
          </a>
          <div className="flex items-center gap-6 text-sm text-neutral-muted">
            <a href="#docs" className="hover:text-gray-900">Docs</a>
            <a href="#security" className="hover:text-gray-900">Security</a>
            <a href="#about" className="hover:text-gray-900">About</a>
            <Button variant="primary" size="sm" onClick={() => document.getElementById('input-card')?.scrollIntoView({ behavior: 'smooth' })}>
              Start analysis
            </Button>
          </div>
        </div>
      </nav>

      <div className="mx-auto grid max-w-[1120px] grid-cols-12 gap-8 px-6 py-8 md:py-12">
        {/* Hero */}
        <section className="col-span-12 flex flex-col gap-8 md:flex-row md:items-center md:justify-between md:gap-16">
          <motion.div className="flex-1" {...fadeIn}>
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900 md:text-4xl">
              CreatorMatch AI
            </h1>
            <p className="mt-2 text-sm font-medium text-neutral-muted md:text-base">
              Creator selection → campaign launch → verified payout
            </p>
            <p className="mt-4 text-base text-neutral-muted md:text-lg">
              Turn any product into a ranked creator plan, viral-ready brief, and escrow-backed campaign — so you launch campaigns faster and with confidence.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Badge variant="primary">Trend-aware briefs</Badge>
              <Badge variant="default">Creator ROI scoring</Badge>
              <Badge variant="default">Escrow milestones</Badge>
            </div>
          </motion.div>
          {result && (
            <motion.div
              className="hidden w-full max-w-[280px] shrink-0 md:block"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Card padding="md">
                <p className="text-xs font-medium text-neutral-muted">Preview</p>
                <div className="mt-2 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.trendVelocity.slice(-5)} margin={{ top: 0, right: 0, left: -24, bottom: 0 }}>
                      <Area type="monotone" dataKey="value" stroke="#0D9488" strokeWidth={1.5} fill="#0D9488" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-2 text-sm font-medium text-gray-900">{result.creators[0]?.name ?? '—'}</p>
                <p className="text-xs text-neutral-muted">{result.creators[0]?.matchScore ?? 0}% match · @{result.creators[0]?.handle ?? '—'}</p>
              </Card>
            </motion.div>
          )}
        </section>

        {/* Input card */}
        <section id="input-card" className="col-span-12">
          <Card padding="lg">
            <h2 className="text-lg font-semibold text-gray-900">Product input</h2>
            <p className="mt-1 text-sm text-neutral-muted">Upload an image and describe your product. We’ll match creators and generate a brief.</p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Product image</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative flex min-h-[180px] flex-col items-center justify-center rounded-[12px] border-2 border-dashed transition-colors ${
                    isDragging ? 'border-primary bg-primary-subtle/50' : 'border-neutral-border bg-neutral-subtle hover:border-gray-300'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                  {imagePreview ? (
                    <img src={imagePreview} alt="Product" className="max-h-[160px] rounded-lg object-contain" />
                  ) : (
                    <>
                      <Upload className="mb-2 h-10 w-10 text-neutral-muted" />
                      <p className="text-sm font-medium text-neutral-muted">Drag and drop or click to upload</p>
                    </>
                  )}
                </div>
                {result?.vision?.bullets && result.vision.bullets.length > 0 && (
                  <div className="mt-3 rounded-[10px] border border-neutral-border bg-neutral-subtle px-3 py-2">
                    <p className="text-xs font-semibold text-neutral-muted">Visual signals extracted by the model</p>
                    <ul className="mt-1 list-inside list-disc text-xs text-gray-700">
                      {result.vision.bullets.slice(0, 3).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-4">
                <Input label="Product name" value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g. AuraBuds Pro" />
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value)}
                    placeholder="Describe your product, audience, and key benefits."
                    className="min-h-[100px] w-full rounded-[12px] border border-neutral-border bg-white px-4 py-2.5 text-gray-900 placeholder:text-neutral-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Price (USD)" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" />
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Persona</label>
                    <select
                      value={persona}
                      onChange={(e) => setPersona(e.target.value)}
                      className="w-full rounded-[12px] border border-neutral-border bg-white px-4 py-2.5 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      {PERSONAS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Category</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-[12px] border border-neutral-border bg-white px-4 py-2.5 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20">
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Region</label>
                    <select value={region} onChange={(e) => setRegion(e.target.value)} className="w-full rounded-[12px] border border-neutral-border bg-white px-4 py-2.5 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20">
                      {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Button variant="primary" size="lg" loading={isAnalyzing} onClick={runAnalysis}>
                Analyze
              </Button>
              <Button variant="secondary" size="lg" onClick={loadExample}>
                Load example product
              </Button>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          </Card>
        </section>

        {/* Analysis stepper */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="col-span-12"
            >
              <Stepper steps={ANALYSIS_STEPS} currentIndex={progressStep} />
              <div className="mt-2 flex items-center gap-2 text-xs text-neutral-muted">
                <Badge variant="default">Model + JSON mode</Badge>
              </div>
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonChart />
                <SkeletonChart />
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {result && !isAnalyzing && (
            <>
              {/* Cultural DNA + Smart Brief */}
              <section className="col-span-12 grid gap-8 md:grid-cols-2">
                <motion.div {...fadeIn}>
                  <Card padding="md">
                    <h2 className="text-lg font-semibold text-gray-900">Cultural DNA</h2>
                    <p className="mt-1 text-sm text-neutral-muted">{result.culturalDNA.oneLiner}</p>
                    <p className="mt-3 text-sm text-gray-700">{result.culturalDNA.targetAudience}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {result.culturalDNA.hashtags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => copyToClipboard(tag, 'Hashtag')}
                          className="inline-flex items-center gap-1 rounded-full bg-primary-subtle px-3 py-1 text-sm font-medium text-primary hover:bg-primary-light"
                        >
                          {tag}
                          <Copy className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  <details className="mt-3 rounded-[10px] bg-neutral-subtle px-3 py-2 text-xs text-gray-700">
                    <summary className="cursor-pointer font-semibold text-gray-800">Why these hashtags?</summary>
                    <p className="mt-1">
                      These tags mirror the vibe (<span className="font-medium">{result.culturalDNA.vibeLabel}</span>) and target audience you described, making it
                      easier for TikTok’s algorithm to connect your product with people already engaging in this niche.
                    </p>
                  </details>
                    {result.culturalDNA.trendAlignmentScore != null && (
                      <div className="mt-4 flex items-center gap-2">
                        <span className="text-sm text-neutral-muted">Trend alignment</span>
                        <span className="font-mono font-semibold text-primary">{result.culturalDNA.trendAlignmentScore}%</span>
                      </div>
                    )}
                    {result.culturalDNA.doDont && result.culturalDNA.doDont.length > 0 && (
                      <div className="mt-4 space-y-2 border-t border-neutral-border pt-4">
                        <p className="text-xs font-semibold text-neutral-muted">Do / Don’t</p>
                        {result.culturalDNA.doDont.map((row, i) => (
                          <div key={i} className="flex gap-2 text-sm">
                            <span className="text-success">Do:</span> <span>{row.do}</span>
                            <span className="text-neutral-muted">·</span>
                            <span className="text-warning">Don’t:</span> <span>{row.dont}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </motion.div>
                <motion.div {...fadeIn} transition={{ delay: 0.05 }}>
                  <Card padding="md">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-gray-900">Smart Brief</h2>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(JSON.stringify(result.script, null, 2), 'Brief')}>
                          <Copy className="h-4 w-4" /> Copy
                        </Button>
                        <Button variant="ghost" size="sm">
                          <RefreshCw className="h-4 w-4" /> Regenerate
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4 space-y-4 text-sm">
                      <div>
                        <p className="text-xs font-semibold text-neutral-muted">Hook</p>
                        <p className="mt-0.5 text-gray-800">{result.script.hook}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-neutral-muted">Body</p>
                        <p className="mt-0.5 text-gray-800">{result.script.body}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-neutral-muted">CTA</p>
                        <p className="mt-0.5 text-gray-800">{result.script.cta}</p>
                      </div>
                      <p className="flex items-center gap-2 text-xs text-neutral-muted">
                        <Zap className="h-4 w-4" /> {result.script.trendNote}
                      </p>
                      {result.script.shotList && result.script.shotList.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-neutral-muted">Shot list</p>
                          <ul className="mt-1 list-inside list-disc text-gray-700">{result.script.shotList.map((s, i) => <li key={i}>{s}</li>)}</ul>
                        </div>
                      )}
                      {result.script.onScreenText && result.script.onScreenText.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-neutral-muted">On-screen text</p>
                          <p className="mt-1 text-gray-700">{result.script.onScreenText.join(' · ')}</p>
                        </div>
                      )}
                    </div>
                    {copyFeedback && <p className="mt-2 text-xs text-primary">{copyFeedback}</p>}
                  </Card>
                </motion.div>
              </section>

              {/* Creator Match */}
              <section className="col-span-12">
                <Card padding="md">
                  <h2 className="text-lg font-semibold text-gray-900">Creator Match Engine</h2>
                  <p className="mt-1 text-sm text-neutral-muted">Top matches with ROI and engagement metrics. Switch tabs: <strong>Top Matches</strong> = best fit score, <strong>Budget Friendly</strong> = lowest cost per view, <strong>High Reach</strong> = highest average views. Expand a row for reasoning and actions.</p>
                  <div className="mt-4">
                    <Tabs tabs={CREATOR_TABS} activeId={creatorTab} onChange={setCreatorTab} />
                  </div>
                  <div className="mt-6 space-y-2">
                    {displayCreators.map((creator) => (
                      <div key={creator.handle} className="rounded-[12px] border border-neutral-border bg-neutral-subtle overflow-hidden">
                        <div className="flex flex-wrap items-center gap-4 p-4 transition hover:border-gray-300">
                          <button
                            type="button"
                            onClick={() => setExpandedCreator(expandedCreator?.handle === creator.handle ? null : creator)}
                            className="flex flex-1 items-center gap-4 text-left"
                          >
                            <ChevronRight className={`h-5 w-5 shrink-0 text-neutral-muted transition ${expandedCreator?.handle === creator.handle ? 'rotate-90' : ''}`} />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-gray-900">{creator.name}</span>
                                <span className="text-sm text-neutral-muted">@{creator.handle}</span>
                                <Badge variant="primary">{creator.matchScore}% match</Badge>
                              </div>
                              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0 text-xs text-neutral-muted">
                                <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> ER {creator.er}%</span>
                                <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {creator.avgViews} avg</span>
                                <span className="flex items-center gap-1"><Award className="h-3 w-3" /> Authority {creator.nicheAuthority}</span>
                                <span className="flex items-center gap-1 font-mono text-primary">{creator.estimatedCPV} CPV</span>
                                <span className="flex items-center gap-1 font-mono text-primary">ROI {creator.projectedROI}</span>
                              </div>
                            </div>
                          </button>
                          <div className="flex gap-2">
                            <a href={creator.profileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                              Profile <ExternalLink className="h-4 w-4" />
                            </a>
                            <Button variant="secondary" size="sm" onClick={() => { setDrawerCreator(creator); setDrawerMode('collab') }}>Send Collab Request</Button>
                            <Button variant="primary" size="sm" onClick={() => { setDrawerCreator(creator); setDrawerMode('contract') }}>Initiate Contract</Button>
                          </div>
                        </div>
                        <AnimatePresence>
                          {expandedCreator?.handle === creator.handle && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="border-t border-neutral-border bg-white px-4 py-3"
                            >
                              <p className="text-sm text-gray-700">
                                <span className="font-medium">Why this creator match:</span> {creator.matchReasoning}
                              </p>
                              <p className="mt-1 text-xs text-neutral-muted">
                                CPV and ROI estimates are based on their typical views and engagement in this niche, so you can compare creators on both cost-efficiency
                                and upside rather than just follower count.
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </Card>
              </section>

              {/* Benchmarks + Trend */}
              <section className="col-span-12 grid gap-6 md:grid-cols-2">
                <motion.div {...fadeIn}>
                  <Card padding="md">
                    <h2 className="text-lg font-semibold text-gray-900">Benchmarks</h2>
                    <p className="mt-1 text-sm text-neutral-muted">How your product compares to the category average: cost per view (CPV), engagement rate, conversion lift, and payback period. Use this to see if you’re above or below market and where to optimize.</p>
                    <div className="mt-4 grid grid-cols-2 gap-4">
                      {result.productVsMarket.map((row) => (
                        <MetricCard key={row.metric} label={row.metric} value={row.product} sub={`Market avg: ${row.marketAvg} · ${row.delta}`} />
                      ))}
                    </div>
                    <details className="mt-4 rounded-[10px] bg-neutral-subtle px-3 py-2 text-xs text-gray-700">
                      <summary className="cursor-pointer font-semibold text-gray-800">Why these benchmarks?</summary>
                      <p className="mt-1">
                        CPV, engagement, and lift estimates help you understand whether this campaign is likely to be cheaper or more expensive than the category, and
                        where small changes in creative or targeting could unlock outsized returns.
                      </p>
                    </details>
                  </Card>
                </motion.div>
                <motion.div {...fadeIn} transition={{ delay: 0.05 }}>
                  <Card padding="md">
                    <h2 className="text-lg font-semibold text-gray-900">Trend velocity</h2>
                    <p className="mt-1 text-sm text-neutral-muted">Trend velocity measures how quickly positive sentiment (and interest) for your product category is changing on TikTok over the last 14 days. A rising curve means growing buzz; a flat or falling curve means the trend may be cooling. The percentage below is the current positive sentiment level.</p>
                    <div className="mt-2 flex items-center gap-2">
                      <Zap className="h-4 w-4 text-primary" />
                      <span className="font-mono text-2xl font-semibold text-gray-900">{result.trendSentiment}%</span>
                      <span className="text-sm text-neutral-muted">positive</span>
                    </div>
                    <div className="mt-4 h-[200px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={result.trendVelocity} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                          <defs>
                            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#0D9488" stopOpacity={0.3} />
                              <stop offset="100%" stopColor="#0D9488" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                          <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#9CA3AF" />
                          <YAxis tick={{ fontSize: 10 }} stroke="#9CA3AF" domain={[0, 100]} />
                          <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} formatter={(v: number) => [v, 'Velocity']} />
                          <Area type="monotone" dataKey="value" stroke="#0D9488" strokeWidth={2} fill="url(#trendFill)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </motion.div>
              </section>

              {/* Trust: Escrow */}
              <section className="col-span-12">
                <Card padding="md">
                  <h2 className="text-lg font-semibold text-gray-900">Contract security (Smart Escrow)</h2>
                  <p className="mt-1 text-sm text-neutral-muted">Smart escrow holds your payment until the creator delivers and you verify the post. Funds are released automatically only after each milestone (content approval → post verification → auto-release). This protects both you and the creator and reduces payment disputes. The contract hash below uniquely identifies this deal on the ledger.</p>
                  <div className="mt-4 flex flex-wrap items-start gap-6">
                    <div className="flex-1 min-w-[200px]">
                      <p className="text-xs font-medium text-neutral-muted">Contract hash</p>
                      <div className="mt-1 flex items-center gap-2">
                        <code className="rounded-[12px] bg-gray-900 px-4 py-2 font-mono text-sm text-primary">{result.smartEscrow.contractHash}</code>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(result.smartEscrow.contractHash, 'Hash')}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      {result.smartEscrow.milestones.map((m) => (
                        <div key={m.id} className="flex items-center gap-2">
                          {m.status === 'done' && <CheckCircle2 className="h-5 w-5 text-success" />}
                          {m.status === 'active' && <Clock className="h-5 w-5 text-primary" />}
                          {m.status === 'pending' && <Circle className="h-5 w-5 text-gray-300" />}
                          <span className="text-sm font-medium text-gray-800">{m.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </section>

              {/* Heatmap */}
              <section className="col-span-12">
                <Card padding="md">
                  <h2 className="text-lg font-semibold text-gray-900">Global market heatmap</h2>
                  <p className="mt-1 text-sm text-neutral-muted">Where this product is trending.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {result.globalHeatmap.regions.map((r) => (
                      <span key={r} className="rounded-full bg-primary-subtle px-4 py-1.5 text-sm font-medium text-primary">{r}</span>
                    ))}
                  </div>
                  <details className="mt-3 rounded-[10px] bg-neutral-subtle px-3 py-2 text-xs text-gray-700">
                    <summary className="cursor-pointer font-semibold text-gray-800">Why this region is hot?</summary>
                    <p className="mt-1">{result.globalHeatmap.summary}</p>
                  </details>
                </Card>
              </section>

              {/* Activity Log */}
              <section className="col-span-12">
                <Card padding="md">
                  <h2 className="text-lg font-semibold text-gray-900">Activity log</h2>
                  <p className="mt-1 text-sm text-neutral-muted">Audit trail for this session.</p>
                  <div className="mt-6" ref={logEndRef}>
                    {activityLog.length === 0 ? (
                      <p className="text-sm text-neutral-muted">No activity yet. Run an analysis to see events.</p>
                    ) : (
                      <Timeline items={activityLog} />
                    )}
                  </div>
                </Card>
              </section>
            </>
          )}
        </AnimatePresence>
      </div>

      <footer className="border-t border-neutral-border bg-neutral-subtle">
        <div className="mx-auto max-w-[1120px] px-6 py-6">
          <p className="text-xs text-neutral-muted max-w-2xl">
            <strong className="text-gray-700">Data note:</strong> Creator names and profile links point to real TikTok accounts. All metrics (ER, avg views, CPV, ROI, trend velocity, benchmarks) are estimates for product demo purposes and are not from TikTok’s API. When you run Analyze with an API key, match scores and reasoning are generated by AI from your product description.
          </p>
        </div>
      </footer>

      <Drawer
        open={!!drawerCreator}
        onClose={() => { setDrawerCreator(null); setDrawerMode(null) }}
        title={drawerCreator ? (drawerMode === 'contract' ? `${drawerCreator.name} — Initiate Contract` : `${drawerCreator.name} — Send Collab Request`) : undefined}
      >
        {drawerCreator && drawerMode === 'collab' && (
          <div className="space-y-4">
            <p className="text-sm text-gray-700">
              Send a collaboration request to {drawerCreator.name} (@{drawerCreator.handle}). This is a draft outreach message you can paste into email or DMs — no
              payment is committed yet.
            </p>
            <div className="rounded-[12px] border border-neutral-border bg-neutral-subtle p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-neutral-muted">Outreach message (DM / email)</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyToClipboard(
                      buildOutreachMessage({ creator: drawerCreator, productName, persona, region }),
                      'Outreach message'
                    )
                  }
                >
                  <Copy className="h-3 w-3" />
                  <span className="text-xs">Copy</span>
                </Button>
              </div>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap text-xs text-gray-800">
                {buildOutreachMessage({ creator: drawerCreator, productName, persona, region })}
              </pre>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-[12px] border border-neutral-border bg-neutral-subtle p-3">
                <p className="text-xs font-semibold text-neutral-muted">Deliverables + timeline</p>
                <ul className="mt-1 list-inside list-disc text-xs text-gray-700">
                  <li>1x 30–60s TikTok video posted natively on creator account.</li>
                  <li>Draft within 5–7 days of agreement; 1–2 revision rounds.</li>
                  <li>30–60 days of paid usage rights for Spark Ads on TikTok.</li>
                </ul>
              </div>
              <div className="rounded-[12px] border border-neutral-border bg-neutral-subtle p-3">
                <p className="text-xs font-semibold text-neutral-muted">Risk checklist</p>
                <ul className="mt-1 list-inside list-disc text-xs text-gray-700">
                  <li>Past content aligns with brand safety and disclosure rules.</li>
                  <li>Clear #ad / #sponsored disclosure in final post.</li>
                  <li>Usage rights and reposting permissions confirmed in writing.</li>
                </ul>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="primary" onClick={() => { setDrawerCreator(null); setDrawerMode(null) }}>Mark as sent</Button>
              <Button variant="secondary" onClick={() => { setDrawerCreator(null); setDrawerMode(null) }}>Cancel</Button>
            </div>
          </div>
        )}
        {drawerCreator && drawerMode === 'contract' && (
          <div className="space-y-4">
            <p className="text-sm text-gray-700">Initiate an escrow-backed contract with {drawerCreator.name}. Funds are held securely until content is approved and the post is verified; then they’re released automatically. This protects both you and the creator.</p>
            {result?.smartEscrow && (
              <div className="rounded-[12px] border border-neutral-border bg-neutral-subtle p-4">
                <p className="text-xs font-medium text-neutral-muted">Contract hash</p>
                <code className="mt-1 block font-mono text-sm text-primary">{result.smartEscrow.contractHash}</code>
              </div>
            )}
            <div className="flex gap-2">
              <Button variant="primary" onClick={() => { setDrawerCreator(null); setDrawerMode(null) }}>Initiate contract</Button>
              <Button variant="secondary" onClick={() => { setDrawerCreator(null); setDrawerMode(null) }}>Cancel</Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}
