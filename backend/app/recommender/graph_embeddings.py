from __future__ import annotations

# Moved from project root to package path without functional changes.

"""
Fragrance Graph Embeddings

This module builds a graph representation of fragrance notes and accords,
then generates embeddings using node2vec to capture the semantic relationships
between different scent components.
"""

import pandas as pd
import numpy as np
import re
import networkx as nx
from node2vec import Node2Vec
import matplotlib.pyplot as plt
from sklearn.manifold import TSNE
import pickle


class FragranceGraphEmbeddings:
    def __init__(self):
        """Initialize the fragrance graph embeddings model."""
        self.G = nx.Graph()
        self.mapping = None
        self.embeddings = None
        self.accord_embeddings = {}
        self.note_embeddings = {}

    def normalize_note(self, note):
        """Normalize a note name for better matching."""
        if not isinstance(note, str):
            return ""

        # Remove any text in parentheses
        note = re.sub(r'\([^)]*\)', '', note)
        # Convert to lowercase and remove special characters
        note = re.sub(r'[^a-z0-9\s]', '', note.lower())
        return note.strip()

    def load_data(self, women_file, men_file, mapping_file):
        """Load the datasets and relational mapping."""
        # Load fragrance datasets
        self.women_df = pd.read_csv(women_file)
        self.men_df = pd.read_csv(men_file)
        
        # Filter out rows with null main_accords and other key fields
        original_women_count = len(self.women_df)
        original_men_count = len(self.men_df)
        
        self.women_df = self.women_df.dropna(subset=['main_accords', 'name', 'by'])
        self.men_df = self.men_df.dropna(subset=['main_accords', 'name', 'by'])

        # Load the relational mapping
        with open(mapping_file, 'r') as f:
            content = f.read()

        # Extract the mapping dictionary
        self.mapping = self._extract_mapping(content)

        print(f"Loaded and filtered {len(self.women_df)} women's fragrances (from {original_women_count}) and {len(self.men_df)} men's fragrances (from {original_men_count})")
        print(f"Loaded {len(self.mapping)} accord categories")

        return self

    def _extract_mapping(self, content):
        """Extract the accord mapping from the Python file content."""
        # Define the accord categories from the file
        accord_categories = [
            'amber', 'aquatic', 'aromatic', 'chypre', 'citrus', 'floral',
            'fougère', 'fruity', 'gourmand', 'green', 'leather', 'spicy', 'woody'
        ]

        mapping = {}

        for accord in accord_categories:
            mapping[accord] = {
                'definitional_notes': [],
                'common_partners': [],
                'modifiers': {}
            }

            # Extract definitional notes
            def_pattern = fr'"{accord}":\s*{{.*?"definitional_notes":\s*\[(.*?)\]'
            def_match = re.search(def_pattern, content, re.DOTALL)
            if def_match:
                notes_str = def_match.group(1)
                notes = re.findall(r'"([^"]+)"', notes_str)
                mapping[accord]['definitional_notes'] = notes

            # Extract common partners
            partners_pattern = fr'"{accord}":\s*{{.*?"common_partners":\s*\[(.*?)\]'
            partners_match = re.search(partners_pattern, content, re.DOTALL)
            if partners_match:
                partners_str = partners_match.group(1)
                partners = re.findall(r'"([^"]+)"', partners_str)
                mapping[accord]['common_partners'] = partners

            # Extract modifiers
            mod_pattern = fr'"{accord}":\s*{{.*?"common_modifiers":\s*{{(.*?)}}(?=,|\s*}})'
            mod_match = re.search(mod_pattern, content, re.DOTALL)
            if mod_match:
                modifiers_str = mod_match.group(1)
                modifier_names = re.findall(r'"([^\"]+)":\s*{', modifiers_str)

                for mod_name in modifier_names:
                    # Extract contributing notes for each modifier
                    contrib_pattern = fr'"{mod_name}":\s*{{.*?"contributing_notes":\s*\[(.*?)\]'
                    contrib_match = re.search(contrib_pattern, modifiers_str, re.DOTALL)
                    if contrib_match:
                        contrib_str = contrib_match.group(1)
                        contrib_notes = re.findall(r'"([^"]+)"', contrib_str)

                        mapping[accord]['modifiers'][mod_name] = {
                            'contributing_notes': contrib_notes
                        }

        return mapping

    def build_graph(self):
        """Build the graph representation from the relational mapping and fragrance data."""
        G = nx.Graph()

        # Add accord nodes
        for accord in self.mapping.keys():
            G.add_node(accord, type='accord')

        # Add notes nodes and connect to accords
        for accord, data in self.mapping.items():
            # Add definitional notes
            for note in data['definitional_notes']:
                normalized_note = self.normalize_note(note)
                if normalized_note:
                    G.add_node(normalized_note, type='note')
                    G.add_edge(accord, normalized_note, weight=1.0, relationship='definitional')

            # Add common partners
            for note in data['common_partners']:
                normalized_note = self.normalize_note(note)
                if normalized_note:
                    G.add_node(normalized_note, type='note')
                    G.add_edge(accord, normalized_note, weight=0.8, relationship='common_partner')

            # Add modifier notes
            for modifier, mod_data in data['modifiers'].items():
                # Create a compound node for the modifier
                mod_node = f"{accord}_{modifier}"
                G.add_node(mod_node, type='modifier')
                G.add_edge(accord, mod_node, weight=0.9, relationship='modification')

                # Connect modifier to its contributing notes
                for note in mod_data['contributing_notes']:
                    normalized_note = self.normalize_note(note)
                    if normalized_note:
                        G.add_node(normalized_note, type='note')
                        G.add_edge(mod_node, normalized_note, weight=0.7, relationship='contributing')

        # Connect notes that commonly appear together in fragrances
        note_pairs = {}

        # Process fragrances to find co-occurring notes
        for _, df in [('women', self.women_df), ('men', self.men_df)]:
            for _, row in df.iterrows():
                frag_notes = []

                # Collect all notes from this fragrance
                for note_col in ['top_notes', 'middle_notes', 'base_notes']:
                    if isinstance(row[note_col], str):
                        notes = [self.normalize_note(n) for n in row[note_col].split(',')]
                        frag_notes.extend([n for n in notes if n])

                # Count co-occurrences
                for i in range(len(frag_notes)):
                    for j in range(i + 1, len(frag_notes)):
                        pair = tuple(sorted([frag_notes[i], frag_notes[j]]))
                        if pair[0] != pair[1]:  # Avoid self-loops
                            note_pairs[pair] = note_pairs.get(pair, 0) + 1

        # Add edges for co-occurring notes (with threshold to avoid noise)
        threshold = 3  # Minimum number of co-occurrences to add an edge
        for (note1, note2), count in note_pairs.items():
            if count >= threshold:
                if note1 in G and note2 in G:
                    # Weight is proportional to co-occurrence count
                    weight = min(0.6, 0.2 + (count / 20))
                    G.add_edge(note1, note2, weight=weight, relationship='co-occurrence')

        self.G = G
        print(f"Built graph with {G.number_of_nodes()} nodes and {G.number_of_edges()} edges")

        return self

    def generate_embeddings(self, dimensions=64, walk_length=30, num_walks=200):
        """Generate node embeddings using node2vec."""
        if not self.G:
            raise ValueError("Graph is empty. Call build_graph() first.")

        # Initialize node2vec model
        node2vec = Node2Vec(
            self.G,
            dimensions=dimensions,
            walk_length=walk_length,
            num_walks=num_walks,
            workers=4,
            p=1,  # Return parameter (1 = breadth-first)
            q=0.5  # In-out parameter (< 1 = depth-first)
        )

        # Train the model
        model = node2vec.fit(
            window=10,
            min_count=1,
            batch_words=4
        )

        # Extract embeddings
        self.embeddings = {}
        for node in self.G.nodes():
            try:
                self.embeddings[node] = model.wv[node]
            except KeyError:
                # Skip nodes that weren't embedded
                continue

        # Separate note and accord embeddings for convenience
        for node, embedding in self.embeddings.items():
            if self.G.nodes[node].get('type') == 'accord':
                self.accord_embeddings[node] = embedding
            elif self.G.nodes[node].get('type') == 'note':
                self.note_embeddings[node] = embedding

        print(f"Generated {len(self.embeddings)} embeddings with {dimensions} dimensions")

        return self

    def save_embeddings(self, file_path):
        """Save the embeddings to a pickle file."""
        with open(file_path, 'wb') as f:
            pickle.dump({
                'embeddings': self.embeddings,
                'accord_embeddings': self.accord_embeddings,
                'note_embeddings': self.note_embeddings,
            }, f)

        print(f"Saved embeddings to {file_path}")

        return self

    def load_embeddings(self, file_path):
        """Load embeddings from a pickle file."""
        with open(file_path, 'rb') as f:
            data = pickle.load(f)
            self.embeddings = data['embeddings']
            self.accord_embeddings = data['accord_embeddings']
            self.note_embeddings = data['note_embeddings']

        print(f"Loaded {len(self.embeddings)} embeddings from {file_path}")

        return self

    def visualize_embeddings(self, output_file=None, node_types=None):
        """Visualize the embeddings using t-SNE."""
        if not self.embeddings:
            raise ValueError("No embeddings found. Call generate_embeddings() first.")

        # Default to showing all node types
        if node_types is None:
            node_types = ['accord', 'note', 'modifier']

        # Filter nodes by type
        nodes = []
        colors = []
        labels = {}

        for node, embedding in self.embeddings.items():
            node_type = self.G.nodes[node].get('type')
            if node_type in node_types:
                nodes.append(node)
                if node_type == 'accord':
                    colors.append('red')
                elif node_type == 'note':
                    colors.append('blue')
                else:  # modifier
                    colors.append('green')

                # Only label accords and a few important notes
                if node_type == 'accord' or node in ['vanilla', 'rose', 'sandalwood', 'bergamot', 'musk']:
                    labels[node] = node

        # Convert embeddings to matrix for t-SNE
        X = np.array([self.embeddings[node] for node in nodes])

        # Apply t-SNE for dimensionality reduction
        tsne = TSNE(n_components=2, random_state=42, perplexity=30)
        X_tsne = tsne.fit_transform(X)

        # Plot
        plt.figure(figsize=(12, 10))
        plt.scatter(X_tsne[:, 0], X_tsne[:, 1], c=colors, alpha=0.7)

        # Add labels
        for i, node in enumerate(nodes):
            if node in labels:
                plt.annotate(
                    labels[node],
                    (X_tsne[i, 0], X_tsne[i, 1]),
                    fontsize=9,
                    alpha=0.8
                )

        plt.title('t-SNE visualization of fragrance graph embeddings')
        plt.xlabel('t-SNE dimension 1')
        plt.ylabel('t-SNE dimension 2')

        # Add legend
        legend_elements = [
            plt.Line2D([0], [0], marker='o', color='w', markerfacecolor='red', markersize=10, label='Accord'),
            plt.Line2D([0], [0], marker='o', color='w', markerfacecolor='blue', markersize=10, label='Note'),
            plt.Line2D([0], [0], marker='o', color='w', markerfacecolor='green', markersize=10, label='Modifier')
        ]
        plt.legend(handles=legend_elements, loc='upper right')

        if output_file:
            plt.savefig(output_file, dpi=300, bbox_inches='tight')
            print(f"Visualization saved to {output_file}")
        else:
            plt.show()

        return self


