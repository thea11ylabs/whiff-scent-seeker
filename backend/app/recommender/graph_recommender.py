from __future__ import annotations

# Moved from project root to package path; updated import for local package.

import pandas as pd
import numpy as np
import re
from sklearn.metrics.pairwise import cosine_similarity
from .graph_embeddings import FragranceGraphEmbeddings


class GraphFragranceRecommender:
    def __init__(self, embedding_file='fragrance_embeddings.pkl'):
        """Initialize the recommender with pre-trained embeddings."""
        # Load embeddings
        self.embedder = FragranceGraphEmbeddings()
        self.embedder.load_embeddings(embedding_file)

        # Initialize dataframes
        self.women_df = None
        self.men_df = None

        # Cache for fragrance vectors
        self.fragrance_vectors = {}

    def load_data(self, women_file, men_file):
        """Load the fragrance datasets."""
        self.women_df = pd.read_csv(women_file)
        self.men_df = pd.read_csv(men_file)
        
        # Filter out rows with null main_accords and other key fields
        original_women_count = len(self.women_df)
        original_men_count = len(self.men_df)
        
        self.women_df = self.women_df.dropna(subset=['main_accords', 'name', 'by'])
        self.men_df = self.men_df.dropna(subset=['main_accords', 'name', 'by'])
        
        print(f"Loaded and filtered {len(self.women_df)} women's fragrances (from {original_women_count}) and {len(self.men_df)} men's fragrances (from {original_men_count})")
        return self

    def normalize_note(self, note):
        """Normalize a note name for better matching."""
        if not isinstance(note, str):
            return ""

        # Remove any text in parentheses
        note = re.sub(r'\([^)]*\)', '', note)
        # Convert to lowercase and remove special characters
        note = re.sub(r'[^a-z0-9\s]', '', note.lower())
        return note.strip()

    def create_fragrance_vector(self, fragrance):
        """Create an embedding vector for a fragrance based on its notes and accords."""
        # Extract all notes from the fragrance
        all_notes = []
        for note_col in ['top_notes', 'middle_notes', 'base_notes']:
            if isinstance(fragrance[note_col], str):
                notes = [self.normalize_note(n) for n in fragrance[note_col].split(',')]
                all_notes.extend([n for n in notes if n])

        # Extract accords if available
        accords = []
        if isinstance(fragrance['main_accords'], str):
            accords = [a.strip().lower() for a in fragrance['main_accords'].split(',')]

        # Get embeddings for notes and accords
        note_embeddings = []
        for note in all_notes:
            if note in self.embedder.note_embeddings:
                note_embeddings.append(self.embedder.note_embeddings[note])

        accord_embeddings = []
        for accord in accords:
            if accord in self.embedder.accord_embeddings:
                accord_embeddings.append(self.embedder.accord_embeddings[accord])

        # If we have no valid embeddings, return None
        if not note_embeddings and not accord_embeddings:
            return None

        # Calculate weighted average of embeddings
        vectors = []
        weights = []

        # Weight accords more heavily than notes
        for embedding in accord_embeddings:
            vectors.append(embedding)
            weights.append(1.5)  # Higher weight for accords

        for embedding in note_embeddings:
            vectors.append(embedding)
            weights.append(1.0)  # Normal weight for notes

        # Normalize weights
        weights = np.array(weights) / sum(weights)

        # Calculate weighted average
        fragrance_vector = np.average(vectors, axis=0, weights=weights)

        return fragrance_vector

    def get_fragrance_vector(self, fragrance_id, df):
        """Get or create the vector for a fragrance."""
        # Check if we have already calculated this vector
        cache_key = f"{df.name}_{fragrance_id}"
        if cache_key in self.fragrance_vectors:
            return self.fragrance_vectors[cache_key]

        # Create the vector
        fragrance = df.iloc[fragrance_id]
        vector = self.create_fragrance_vector(fragrance)

        # Cache the result
        if vector is not None:
            self.fragrance_vectors[cache_key] = vector

        return vector

    def recommend_similar_fragrances(self, target_fragrance_name, df, top_n=5):
        """Recommend similar fragrances to the target fragrance."""
        # Set dataframe name for caching purposes
        if df is self.women_df:
            df.name = 'women'
        elif df is self.men_df:
            df.name = 'men'
        else:
            df.name = 'custom'

        # Find target fragrance
        target_idx = df[df['name'].str.lower() == target_fragrance_name.lower()].index
        if len(target_idx) == 0:
            return []

        target_idx = target_idx[0]
        target_fragrance = df.iloc[target_idx]

        # Create vector for target fragrance
        target_vector = self.create_fragrance_vector(target_fragrance)
        if target_vector is None:
            return []

        # Calculate similarity to all fragrances
        similarities = []
        valid_indices = []

        for i, row in df.iterrows():
            if i == target_idx:
                continue  # Skip the target fragrance

            vector = self.get_fragrance_vector(i, df)
            if vector is not None:
                sim = cosine_similarity([target_vector], [vector])[0][0]
                similarities.append(sim)
                valid_indices.append(i)

        # If we have no valid comparisons, return empty list
        if not similarities:
            return []

        # Get top similar fragrances
        top_indices = np.argsort(similarities)[::-1][:top_n]

        recommendations = []
        seen_names = set()

        for idx in top_indices:
            original_idx = valid_indices[idx]
            fragrance_name = df.iloc[original_idx]['name']

            # Skip if we've already seen this fragrance name
            if fragrance_name in seen_names:
                continue

            seen_names.add(fragrance_name)
            recommendations.append({
                'name': fragrance_name,
                'brand': df.iloc[original_idx]['by'],
                'similarity': round(similarities[idx], 3),
                'main_accords': df.iloc[original_idx]['main_accords'],
                'total_rating': df.iloc[original_idx]['total_rating']
            })

            # Stop if we have enough unique recommendations
            if len(recommendations) >= top_n:
                break

        return recommendations

    def recommend_by_preferences(self, preferred_notes=None, preferred_accords=None, df=None, gender='women', top_n=5):
        """Recommend fragrances based on user preferences for notes and accords."""
        if df is None:
            if gender.lower() == 'women':
                df = self.women_df
                df.name = 'women'
            else:
                df = self.men_df
                df.name = 'men'

        if preferred_notes is None and preferred_accords is None:
            return "No preferences provided"

        # Create a pseudo-fragrance from preferences
        pseudo_fragrance = {
            'top_notes': ', '.join(preferred_notes) if preferred_notes else '',
            'middle_notes': '',
            'base_notes': '',
            'main_accords': ', '.join(preferred_accords) if preferred_accords else '',
        }

        # Create a vector for the pseudo-fragrance
        pseudo_vector = self.create_fragrance_vector(pseudo_fragrance)
        if pseudo_vector is None:
            return "Could not create embedding for preferences"

        # Calculate similarity to all fragrances
        similarities = []
        valid_indices = []

        for i, row in df.iterrows():
            # Skip fragrances with missing main_accords or total_rating
            if pd.isna(row['main_accords']) or pd.isna(row['total_rating']):
                continue

            vector = self.get_fragrance_vector(i, df)
            if vector is not None:
                sim = cosine_similarity([pseudo_vector], [vector])[0][0]
                similarities.append(sim)
                valid_indices.append(i)

        # If we have no valid comparisons, return error
        if not similarities:
            return "No fragrances found with complete data"

        # Get top similar fragrances
        top_indices = np.argsort(similarities)[::-1][:top_n]

        recommendations = []
        seen_names = set()

        for idx in top_indices:
            original_idx = valid_indices[idx]
            fragrance_name = df.iloc[original_idx]['name']

            # Skip if we've already seen this fragrance name
            if fragrance_name in seen_names:
                continue

            seen_names.add(fragrance_name)
            recommendations.append({
                'name': fragrance_name,
                'brand': df.iloc[original_idx]['by'],
                'similarity': round(similarities[idx], 3),
                'main_accords': df.iloc[original_idx]['main_accords'],
                'total_rating': df.iloc[original_idx]['total_rating']
            })

            # Stop if we have enough unique recommendations
            if len(recommendations) >= top_n:
                break

        return recommendations

    def explain_recommendation(self, recommendation, df):
        """Explain why a fragrance was recommended based on note and accord similarity."""
        frag_idx = df[df['name'] == recommendation['name']].index
        if len(frag_idx) == 0:
            return "Fragrance not found"

        fragrance = df.iloc[frag_idx[0]]

        # Extract notes and accords
        notes = []
        for note_col in ['top_notes', 'middle_notes', 'base_notes']:
            if isinstance(fragrance[note_col], str):
                notes.extend([n.strip() for n in fragrance[note_col].split(',')])

        accords = []
        if isinstance(fragrance['main_accords'], str):
            accords = [a.strip() for a in fragrance['main_accords'].split(',')]

        # Find most similar notes based on embeddings
        note_similarities = []
        for note in notes:
            normalized = self.normalize_note(note)
            if normalized in self.embedder.note_embeddings:
                embedding = self.embedder.note_embeddings[normalized]
                # Compare to all other notes
                for other_note, other_embedding in self.embedder.note_embeddings.items():
                    if other_note != normalized:
                        sim = cosine_similarity([embedding], [other_embedding])[0][0]
                        note_similarities.append((note, other_note, sim))

        # Sort by similarity
        note_similarities.sort(key=lambda x: x[2], reverse=True)

        # Format explanation
        explanation = f"'{recommendation['name']}' by {recommendation['brand']} was recommended because:\n"

        # Highlight main accords
        explanation += f"\nMain accords: {recommendation['main_accords']}\n"

        # Highlight top note connections
        if note_similarities:
            explanation += "\nKey note connections:\n"
            for i, (note1, note2, sim) in enumerate(note_similarities[:5]):
                explanation += f"- {note1} is similar to {note2} (similarity: {sim:.3f})\n"

        return explanation


