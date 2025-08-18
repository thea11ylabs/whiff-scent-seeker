# Whiff Quiz Functionality

## Overview

The Whiff quiz is an AI-powered fragrance recommendation system that helps users discover their perfect scent based on their preferences.

## Features

### 🎯 Multiple Recommendation Modes

- **Accords & Notes Selection**: Choose specific fragrance families and individual notes
- **Perfume Search**: Find similar fragrances based on a specific perfume you like
- **Owned Perfumes Analysis**: Get recommendations based on perfumes you already own (for users unfamiliar with fragrance terminology)

### 🎨 User-Friendly Interface

- Clean, minimalistic design with whiff-lime (#c9fb03) accent color
- Responsive design that works on all screen sizes
- Real-time search with debounced autocomplete
- Interactive sliders for commonality preferences (niche to popular)
- Dry-down notes selection for advanced users

### 📱 Mobile-Optimized

- Touch-friendly buttons (44px minimum)
- Readable text (16px minimum)
- Smooth scroll behavior
- Responsive grid layouts

## API Endpoints

### GET `/options?gender={gender}`

Fetches available accords, notes, and perfume names for a specific gender.

**Parameters:**

- `gender`: "women" | "men" | "unisex"

**Response:**

```json
{
  "gender": "women",
  "accords": ["floral", "woody", "oriental", ...],
  "notes": ["rose", "sandalwood", "vanilla", ...],
  "perfume_names": ["Chanel No. 5", "Dior Sauvage", ...]
}
```

### POST `/recommend`

Gets fragrance recommendations based on user preferences.

**Request Body:**

```json
{
  "gender": "women",
  "preferred_accords": ["floral", "woody"],
  "preferred_notes": ["rose", "sandalwood"],
  "dry_down_notes": ["vanilla"],
  "commonality": 3,
  "longevity": "any",
  "top_n": 5,
  "specific_perfume": "Chanel No. 5", // Optional
  "owned_perfumes": ["Perfume 1", "Perfume 2"], // Optional
  "exclude_perfumes": ["Perfume 1"] // Optional
}
```

**Response:**

```json
{
  "gender": "women",
  "results": [
    {
      "name": "Fragrance Name",
      "brand": "Brand Name",
      "score_total": 95.5,
      "score_accord": 90.0,
      "score_notes": 85.0,
      "main_accords": "Floral, Woody",
      "w_comm": 3.2,
      "longevity": 2,
      "link": "https://example.com/perfume"
    }
  ]
}
```

## Environment Variables

```bash
VITE_API_BASE=http://localhost:8000
```

## Component Architecture

### FiltersForm

Main quiz component that handles:

- Gender selection
- Commonality preferences (1-5 scale)
- Perfume search with autocomplete
- Accord selection via MultipleSelector
- Notes search and selection
- Dry-down notes selection (max 3)
- Alternative flow for users unfamiliar with fragrance terminology
- Results display with clean cards
- Start Over functionality

### Key Features

1. **Debounced Search**: Performance-optimized autocomplete for perfumes and notes
2. **Smart Validation**: Dynamic form validation based on selected mode
3. **Responsive Design**: Mobile-first approach with breakpoints for tablet and desktop
4. **Error Handling**: User-friendly error messages and loading states
5. **Accessibility**: Proper ARIA labels, keyboard navigation, focus management

## Usage

1. **Navigate to Quiz**: Click "Try Whiff" from the landing page
2. **Select Preferences**: Choose gender and commonality preference
3. **Choose Mode**:
   - Search for a specific perfume, OR
   - Select accords and notes, OR
   - Check "I'm not familiar with fragrance accords" and select owned perfumes
4. **Get Recommendations**: Submit form to receive AI-powered recommendations
5. **Explore Results**: View detailed fragrance cards with scores and links
6. **Start Over**: Reset form to try different preferences

## Performance Considerations

- Debounced search queries (150ms delay)
- Limited search results (25-50 items) for performance
- Lazy loading of dropdown results
- Efficient state management with React hooks
- Optimized bundle size with dynamic imports

## Browser Support

- Modern browsers with ES6+ support
- Mobile browsers (iOS Safari, Chrome Mobile)
- Responsive design from 375px to 1920px+

## Backend Requirements

The quiz expects a Python backend server running at `localhost:8000` with the recommendation engine and fragrance database.
