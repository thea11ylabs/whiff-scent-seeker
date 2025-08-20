import pandas as pd
import os

# Get CSV file from parent directory of this script
script_dir = os.path.dirname(os.path.abspath(__file__))
api_dir = os.path.dirname(script_dir)
filename = os.path.join(api_dir, "male_sellers_with_full_details_final.csv")
df = pd.read_csv(filename)

null_count = df['top_notes'].isnull().sum()

print(f"Number of null items in 'top_notes': {null_count}")

