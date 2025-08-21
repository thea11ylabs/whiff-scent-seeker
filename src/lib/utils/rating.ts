/**
 * Converts a numeric user rating to a star emoji representation
 * @param rating - The numeric rating (e.g., 7.6, 8.2, 6.5)
 * @param maxRating - The maximum rating scale (default: 10)
 * @returns String with star emojis representing the rating
 */
export function formatUserRatingAsStars(rating: number | undefined, maxRating: number = 10): string {
  if (!Number.isFinite(maxRating) || maxRating <= 0) {
    throw new RangeError('maxRating must be a positive number')
  }

  if (!rating || rating <= 0) {
    return '⭐ No rating'
  }

  // Normalize rating to a 5-star scale for display
  const normalizedRating = (rating / maxRating) * 5
  const fullStars = Math.floor(normalizedRating)
  const hasHalfStar = normalizedRating - fullStars >= 0.5

  // Generate stars
  let stars = '⭐'.repeat(fullStars)

  if (hasHalfStar && fullStars < 5) {
    stars += '⭐' // Using the same star for half stars for simplicity with emoji
  }

  return `${stars}`
}

/**
 * Converts a numeric user rating to just star emojis without the number
 * @param rating - The numeric rating (e.g., 7.6, 8.2, 6.5)  
 * @param maxRating - The maximum rating scale (default: 10)
 * @returns String with only star emojis
 */
export function formatUserRatingAsStarsOnly(rating: number | undefined, maxRating: number = 10): string {
  if (!Number.isFinite(maxRating) || maxRating <= 0) {
    throw new RangeError('maxRating must be a positive number')
  }

  if (!rating || rating <= 0) {
    return '☆☆☆☆☆'
  }
  // Normalize rating to a 5-star scale for display
  const normalizedRating = (rating / maxRating) * 5;
  const fullStars = Math.ceil(normalizedRating);
  const emptyStars = 5 - fullStars
  // Generate stars
  let stars = '⭐'.repeat(fullStars)
  // Add empty stars to make it 5 stars total
  stars += '☆'.repeat(emptyStars)
  return stars
}

/**
 * Gets a simple description of the rating quality
 * @param rating - The numeric rating
 * @param maxRating - The maximum rating scale (default: 10)
 * @returns String describing the rating quality
 */
export function getRatingQualityLabel(rating: number | undefined, maxRating: number = 10): string {
  if (!Number.isFinite(maxRating) || maxRating <= 0) {
    throw new RangeError('maxRating must be a positive number')
  }

  if (!rating || rating <= 0) return 'Unrated'

  const percentage = (rating / maxRating) * 100

  if (percentage >= 90) return 'Exceptional'
  if (percentage >= 80) return 'Excellent'
  if (percentage >= 70) return 'Very Good'
  if (percentage >= 60) return 'Good'
  if (percentage >= 50) return 'Average'
  if (percentage >= 40) return 'Below Average'
  return 'Poor'
}
