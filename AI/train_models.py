import pandas as pd

from models.demand_model import DemandModel
from models.business_model import BusinessModel


print("\n===== Training AI Models =====\n")


# =====================================================
# DEMAND MODEL
# =====================================================

print("Training Demand Model...\n")

demand_model = DemandModel()

demand_model.train(
    "datasets/demand.csv"
)

_demand_df = pd.read_csv("datasets/demand.csv")
print("Areas trained on    :", sorted(_demand_df["Area"].dropna().unique().tolist()))
print("Medicines trained on:", sorted(_demand_df["Medicine"].dropna().unique().tolist()))


# =====================================================
# BUSINESS MODEL
# =====================================================

print("\nTraining Business Model...\n")

business_model = BusinessModel()

business_model.train(
    "datasets/business.csv"
)

_biz_df = pd.read_csv("datasets/business.csv")
print("Business date range :", _biz_df["Month"].min(), "→", _biz_df["Month"].max())


print("\n===== Training Complete =====")

_trained_areas = sorted(_demand_df["Area"].dropna().unique().tolist())

print("\nModels are ready. Input format for business predictions:")
print("  { revenue: float, customers: int, units_sold: float }")
print("\nInput format for demand predictions:")
print(f"  {{ area: one of {_trained_areas}, dataset: 'datasets/demand.csv' }}")