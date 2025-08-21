# Whiff Architecture Documentation

## Frontend State Management Flow

```mermaid
flowchart TD
    A[Quiz Page] --> B[StepFiltersForm]
    B --> C{Current Step?}
    
    C -->|basic| D[ProblemLongevityGenderSelector]
    C -->|accords| E[AccordSelection]
    C -->|notes| F[NotesSelection]
    C -->|results| G[QuizResults]
    
    D --> H[State: problem, gender, longevity]
    E --> I{dontKnowAccords?}
    
    I -->|false| J[AccordSelector + CommonalitySlider]
    I -->|true| K[Curated Accords + ScalablePerfumeSearch]
    
    J --> L[State: selectedAccords, commonality]
    K --> M[State: selectedAccords, ownedPerfumes]
    
    F --> N[NotesSelection + DryDownNotes]
    N --> O[State: selectedNotes, dryDownNotes]
    
    L --> P[Form Submission]
    M --> P
    O --> P
    
    P --> Q{Validation}
    Q -->|fail| R[Show Error]
    Q -->|pass| S[fetchRecommend API Call]
    
    S --> T[Backend Processing]
    T --> U[Results Display]
    U --> G
```

## Frontend State Variables Analysis

```mermaid
graph TB
    subgraph "Core State"
        CS1[currentStep: Step]
        CS2[problem: ProblemType]
        CS3[gender: Gender]
        CS4[longevity: number]
        CS5[commonality: number]
    end
    
    subgraph "Data Arrays"
        DA1[accords: string[]]
        DA2[notes: string[]]
        DA3[perfumeNames: string[]]
    end
    
    subgraph "User Selections"
        US1[selectedAccords: string[]]
        US2[selectedNotes: string[]]
        US3[dryDownNotes: string[]]
        US4[ownedPerfumes: string[]]
    end
    
    subgraph "UI State"
        UI1[loading: boolean]
        UI2[fetchingRecommendations: boolean]
        UI3[error: string | null]
        UI4[results: RecommendItem[] | null]
        UI5[searchQuery: string]
        UI6[currentPerfumeInput: string]
        UI7[dontKnowAccords: boolean]
    end
    
    subgraph "Computed State"
        COMP1[filteredNotes: useMemo]
        COMP2[filteredOwnedPerfumeOptions: useMemo]
        COMP3[canProceedFromBasic: useMemo]
        COMP4[canProceedFromAccords: useMemo]
        COMP5[canSubmit: useMemo]
    end
    
    CS3 --> DA1
    CS3 --> DA2
    CS3 --> DA3
    US4 --> COMP2
    DA3 --> COMP2
    UI5 --> COMP1
    DA2 --> COMP1
    US1 --> COMP4
    US1 --> COMP5
    UI7 --> COMP4
    UI7 --> COMP5
```

## Backend API Architecture

```mermaid
flowchart TD
    A[Client Request] --> B{Endpoint?}
    
    B -->|GET /health| C[Health Check]
    B -->|GET /options| D[Get Options]
    B -->|POST /recommend| E[Get Recommendations]
    B -->|GET /brands| F[Get Brands]
    B -->|GET /brands/{name}/perfumes| G[Get Brand Perfumes]
    
    C --> C1[Return server status]
    
    D --> D1[Load gender data]
    D1 --> D2[Filter by gender + unisex]
    D2 --> D3[Extract accords, notes, perfume_names]
    D3 --> D4[Return OptionsResponse]
    
    E --> E1[Validate request]
    E1 --> E2{Has owned_perfumes?}
    
    E2 -->|yes| E3[Extract preferences from owned perfumes]
    E2 -->|no| E4[Use explicit preferences]
    
    E3 --> E5[Call recommend_with_weighted_signals]
    E4 --> E5
    
    E5 --> E6[Filter by gender + unisex]
    E6 --> E7[Apply longevity filtering]
    E7 --> E8[Remove duplicates]
    E8 --> E9[Add links]
    E9 --> E10[Return RecommendResponse]
    
    F --> F1[Extract brands from data]
    F1 --> F2[Filter by query]
    F2 --> F3[Sort by relevance]
    F3 --> F4[Return BrandsResponse]
    
    G --> G1[Find brand in data]
    G1 --> G2[Extract perfumes]
    G2 --> G3[Remove duplicates]
    G3 --> G4[Return brand perfumes]
```

