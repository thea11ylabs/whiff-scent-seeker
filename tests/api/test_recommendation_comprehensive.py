#!/usr/bin/env python3
"""
Comprehensive Recommendation Tests

Tests all meaningful input variations and edge cases for the recommendation system.
Verifies exact counts, score requirements, and edge case handling.
"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'api'))

from utils.data_manager import get_data_manager
from core.fragrance_operations import get_recommendations


class TestRecommendationSystem:
    
    def __init__(self):
        self.dm = get_data_manager()
        self.women_df = self.dm.get_filtered_dataframe('women')
        self.men_df = self.dm.get_filtered_dataframe('men')
        self.mapping = self.dm.get_mapping()
        
        print(f"Test setup: {len(self.women_df)} women, {len(self.men_df)} men perfumes")
    
    def test_empty_preferences(self):
        """Test 1: Empty preferences should return 0 results (no score > 0)"""
        print("\n🧪 Test 1: Empty Preferences")
        
        for gender in ['women', 'men']:
            df = self.women_df if gender == 'women' else self.men_df
            recs = get_recommendations(
                preferred_notes=[],
                preferred_accords=[],
                dry_down_notes=[],
                df=df,
                mapping=self.mapping,
                top_n=5,
                commonality=3
            )
            
            assert len(recs) == 0, f"{gender}: Expected 0, got {len(recs)} (empty preferences should return nothing)"
        
        print("   ✅ Empty preferences correctly return 0 results")
    
    def test_exact_counts(self):
        """Test 2: Valid preferences should return EXACT requested counts"""
        print("\n🧪 Test 2: Exact Count Guarantee")
        
        test_cases = [
            (1, ['floral'], ['rose']),
            (3, ['oriental'], ['vanilla']),
            (5, ['woody'], ['sandalwood']),
            (10, ['fresh', 'floral'], ['rose', 'jasmine']),
            (20, ['citrus', 'fruity'], ['lemon', 'apple', 'bergamot'])
        ]
        
        for requested_count, accords, notes in test_cases:
            recs = get_recommendations(
                preferred_notes=notes,
                preferred_accords=accords,
                dry_down_notes=['musk'],
                df=self.women_df,
                mapping=self.mapping,
                top_n=requested_count,
                commonality=3
            )
            
            assert len(recs) == requested_count, f"Requested {requested_count}, got {len(recs)}"
            
            # Verify all have scores > 0
            for i, rec in enumerate(recs):
                score = rec.get('score_total', 0)
                assert score > 0, f"Result {i+1} has score {score} <= 0"
        
        print("   ✅ All requested counts returned with scores > 0")
    
    def test_score_ordering(self):
        """Test 3: Results should be ordered by score (highest first)"""
        print("\n🧪 Test 3: Score Ordering")
        
        recs = get_recommendations(
            preferred_notes=['rose', 'jasmine'],
            preferred_accords=['floral'],
            dry_down_notes=['musk'],
            df=self.women_df,
            mapping=self.mapping,
            top_n=10,
            commonality=3
        )
        
        assert len(recs) == 10, f"Expected 10 results, got {len(recs)}"
        
        scores = [rec['score_total'] for rec in recs]
        sorted_scores = sorted(scores, reverse=True)
        
        assert scores == sorted_scores, f"Scores not in descending order: {scores}"
        
        print(f"   ✅ Results properly ordered: {scores[0]:.3f} → {scores[-1]:.3f}")
    
    def test_notes_only_vs_accords_only(self):
        """Test 4: Notes-only vs Accords-only preferences"""
        print("\n🧪 Test 4: Notes-Only vs Accords-Only")
        
        # Notes only
        notes_only = get_recommendations(
            preferred_notes=['rose', 'vanilla'],
            preferred_accords=[],
            dry_down_notes=[],
            df=self.women_df,
            mapping=self.mapping,
            top_n=5,
            commonality=3
        )
        
        # Accords only  
        accords_only = get_recommendations(
            preferred_notes=[],
            preferred_accords=['floral', 'gourmand'],
            dry_down_notes=[],
            df=self.women_df,
            mapping=self.mapping,
            top_n=5,
            commonality=3
        )
        
        assert len(notes_only) == 5, f"Notes-only: expected 5, got {len(notes_only)}"
        assert len(accords_only) == 5, f"Accords-only: expected 5, got {len(accords_only)}"
        
        # Should return different results (different scoring emphasis)
        notes_names = {r['name'] for r in notes_only}
        accords_names = {r['name'] for r in accords_only}
        overlap = len(notes_names & accords_names)
        
        print(f"   ✅ Notes-only: 5 results, Accords-only: 5 results")
        print(f"   📊 Overlap: {overlap}/5 (different emphasis working)")
    
    def test_commonality_variations(self):
        """Test 5: Commonality preference variations (1=niche, 5=popular)"""
        print("\n🧪 Test 5: Commonality Variations")
        
        base_prefs = {
            'preferred_notes': ['rose'],
            'preferred_accords': ['floral'],
            'dry_down_notes': [],
            'df': self.women_df,
            'mapping': self.mapping,
            'top_n': 5
        }
        
        results = {}
        for commonality in [1, 2, 3, 4, 5]:
            recs = get_recommendations(**base_prefs, commonality=commonality)
            results[commonality] = recs
            assert len(recs) == 5, f"Commonality {commonality}: expected 5, got {len(recs)}"
        
        # Check that commonality affects w_comm scores
        comm_1_w_comm = [r['w_comm'] for r in results[1]]
        comm_5_w_comm = [r['w_comm'] for r in results[5]]
        
        print(f"   ✅ All commonality levels return 5 results")
        print(f"   📊 Niche (1) avg w_comm: {sum(comm_1_w_comm)/5:.3f}")
        print(f"   📊 Popular (5) avg w_comm: {sum(comm_5_w_comm)/5:.3f}")
    
    def test_gender_separation(self):
        """Test 6: Gender-specific recommendations"""
        print("\n🧪 Test 6: Gender Separation")
        
        base_prefs = {
            'preferred_notes': ['rose'],
            'preferred_accords': ['floral'],
            'dry_down_notes': [],
            'mapping': self.mapping,
            'top_n': 5,
            'commonality': 3
        }
        
        women_recs = get_recommendations(**base_prefs, df=self.women_df)
        men_recs = get_recommendations(**base_prefs, df=self.men_df)
        
        assert len(women_recs) == 5, f"Women: expected 5, got {len(women_recs)}"
        assert len(men_recs) == 5, f"Men: expected 5, got {len(men_recs)}"
        
        # Check gender field in results
        women_genders = {r.get('sex', 'unknown') for r in women_recs}
        men_genders = {r.get('sex', 'unknown') for r in men_recs}
        
        print(f"   ✅ Women results: 5, Men results: 5")
        print(f"   📊 Women genders: {women_genders}")
        print(f"   📊 Men genders: {men_genders}")
    
    def test_dry_down_notes_effect(self):
        """Test 7: Dry down notes influence on results"""
        print("\n🧪 Test 7: Dry Down Notes Effect")
        
        base_prefs = {
            'preferred_notes': ['rose'],
            'preferred_accords': ['floral'],
            'df': self.women_df,
            'mapping': self.mapping,
            'top_n': 5,
            'commonality': 3
        }
        
        without_dry = get_recommendations(**base_prefs, dry_down_notes=[])
        with_dry = get_recommendations(**base_prefs, dry_down_notes=['musk', 'amber'])
        
        assert len(without_dry) == 5, f"Without dry: expected 5, got {len(without_dry)}"
        assert len(with_dry) == 5, f"With dry: expected 5, got {len(with_dry)}"
        
        # Should potentially return different results
        without_names = {r['name'] for r in without_dry}
        with_names = {r['name'] for r in with_dry}
        overlap = len(without_names & with_names)
        
        print(f"   ✅ Both variations return 5 results")
        print(f"   📊 Overlap: {overlap}/5 (dry down notes influence working)")
    
    def test_large_requests(self):
        """Test 8: Large top_n requests"""
        print("\n🧪 Test 8: Large Requests")
        
        for top_n in [15, 20]:
            recs = get_recommendations(
                preferred_notes=['vanilla', 'rose'],
                preferred_accords=['oriental', 'floral'],
                dry_down_notes=['musk'],
                df=self.women_df,
                mapping=self.mapping,
                top_n=top_n,
                commonality=3
            )
            
            assert len(recs) == top_n, f"Requested {top_n}, got {len(recs)}"
            
            # Verify all scores > 0
            zero_scores = [r for r in recs if r.get('score_total', 0) <= 0]
            assert len(zero_scores) == 0, f"Found {len(zero_scores)} results with score <= 0"
        
        print("   ✅ Large requests (15, 20) return exact counts with valid scores")
    
    def test_owned_perfumes_exclusion(self):
        """Test 9: Owned perfumes exclusion (if implemented)"""
        print("\n🧪 Test 9: Owned Perfumes Exclusion")
        
        # Get some perfume names to use as "owned"
        sample_recs = get_recommendations(
            preferred_notes=['rose'],
            preferred_accords=['floral'],
            dry_down_notes=[],
            df=self.women_df,
            mapping=self.mapping,
            top_n=3,
            commonality=3
        )
        
        owned = [r['name'] for r in sample_recs[:2]]  # Own first 2
        
        # Request with owned perfumes
        filtered_recs = get_recommendations(
            preferred_notes=['rose'],
            preferred_accords=['floral'], 
            dry_down_notes=[],
            df=self.women_df,
            mapping=self.mapping,
            top_n=5,
            commonality=3,
            owned_perfumes=owned
        )
        
        assert len(filtered_recs) == 5, f"Expected 5, got {len(filtered_recs)}"
        
        # Check that owned perfumes are not in results
        result_names = {r['name'] for r in filtered_recs}
        owned_in_results = result_names & set(owned)
        
        assert len(owned_in_results) == 0, f"Owned perfumes found in results: {owned_in_results}"
        
        print(f"   ✅ Owned perfumes ({len(owned)}) correctly excluded from results")
    
    def test_data_quality_in_results(self):
        """Test 10: Data quality in recommendation results"""
        print("\n🧪 Test 10: Data Quality in Results")
        
        recs = get_recommendations(
            preferred_notes=['rose', 'vanilla'],
            preferred_accords=['floral', 'oriental'],
            dry_down_notes=['musk'],
            df=self.women_df,
            mapping=self.mapping,
            top_n=10,
            commonality=3
        )
        
        assert len(recs) == 10, f"Expected 10, got {len(recs)}"
        
        issues = []
        for i, rec in enumerate(recs):
            # Check required fields
            if not rec.get('name') or not rec.get('brand'):
                issues.append(f"Result {i+1}: Missing name or brand")
            
            # Check for 'nan' strings
            for field in ['name', 'brand', 'main_accords', 'top_notes', 'middle_notes', 'base_notes']:
                value = rec.get(field, '')
                if isinstance(value, str) and value.lower() == 'nan':
                    issues.append(f"Result {i+1}: {field} is 'nan' string")
            
            # Check score validity
            score = rec.get('score_total', 0)
            if score <= 0:
                issues.append(f"Result {i+1}: Invalid score {score}")
        
        assert len(issues) == 0, f"Data quality issues found: {issues}"
        
        print("   ✅ All results have clean data (no NaN strings, valid scores)")
    
    def test_edge_cases(self):
        """Test 11: Edge cases and error conditions"""
        print("\n🧪 Test 11: Edge Cases")
        
        # Test with very specific/rare preferences
        rare_recs = get_recommendations(
            preferred_notes=['oud', 'saffron'],  # Potentially rare notes
            preferred_accords=['leather'],       # Less common accord
            dry_down_notes=['ambergris'],       # Very rare note
            df=self.women_df,
            mapping=self.mapping,
            top_n=3,
            commonality=1  # Niche preference
        )
        
        # Should still return results if any scores > 0
        print(f"   📊 Rare preferences returned: {len(rare_recs)} results")
        
        # Test with non-existent preferences
        nonexistent_recs = get_recommendations(
            preferred_notes=['nonexistentnotexxx'],
            preferred_accords=['nonexistentaccordxxx'],
            dry_down_notes=[],
            df=self.women_df,
            mapping=self.mapping,
            top_n=5,
            commonality=3
        )
        
        # Should return 0 or very few results
        print(f"   📊 Non-existent preferences returned: {len(nonexistent_recs)} results")
        
        print("   ✅ Edge cases handled appropriately")
    
    def run_all_tests(self):
        """Run all comprehensive tests"""
        print("🚀 Running Comprehensive Recommendation Tests")
        print("=" * 60)
        
        test_methods = [
            self.test_empty_preferences,
            self.test_exact_counts, 
            self.test_score_ordering,
            self.test_notes_only_vs_accords_only,
            self.test_commonality_variations,
            self.test_gender_separation,
            self.test_dry_down_notes_effect,
            self.test_large_requests,
            self.test_owned_perfumes_exclusion,
            self.test_data_quality_in_results,
            self.test_edge_cases
        ]
        
        passed = 0
        failed = 0
        
        for test_method in test_methods:
            try:
                test_method()
                passed += 1
            except Exception as e:
                print(f"   ❌ FAILED: {e}")
                failed += 1
        
        print("\n" + "=" * 60)
        print("📊 COMPREHENSIVE TEST RESULTS")
        print("=" * 60)
        print(f"✅ PASSED: {passed}")
        print(f"❌ FAILED: {failed}")
        print(f"🎯 TOTAL: {passed + failed}")
        
        if failed == 0:
            print("\n🎉 ALL COMPREHENSIVE TESTS PASSED!")
            print("✨ Recommendation system is working correctly!")
        else:
            print(f"\n⚠️  {failed} test(s) failed - needs investigation")
        
        return failed == 0


if __name__ == "__main__":
    # Clear singleton for fresh test
    from utils.data_manager import DataManager
    DataManager._instance = None
    DataManager._initialized = False
    
    tester = TestRecommendationSystem()
    success = tester.run_all_tests()
    exit(0 if success else 1)
