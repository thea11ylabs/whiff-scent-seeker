export type Gender = 'women' | 'men'

export interface OptionsResponse {
  gender: Gender
  accords: string[]
  notes: string[]
  perfume_names: string[]
}

export interface RecommendRequest {
  gender: Gender
  preferred_accords: string[]
  preferred_notes: string[]
  dry_down_notes: string[] // New field for dry down notes
  commonality: number // 1..5
  longevity: 'any' | 'edt' | 'edp' | 'extrait' // Longevity concentration types
  top_n: number
  specific_perfume?: string // For searching by exact perfume name
  owned_perfumes?: string[] // List of perfumes the user already owns (automatically excluded from results)
  price_range?: number // Price range for the fragrance
}

export interface RecommendItem {
  name: string
  brand: string
  sex?: string
  main_accords?: string
  top_notes?: string
  middle_notes?: string
  base_notes?: string
  total_rating?: string
  score_total: number
  score_accord?: number // Optional since API doesn't always return this
  score_notes?: number // Optional since API doesn't always return this
  user_rating?: number // The actual numeric user rating (e.g., 6.8)
  w_comm: number
  w_long?: number
  link?: string
  longevity?: number // 1=EDT, 2=EDP, 3=Parfum
}

export interface RecommendResponse {
  gender: Gender
  results: RecommendItem[]
}

export interface BrandItem {
  name: string
  count: number
}

export interface BrandsResponse {
  brands: BrandItem[]
  total: number
  query?: string
}

// Network error retry utility
const MAX_RETRIES = 2
const RETRY_DELAY = 1000

const isNetworkError = (error: unknown): boolean => {
  if (error instanceof Error) {
    const message = error.message.toLowerCase()
    return (
      message.includes('network') ||
      message.includes('fetch') ||
      message.includes('connection') ||
      error.name === 'NetworkError'
    )
  }
  return false
}

const delay = (ms: number): Promise<void> => 
  new Promise(resolve => setTimeout(resolve, ms))

// Smart API base detection with logging
const getApiBase = () => {
  const envBase = import.meta.env.VITE_API_BASE
  console.log('🔧 API Config:', {
    VITE_API_BASE: envBase,
    window_origin: typeof window !== 'undefined' ? window.location.origin : 'no-window',
    hostname: typeof window !== 'undefined' ? window.location.hostname : 'no-hostname'
  })
  
  if (envBase) {
    console.log('✅ Using VITE_API_BASE:', envBase)
    return envBase
  }
  
  // Check if we're on Vercel production
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname
    if (hostname.includes('vercel.app')) {
      console.log('🌐 Detected Vercel deployment, using /api')
      return '/api'
    }
  }
  
  console.log('🏠 Using localhost fallback')
  return 'http://localhost:8000'
}

const API_BASE = getApiBase()
console.log('🎯 Final API_BASE:', API_BASE)

// Simple retry wrapper
const fetchWithRetry = async (url: string, options?: RequestInit, retries: number = MAX_RETRIES): Promise<Response> => {
  try {
    return await fetch(url, options)
  } catch (error) {
    if (retries > 0 && isNetworkError(error)) {
      console.warn(`Network error, retrying in ${RETRY_DELAY}ms...`, error)
      await delay(RETRY_DELAY)
      return fetchWithRetry(url, options, retries - 1)
    }
    throw error
  }
}

export async function fetchOptions(gender: Gender): Promise<OptionsResponse> {
  const res = await fetchWithRetry(`${API_BASE}/options?gender=${gender}`)
  if (!res.ok) throw new Error('Failed to load options')
  return res.json()
}

export async function fetchRecommend(payload: RecommendRequest): Promise<RecommendResponse> {
  const res = await fetchWithRetry(`${API_BASE}/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Failed to get recommendations')
  return res.json()
}

export async function fetchBrands(query?: string, limit: number = 50): Promise<BrandsResponse> {
  console.log('🏪 fetchBrands called with:', { query, limit, API_BASE })
  
  try {
    // Build URL manually to avoid 'Invalid URL' errors
    const params = new URLSearchParams()
    if (query) {
      params.append('q', query)
      console.log('🔍 Added query param:', query)
    }
    if (limit !== 50) {
      params.append('limit', limit.toString())
      console.log('📏 Added limit param:', limit)
    }
    
    const queryString = params.toString()
    const url = `${API_BASE}/brands${queryString ? '?' + queryString : ''}`
    console.log('🌐 Final URL constructed:', url)
    
    console.log('⏳ Starting fetch request...')
    const res = await fetchWithRetry(url)
    console.log('📡 Fetch response:', {
      status: res.status,
      statusText: res.statusText,
      ok: res.ok,
      url: res.url,
      headers: Object.fromEntries(res.headers.entries())
    })
    
    if (!res.ok) {
      console.error('❌ Fetch failed:', {
        status: res.status,
        statusText: res.statusText,
        url: res.url
      })
      throw new Error(`Failed to fetch brands: ${res.status} ${res.statusText}`)
    }
    
    console.log('✅ Fetch successful, parsing JSON...')
    const data = await res.json()
    console.log('📊 Brands response data:', {
      brandsCount: data.brands?.length || 0,
      total: data.total,
      query: data.query,
      sampleBrands: data.brands?.slice(0, 3) || []
    })
    
    return data
  } catch (error) {
    console.error('💥 fetchBrands error:', {
      error: error.message,
      stack: error.stack,
      API_BASE,
      query,
      limit
    })
    throw error
  }
}

export interface BrandPerfume {
  name: string
  brand: string
  gender: string
}

export interface BrandPerfumesResponse {
  brand: string
  perfumes: BrandPerfume[]
  total: number
  returned: number
}

export async function fetchBrandPerfumes(brandName: string, gender?: Gender): Promise<BrandPerfumesResponse> {
  // Build URL manually to avoid 'Invalid URL' errors
  const params = new URLSearchParams()
  if (gender) params.append('gender', gender)
  
  const queryString = params.toString()
  const url = `${API_BASE}/brands/${encodeURIComponent(brandName)}/perfumes${queryString ? '?' + queryString : ''}`

  const res = await fetchWithRetry(url)
  if (!res.ok) throw new Error('Failed to fetch brand perfumes')
  return res.json()
}

