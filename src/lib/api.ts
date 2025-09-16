export type Gender = 'women' | 'men'

export interface OptionsResponse {
  notes: string[]
  accords: string[]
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
  price_range?: { low: number; high: number } // Price range bounds (-1 for unlimited high)
}

export interface RecommendItem {
  name: string
  brand: string
  main_accords?: string
  top_notes?: string
  middle_notes?: string
  base_notes?: string
  rating?: string
  longevity?: string
  sillage?: string
  score: number
  link?: string
}

export interface RecommendResponse {
  recommendations: RecommendItem[]
  total: number
  parameters?: {
    preferred_notes: string[]
    preferred_accords: string[]
    gender: string
    top_n: number
  }
}

export interface BrandsResponse {
  brands: string[]
  total: number
  query?: string
}

import { devLog, devWarn, devApiLog, devError } from './utils/logger'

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

// API base detection - prioritize environment variable
const getApiBase = () => {
  const envBase = import.meta.env.VITE_API_BASE
  devApiLog('API Config', {
    VITE_API_BASE: envBase,
    window_origin: typeof window !== 'undefined' ? window.location.origin : 'no-window',
    hostname: typeof window !== 'undefined' ? window.location.hostname : 'no-hostname'
  })
  
  // ALWAYS prioritize environment variable if set
  if (envBase) {
    devApiLog('Using VITE_API_BASE', envBase)
    return envBase
  }
  
  // Only fall back to localhost for development
  devApiLog('No VITE_API_BASE found, using localhost fallback')
  return 'http://localhost:8000'
}

const API_BASE = getApiBase()
devApiLog('Final API_BASE', API_BASE)

// Simple retry wrapper
const fetchWithRetry = async (url: string, options?: RequestInit, retries: number = MAX_RETRIES): Promise<Response> => {
  try {
    return await fetch(url, options)
  } catch (error) {
    if (retries > 0 && isNetworkError(error)) {
      devWarn(`Network error, retrying in ${RETRY_DELAY}ms...`, error)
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
  devApiLog('fetchBrands called', { query, limit, API_BASE })
  
  try {
    // Build URL manually to avoid 'Invalid URL' errors
    const params = new URLSearchParams()
    if (query) {
      params.append('q', query)
      devApiLog('Added query param', query)
    }
    if (limit !== 50) {
      params.append('limit', limit.toString())
      devApiLog('Added limit param', limit)
    }
    
    const queryString = params.toString()
    const url = `${API_BASE}/brands${queryString ? '?' + queryString : ''}`
    devApiLog('Final URL constructed', url)
    
    const res = await fetchWithRetry(url)
    devApiLog('Fetch response', {
      status: res.status,
      statusText: res.statusText,
      ok: res.ok
    })
    
    if (!res.ok) {
      devError('Fetch failed:', {
        status: res.status,
        statusText: res.statusText,
        url: res.url
      })
      throw new Error(`Failed to fetch brands: ${res.status} ${res.statusText}`)
    }
    
    const data = await res.json()
    devApiLog('Brands response data', {
      brandsCount: data.brands?.length || 0,
      total: data.total,
      query: data.query
    })
    
    return data
  } catch (error) {
    devError('fetchBrands error:', {
      error: error.message,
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
  main_accords?: string
  top_notes?: string
  middle_notes?: string
  base_notes?: string
  rating?: string
  longevity?: string
  sillage?: string
  link?: string
}

export interface BrandPerfumesResponse {
  brand: string
  perfumes: BrandPerfume[]
  total: number
}

export async function fetchBrandPerfumes(brandName: string, gender?: Gender): Promise<BrandPerfumesResponse> {
  // Build URL manually to avoid 'Invalid URL' errors
  const params = new URLSearchParams()
  params.append('brand', brandName)
  if (gender) params.append('gender', gender)
  
  const queryString = params.toString()
  const url = `${API_BASE}/brand_perfumes?${queryString}`

  const res = await fetchWithRetry(url)
  if (!res.ok) throw new Error('Failed to fetch brand perfumes')
  return res.json()
}

export interface PerfumesResponse {
  perfumes: string[]
  total: number
  query?: string
  gender: string
}

export async function fetchPerfumes(query?: string, limit: number = 50, gender?: Gender): Promise<PerfumesResponse> {
  const params = new URLSearchParams()
  if (query) params.append('q', query)
  if (gender) params.append('gender', gender)
  if (limit !== 50) params.append('limit', limit.toString())
  
  const queryString = params.toString()
  const url = `${API_BASE}/perfumes${queryString ? '?' + queryString : ''}`

  const res = await fetchWithRetry(url)
  if (!res.ok) throw new Error('Failed to fetch perfumes')
  return res.json()
}