## Recommendation Algorithm Decision Tree

```mermaid
flowchart TD
    A[recommend_with_weighted_signals] --> B{owned_perfumes provided?}
    
    B -->|yes| C{preferred_notes empty?}
    B -->|no| D[Use explicit preferences]
    
    C -->|yes| E[Extract notes from owned perfumes]
    C -->|no| F{preferred_accords empty?}
    
    F -->|yes| G[Extract accords from owned perfumes]
    F -->|no| H[Use provided preferences]
    
    E --> I[Limit to 10 notes]
    G --> J[Limit to 5 accords]
    
    I --> K[Build pseudo fragrance]
    J --> K
    H --> K
    D --> K
    
    K --> L[Create note vectors]
    K --> M[Create accord vectors]
    
    L --> N[Calculate similarities]
    M --> N
    
    N --> O[Apply commonality weighting]
    O --> P[Calculate total scores]
    P --> Q{exclude_perfumes provided?}
    
    Q -->|yes| R[Filter out excluded perfumes]
    Q -->|no| S[Sort by score]
    
    R --> S
    S --> T[Return top N results]
```

## Problem: Redundant Parameters

```mermaid
graph LR
    A[Frontend Request] --> B[owned_perfumes: string[]]
    A --> C[exclude_perfumes: string[]]
    
    B --> D[Backend Processing]
    C --> D
    
    D --> E[Logic Analysis]
    E --> F["🔍 REDUNDANCY DETECTED!"]
    
    F --> G["When owned_perfumes is provided:<br/>- Backend extracts preferences<br/>- Should auto-exclude owned perfumes<br/>- exclude_perfumes becomes redundant"]
    
    G --> H[Solution: Remove exclude_perfumes]
    H --> I[Backend auto-excludes owned perfumes]
```

## API Data Flow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as Backend API
    participant REC as Recommender Engine
    participant DB as CSV Data
    
    FE->>API: POST /recommend
    Note over FE,API: { owned_perfumes: [...], exclude_perfumes: [...] }
    
    API->>API: Validate request
    API->>REC: recommend_with_weighted_signals()
    Note over API,REC: Passes BOTH owned_perfumes AND exclude_perfumes
    
    REC->>DB: Extract preferences from owned_perfumes
    REC->>REC: Build preference vectors
    REC->>REC: Calculate similarities
    REC->>REC: Filter out exclude_perfumes
    Note over REC: ❌ REDUNDANT: exclude_perfumes = owned_perfumes
    
    REC-->>API: Recommendations
    API-->>FE: { results: [...] }
```

## State Management Issues Identified

```mermaid
mindmap
  root((State Issues))
    Redundancies
      owned_perfumes vs exclude_perfumes
      Multiple loading states
      Duplicate validation logic
    Inefficiencies
      Unnecessary re-renders
      Complex computed state
      Multiple API calls for same data
    Missing Optimizations
      No memoization of expensive operations
      No debouncing on multiple inputs
      No caching of API responses
```

## Proposed Consolidation

```mermaid
flowchart LR
    A[Current Implementation] --> B[owned_perfumes]
    A --> C[exclude_perfumes]
    
    D[Optimized Implementation] --> E[owned_perfumes ONLY]
    
    B --> F[Backend Logic]
    C --> F
    F --> G["❌ Redundant filtering<br/>❌ Extra parameter<br/>❌ Confusing logic"]
    
    E --> H[Simplified Backend Logic]
    H --> I["✅ Auto-exclude owned perfumes<br/>✅ Single parameter<br/>✅ Clear intent"]
    
    style G fill:#ffcccc
    style I fill:#ccffcc
```
