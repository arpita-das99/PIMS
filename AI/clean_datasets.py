import pandas as pd

# ── business.csv ──────────────────────────────────────────────────────────────

biz = pd.read_csv("datasets/business.csv")

biz.drop(columns=["Growth"], errors="ignore", inplace=True)

expected_biz = {"Month", "Revenue", "Profit", "Customers", "Units_Sold"}
actual_biz = set(biz.columns)
if actual_biz != expected_biz:
    raise ValueError(f"business.csv columns mismatch.\n  Expected: {sorted(expected_biz)}\n  Got:      {sorted(actual_biz)}")

print("=== business.csv ===")
print(f"Columns   : {list(biz.columns)}")
print(f"Rows      : {len(biz)}")
print(f"Date range: {biz['Month'].min()} → {biz['Month'].max()}")
print(f"Revenue   : min={biz['Revenue'].min()}, max={biz['Revenue'].max()}, mean={biz['Revenue'].mean():.2f}")

bad_biz = biz[(biz["Revenue"] <= 0) | (biz["Customers"] <= 0) | (biz["Units_Sold"] <= 0)]
if not bad_biz.empty:
    print("WARNING — rows with zero/negative Revenue, Customers, or Units_Sold:")
    print(bad_biz.to_string(index=False))

biz.to_csv("datasets/business.csv", index=False)

# ── demand.csv ────────────────────────────────────────────────────────────────

dem = pd.read_csv("datasets/demand.csv")

dem.drop(columns=["Population", "Age_Group", "Competitor_Stock", "Profit"], errors="ignore", inplace=True)

expected_dem = {"Month", "Area", "Medicine", "Units_Sold", "Season", "Price"}
actual_dem = set(dem.columns)
if actual_dem != expected_dem:
    raise ValueError(f"demand.csv columns mismatch.\n  Expected: {sorted(expected_dem)}\n  Got:      {sorted(actual_dem)}")

print("\n=== demand.csv ===")
print(f"Columns   : {list(dem.columns)}")
print(f"Rows      : {len(dem)}")
print(f"Date range: {dem['Month'].min()} → {dem['Month'].max()}")
print(f"Areas     : {sorted(dem['Area'].unique())}")
print(f"Medicines : {sorted(dem['Medicine'].unique())}")
print("Rows per Area:")
print(dem["Area"].value_counts().sort_index().to_string())

bad_dem = dem[dem["Units_Sold"] <= 0]
if not bad_dem.empty:
    print("WARNING — rows with zero/negative Units_Sold:")
    print(bad_dem.to_string(index=False))

dem.to_csv("datasets/demand.csv", index=False)

# ─────────────────────────────────────────────────────────────────────────────

print("\nDatasets are clean and ready for training.")
