# Recommendation Logic Analysis - Line by Line

## Core Function: `recommend_with_weighted_signals()`

### **Input Processing (Lines 595-616)**
- Takes preferred_notes, preferred_accords, dry_down_notes as user preferences  
- Uses default weights: accord=0.6, notes=0.2, commonality=0.2
- Processes optional owned_perfumes to exclude from results

### **Space Preparation (Lines 619-622)**
- `extract_all_notes(df)` - Creates vector space of ALL notes in dataset
- `sorted(list(mapping.keys()))` - Creates accord space from mapping file

### **Owned Perfumes Processing (Lines 623-646)**
**POTENTIAL ISSUE**: If user provides owned perfumes but no explicit preferences:
- Extracts notes/accords from owned perfumes automatically
- Limits to 10 notes, 5 accords, 3 base notes
- This could override user's explicit empty preferences

### **Pseudo Fragrance Creation (Lines 647-662)**
- Creates synthetic fragrance representing user preferences
- Separates preferred_notes from dry_down_notes in note layers
- Converts to note vector and accord vector for comparison

### **Commonality Score Setup (Lines 664-698)**
**CRITICAL LOGIC**:
- Extracts rating counts from strings like "7.6 (449 Ratings)"
- Uses 10th-90th percentiles to avoid outliers (c_min, c_max)
- Maps user commonality preference (1-5) to target rating count
- Creates Gaussian curve centered at target preference

### **Main Recommendation Loop (Lines 791-867)**

#### **Per-Fragrance Processing**:

1. **Data Validation (Lines 792-798)**:
   - Skips if main_accords, name, or brand is NaN
   - Skips if perfume is in owned_perfumes list

2. **Vector Creation (Lines 800-805)**:
   - Creates note vector for current fragrance
   - Creates accord vector for current fragrance

3. **Scoring Components (Lines 807-825)**:

   **Notes Score (s_notes)**:
   - Cosine similarity between user note preferences and fragrance notes
   - 0.0 if no preferred_notes provided

   **Accords Score (s_accord)**:
   - If preferred_accords: Uses complex evidence-based scoring
   - Else: Uses cosine similarity between accord vectors
   - Evidence scoring considers:
     - Layer weights (base=1.0, middle=0.7, top=0.5)
     - Definitional vs partner notes (1.0 vs 0.5 weight)
     - Stated accord boost (+0.6 if explicitly listed)

   **Commonality Score (w_comm)**:
   - Gaussian weight based on rating count proximity to user preference
   - Higher when fragrance popularity matches user's commonality preference

4. **Final Score Calculation**:
   ```
   s_total = 0.6*s_accord + 0.2*s_notes + 0.2*w_comm
   ```

5. **Result Assembly (Lines 827-867)**:
   - Parses user rating from total_rating string
   - Handles NaN values by converting to empty strings
   - Gets longevity score using concentration detection

### **Final Processing (Lines 869-871)**
- Sorts by s_total descending
- Returns top_n results

## **IDENTIFIED ISSUES**

### **Issue 1: Automatic Preference Override**
**Lines 624-646**: If user has owned_perfumes but empty preferences, system automatically extracts preferences. This could return results when user expects none.

### **Issue 2: NaN Handling Inconsistency** 
**Lines 792-794**: Skips fragrances with NaN main_accords, but DataManager already cleans this.

### **Issue 3: Score Calculation Edge Cases**
- Empty preferred_notes → s_notes = 0.0 (correct)
- Empty preferred_accords → Uses cosine similarity of empty vectors
- Both empty + no owned_perfumes → s_total depends only on w_comm

### **Issue 4: Commonality Fallback**
**Lines 679-688**: When no valid rating counts exist, uses arbitrary fallback (0-1000), potentially skewing results.

### **Issue 5: Vector Space Mismatch**
If fuzzy_threshold differs between calls, vector spaces could be inconsistent.

## **RECOMMENDATION FLOW SUMMARY**

```
Input Preferences → Extract/Validate → Create Pseudo-Fragrance 
    ↓
Setup Commonality Gaussian → For Each Fragrance:
    ↓                           ↓
Calculate 3 Scores → Combine Weighted → Sort & Return
(accord/notes/comm)     (0.6/0.2/0.2)
```

## **EXPECTED BEHAVIOR VS ACTUAL**

| Scenario | Expected | Actual | Issue |
|----------|----------|---------|-------|
| Empty preferences | 0 results | Depends on w_comm | ✓ Fixed in our wrapper |
| Only accords | Accord-based results | ✓ Correct | None |  
| Only notes | Note-based results | ✓ Correct | None |
| Owned perfumes only | Extract preferences | Auto-fills preferences | Potential issue |
| Invalid commonality | Error/default | Uses default=3 | Handled in validation |
