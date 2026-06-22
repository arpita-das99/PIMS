from models.demand_model import DemandModel
from models.business_model import BusinessModel


print("\n===== AI Pharmacy Analytics Dashboard =====\n")


# =====================================================
# AREA MEDICINE DEMAND ANALYTICS
# =====================================================

demand = DemandModel()

demand_prediction = demand.predict_area_demand(

    area="guwahati",

    dataset="datasets/demand.csv"
)


print("Area Medicine Demand")
print("-----------------------------")

print("Area: guwahati\n")


for item in demand_prediction:

    print(
        f"Medicine: {item['medicine']}"
    )

    print(
        f"Predicted Demand: "
        f"{item['predicted_demand']} units"
    )

    print(
        f"Expected Price: "
        f"₹{item['price']}"
    )

    print("-----------------------------")


# =====================================================
# BUSINESS INTELLIGENCE REPORT
# =====================================================

business = BusinessModel()

top_medicines = [

    item["medicine"]

    for item in demand_prediction
]

report = business.generate_report(

    dataset="datasets/business.csv",

    input_data={

        "Revenue": 20000,

        "Customers": 900,

        "Units_Sold": 1500
    },

    top_medicines=top_medicines
)


print("\nBusiness Intelligence")
print("-----------------------------")

print(
    f"Last Month Revenue: "
    f"₹{report['last_month_revenue']}"
)

print(
    f"Expected Revenue: "
    f"₹{report['expected_revenue']}"
)

print(
    f"Financial Trend: "
    f"{report['financial_trend']}"
)

print("\nRecommended Medicines:")

for medicine in (

    report["recommended_medicines"]
):

    print(f"- {medicine}")

print("\nSuggested Business Trends:")

for suggestion in (

    report["business_suggestions"]
):

    print(f"- {suggestion}")


print("\n=== In production, PIMS backend will send ===")
print("Business: { revenue: sum(bill.totalAmount), customers: count(bills), units_sold: sum(bill.quantity) }")
print("Demand:   { area: admin.location from User model }")

print("\n===== End =====")