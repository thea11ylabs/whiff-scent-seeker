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
  owned_perfumes?: string[] // List of perfumes the user already owns
  exclude_perfumes?: string[] // Perfumes to exclude from recommendations
  // price_range?: number // Price range for the fragrance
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
  score_accord: number
  score_notes: number
  rating_score?: number // The actual numeric rating (e.g., 6.8)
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

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export async function fetchOptions(gender: Gender): Promise<OptionsResponse> {
  const res = await fetch(`${API_BASE}/options?gender=${gender}`)
  if (!res.ok) throw new Error('Failed to load options')
  return res.json()
}

export async function fetchRecommend(payload: RecommendRequest): Promise<RecommendResponse> {
  const res = await fetch(`${API_BASE}/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Failed to get recommendations')
  return res.json()
}

export async function fetchBrands(query?: string, limit: number = 50): Promise<BrandsResponse> {
  const url = new URL(`${API_BASE}/brands`)
  if (query) url.searchParams.append('q', query)
  if (limit !== 50) url.searchParams.append('limit', limit.toString())
  
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error('Failed to fetch brands')
  return res.json()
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
  const url = new URL(`${API_BASE}/brands/${encodeURIComponent(brandName)}/perfumes`)
  if (gender) url.searchParams.append('gender', gender)
  
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error('Failed to fetch brand perfumes')
  return res.json()
}

