# Dropdown Layout Fix

## Problem
The dropdown components in the fragrance quiz were using `absolute` positioning, which takes elements out of the normal document flow. This caused:
- Extra whitespace below dropdowns when they opened
- Parent containers not expanding to accommodate dropdown content
- Poor user experience with layout jumps

## Solution
Changed from `absolute` positioning to natural document flow:

### 1. AccordSelector Component (`/src/components/ui/accord-selector.tsx`)
**Before:**
```tsx
className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg"
```

**After:**
```tsx
className="z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
```

**Key Changes:**
- Removed `absolute` positioning
- Added `overflow-hidden` to prevent content overflow during animations
- Changed animation from `y: -10` to `height: 0` for natural expansion

### 2. AccordSelection Component (`/src/components/quiz/AccordSelection.tsx`)
**Before:**
```tsx
<div className="relative">
  {/* Input */}
  <div className="absolute z-10 mt-1 w-full ...">
    {/* Dropdown content */}
  </div>
</div>
```

**After:**
```tsx
<div className="space-y-2">
  <div className="relative">
    {/* Input */}
  </div>
  <div className="w-full ...">
    {/* Dropdown content - now flows naturally */}
  </div>
</div>
```

**Key Changes:**
- Wrapped input and dropdown in `space-y-2` container
- Removed `absolute` positioning from dropdown
- Dropdown now appears below input in natural flow

## Benefits
1. **Natural Layout:** Dropdowns expand the page layout naturally
2. **No Layout Jumps:** Parent containers automatically adjust height
3. **Better UX:** No unexpected whitespace or scrolling issues
4. **Responsive:** Works consistently across all screen sizes
5. **Accessibility:** Better screen reader support with natural flow

## Components Fixed
- ✅ `AccordSelector` - Main accord selection dropdown
- ✅ `AccordSelection` - Perfume search dropdown (alternative flow)
- ✅ `NotesSelection` - Already correctly implemented with natural flow

## Testing
To test the fix:
1. Navigate to the quiz
2. Open any dropdown (accords, perfume search)
3. Verify the page layout expands naturally
4. Confirm no extra whitespace appears below
5. Check smooth animations still work
