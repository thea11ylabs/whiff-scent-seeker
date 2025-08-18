import pandas as pd

filename = "male_sellers_with_full_details_final.csv"
df = pd.read_csv(filename)

null_count = df['top_notes'].isnull().sum()

print(f"Number of null items in 'top_notes': {null_count}")

