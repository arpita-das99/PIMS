import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

from models.business_model import BusinessModel
from models.demand_model import DemandModel


def _to_python(obj):
    """Recursively convert numpy scalars/arrays to Python-native types."""
    if isinstance(obj, dict):
        return {k: _to_python(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_to_python(v) for v in obj]
    if isinstance(obj, np.integer):
        return int(obj)
    if isinstance(obj, np.floating):
        return float(obj)
    if isinstance(obj, np.ndarray):
        return obj.tolist()
    return obj


app = Flask(__name__)
CORS(app)

DEMAND_DATASET  = "datasets/demand.csv"
BUSINESS_DATASET = "datasets/business.csv"

business = BusinessModel()
demand   = DemandModel()


# =========================================================
# BUSINESS GROWTH PAGE
# POST /ai/business-growth
# Body: {
#   revenue: number,
#   customers: number,
#   units_sold: number,
#   bills: [{ medicine_name, quantity, totalAmount, category }]  -- optional
# }
# Returns all data needed for BusinessGrowth.js
# =========================================================

@app.route("/ai/business-growth", methods=["POST"])
def business_growth():
    try:
        body = request.get_json()

        input_data = {
            "Revenue":    float(body.get("revenue",    0)),
            "Customers":  int(body.get("customers",    0)),
            "Units_Sold": float(body.get("units_sold", 0)),
        }

        bills = body.get("bills", [])

        # Revenue growth chart (uses live MongoDB bills when available)
        revenue_series = business.revenue_growth_series(BUSINESS_DATASET, bills=bills)

        # Top selling medicines from PIMS bills
        top_medicines = business.top_selling_medicines(bills)

        # Sales by category from PIMS bills
        sales_by_cat = business.sales_by_category(bills, DEMAND_DATASET)

        # AI recommendations (uses live MongoDB bills for last-month comparison)
        top_names = [m["name"] for m in top_medicines]
        recommendations = business.ai_recommendations(
            input_data, BUSINESS_DATASET, top_names, bills=bills
        )

        return jsonify({
            "revenue_series":    revenue_series,
            "top_medicines":     top_medicines,
            "sales_by_category": sales_by_cat,
            "recommendations":   recommendations,
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =========================================================
# DEMAND FORECAST PAGE
# POST /ai/demand-forecast
# Body: { area: string }
# Returns all data needed for DemandForecast.js
# =========================================================

@app.route("/ai/demand-forecast", methods=["POST"])
def demand_forecast():
    try:
        body = request.get_json()

        area = body.get("area", "guwahati")

        # Demand prediction line chart (actual + predicted)
        prediction_series = demand.demand_prediction_series(area, DEMAND_DATASET)

        # Demand by medicine horizontal bar chart (top 5)
        by_medicine = demand.demand_by_medicine(area, DEMAND_DATASET)

        # Seasonal trends line chart
        seasonal = demand.seasonal_trends(DEMAND_DATASET)

        # AI smart suggestions
        suggestions = demand.ai_smart_suggestions(area, DEMAND_DATASET)

        return jsonify({
            "prediction_series": prediction_series,
            "by_medicine":       by_medicine,
            "seasonal_trends":   seasonal,
            "suggestions":       suggestions,
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =========================================================
# FINANCIAL ANALYSIS PAGE
# POST /ai/financial-analysis
# Body: {
#   bills: [{ medicine_name, totalAmount }],  -- optional
#   pims_stats: { currentMonthRevenue, grossProfit, netProfit, totalSalaries }
# }
# Returns all data needed for FinancialAnalysis.js
# =========================================================

@app.route("/ai/financial-analysis", methods=["POST"])
def financial_analysis():
    try:
        body = request.get_json()

        bills      = body.get("bills", [])
        pims_stats = body.get("pims_stats", {})

        # Revenue trend chart (uses live MongoDB bills when available)
        rev_trend = business.revenue_trend(BUSINESS_DATASET, bills=bills)

        # Revenue vs expenses chart (uses live MongoDB bills + salary data)
        rev_vs_exp = business.revenue_vs_expenses(BUSINESS_DATASET, bills=bills, pims_stats=pims_stats)

        # Top revenue medicines bar chart
        top_rev_meds = business.top_revenue_medicines(bills, DEMAND_DATASET)

        # Monthly summary table (uses live MongoDB bills)
        monthly = business.monthly_summary(BUSINESS_DATASET, bills=bills, pims_stats=pims_stats)

        # AI financial insights (uses live MongoDB bills for revenue comparison)
        insights = business.financial_insights(BUSINESS_DATASET, pims_stats, bills=bills)

        return jsonify({
            "revenue_trend":        rev_trend,
            "revenue_vs_expenses":  rev_vs_exp,
            "top_revenue_medicines": top_rev_meds,
            "monthly_summary":      monthly,
            "insights":             insights,
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =========================================================
# DEMO ENDPOINT
# Returns all data needed by all 3 frontend AI pages,
# computed from the trained models using demo inputs
# (Guwahati area, standard demo business metrics).
# Used while no real pharmacy data exists in PIMS.
# =========================================================

@app.route("/ai/demo", methods=["GET"])
def ai_demo():
    try:
        area       = "guwahati"
        input_data = {"Revenue": 20000, "Customers": 900, "Units_Sold": 1500}

        top_medicines = demand.predict_area_demand(area, DEMAND_DATASET)
        top_names     = [m["medicine"] for m in top_medicines]

        payload = {
            "demand": {
                "top_medicines":     top_medicines,
                "prediction_series": demand.demand_prediction_series(area, DEMAND_DATASET),
                "by_medicine":       demand.demand_by_medicine(area, DEMAND_DATASET),
                "seasonal_trends":   demand.seasonal_trends(DEMAND_DATASET),
                "suggestions":       demand.ai_smart_suggestions(area, DEMAND_DATASET),
            },
            "business": {
                "revenue_series": business.revenue_growth_series(BUSINESS_DATASET),
                "top_medicines": [
                    {
                        "name":    m["medicine"],
                        "sales":   f"{round(m['predicted_demand'])} Units",
                        "revenue": f"₹{round(m['price'] * m['predicted_demand'])}",
                    }
                    for m in top_medicines[:3]
                ],
                "sales_by_category": business.sales_by_category([], DEMAND_DATASET),
                "recommendations":   business.ai_recommendations(
                    input_data, BUSINESS_DATASET, top_names
                ),
            },
            "financial": {
                "revenue_trend":         business.revenue_trend(BUSINESS_DATASET),
                "revenue_vs_expenses":   business.revenue_vs_expenses(BUSINESS_DATASET),
                "top_revenue_medicines": business.top_revenue_medicines([], DEMAND_DATASET),
                "monthly_summary":       business.monthly_summary(BUSINESS_DATASET),
                "insights":              business.financial_insights(BUSINESS_DATASET, {}),
            },
        }
        return jsonify(_to_python(payload))

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =========================================================
# HEALTH CHECK
# =========================================================

@app.route("/", methods=["GET"])
def health():
    return jsonify({"status": "AI server running"})


if __name__ == "__main__":
    app.run(port=5002, debug=True)
