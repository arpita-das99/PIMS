import pandas as pd
import joblib
import os

from xgboost import XGBRegressor


class BusinessModel:

    def __init__(self):

        self.profit_model = XGBRegressor(

            n_estimators=500,

            learning_rate=0.03,

            max_depth=5,

            subsample=0.85,

            colsample_bytree=0.85,

            objective="reg:squarederror",

            random_state=42
        )

    # =====================================================
    # FEATURE ENGINEERING
    # =====================================================

    def _prepare_features(self, data):

        data = data.copy()

        # ---------------------------------------------
        # Derived Features
        # ---------------------------------------------

        data["Sales_Per_Customer"] = (

            data["Units_Sold"]
            / data["Customers"]
        )

        data["Revenue_Per_Customer"] = (

            data["Revenue"]
            / data["Customers"]
        )

        # ---------------------------------------------
        # Clean Invalid Values
        # ---------------------------------------------

        data = data.replace(
            [float("inf"), float("-inf")],
            0
        )

        data = data.fillna(0)

        return data

    # =====================================================
    # TRAIN MODEL
    # =====================================================

    def train(

        self,

        dataset,

        target="Revenue"
    ):

        data = pd.read_csv(dataset)

        data = self._prepare_features(data)

        # Drop target, Profit (not available at prediction time),
        # and Month (specific month dummies are useless for future data)
        drop_cols = [c for c in [target, "Profit", "Month"] if c in data.columns]
        X = data.drop(columns=drop_cols)

        y = data[target]

        X = pd.get_dummies(X)

        columns = X.columns.tolist()

        self.profit_model.fit(X, y)

        os.makedirs(
            "saved_models",
            exist_ok=True
        )

        joblib.dump(

            self.profit_model,

            "saved_models/profit_model.pkl"
        )

        joblib.dump(

            columns,

            "saved_models/business_columns.pkl"
        )

        print(
            "\nBusiness Model Saved"
        )

    # =====================================================
    # PREDICT REVENUE
    # =====================================================

    def predict(self, input_data):

        model = joblib.load(
            "saved_models/profit_model.pkl"
        )

        columns = joblib.load(
            "saved_models/business_columns.pkl"
        )

        df = pd.DataFrame([input_data])

        df = self._prepare_features(df)

        df = pd.get_dummies(df)

        df = df.reindex(
            columns=columns,
            fill_value=0
        )

        predicted_revenue = float(model.predict(df)[0])

        return round(predicted_revenue, 2)

    # =====================================================
    # REVENUE GROWTH CHART (last 6 months + next month)
    # Used by: BusinessGrowth page — Revenue Growth chart
    # Input: bills list from PIMS (preferred) or dataset path (fallback)
    # Output: list of { month, revenue } for 7 points
    # =====================================================

    def revenue_growth_series(self, dataset, bills=None):

        if bills:
            try:
                df = pd.DataFrame(bills)
                if "createdAt" in df.columns and not df.empty:
                    df["_dt"] = pd.to_datetime(df["createdAt"], errors="coerce")
                    df = df.dropna(subset=["_dt"])
                    df["_period"] = df["_dt"].dt.to_period("M")
                    monthly = df.groupby("_period")["totalAmount"].sum().sort_index()
                    last_6 = monthly.tail(6)

                    if not last_6.empty:
                        series = []
                        for period, revenue in last_6.items():
                            series.append({
                                "month": str(period),
                                "revenue": round(float(revenue), 2),
                                "type": "actual"
                            })

                        # Predict next month using trained model
                        try:
                            n_months = len(last_6)
                            input_data = {
                                "Revenue": float(last_6.iloc[-1]),
                                "Customers": max(int(len(df) / n_months), 1),
                                "Units_Sold": float(df["quantity"].sum() / n_months)
                                if "quantity" in df.columns else float(last_6.mean()),
                            }
                            predicted = self.predict(input_data)
                            next_period = last_6.index[-1] + 1
                            series.append({
                                "month": str(next_period),
                                "revenue": round(float(predicted), 2),
                                "type": "predicted"
                            })
                        except Exception:
                            pass

                        return series
            except Exception:
                pass

        # Fallback: use static CSV dataset
        data = pd.read_csv(dataset)
        last_6 = data.tail(6).copy()
        series = []

        for _, row in last_6.iterrows():
            series.append({
                "month": str(row["Month"]),
                "revenue": round(float(row["Revenue"]), 2),
                "type": "actual"
            })

        latest = last_6.iloc[-1]
        input_data = {
            "Revenue": float(latest["Revenue"]),
            "Customers": int(latest["Customers"]),
            "Units_Sold": float(latest["Units_Sold"])
        }
        predicted = self.predict(input_data)
        last_month = pd.to_datetime(str(latest["Month"]))
        next_month = last_month + pd.DateOffset(months=1)
        series.append({
            "month": next_month.strftime("%Y-%m"),
            "revenue": predicted,
            "type": "predicted"
        })

        return series

    # =====================================================
    # TOP SELLING MEDICINES
    # Used by: BusinessGrowth page — Top Selling Medicines
    # Input: bills list from PIMS
    #   bills = [{ medicine_name, quantity, totalAmount }, ...]
    # Output: top 3 medicines by revenue
    # =====================================================

    def top_selling_medicines(self, bills):

        if not bills:
            return []

        df = pd.DataFrame(bills)

        # Aggregate by medicine name
        grouped = (
            df.groupby("medicine_name")
            .agg(
                total_revenue=("totalAmount", "sum"),
                total_units=("quantity", "sum")
            )
            .reset_index()
            .sort_values("total_revenue", ascending=False)
            .head(3)
        )

        result = []

        for _, row in grouped.iterrows():

            result.append({
                "name": str(row["medicine_name"]),
                "sales": f"{int(row['total_units'])} Units",
                "revenue": f"₹{round(float(row['total_revenue']), 0):.0f}"
            })

        return result

    # =====================================================
    # SALES BY CATEGORY
    # Used by: BusinessGrowth page — Sales By Category chart
    # Input: bills list from PIMS
    #   bills = [{ category, totalAmount }, ...]
    # Output: list of { category, percentage }
    # =====================================================

    def sales_by_category(self, bills, demand_dataset=None):

        # ---------------------------------------------
        # 1) Real categorized bills from PIMS (production)
        # ---------------------------------------------
        if bills:

            df = pd.DataFrame(bills)

            if "category" in df.columns:

                grouped = (
                    df.groupby("category")["totalAmount"]
                    .sum()
                    .reset_index()
                )

                total = grouped["totalAmount"].sum()

                if total > 0:
                    grouped["percentage"] = (
                        (grouped["totalAmount"] / total * 100)
                        .round(0)
                        .astype(int)
                    )

                    return (
                        grouped
                        .sort_values("percentage", ascending=False)
                        .head(4)
                        [["category", "percentage"]]
                        .to_dict(orient="records")
                    )

        # ---------------------------------------------
        # 2) No categorized bills yet — derive the split from the
        #    demand dataset by mapping each medicine to its primary
        #    dosage form and summing estimated revenue (Units_Sold * Price)
        #    per category. The medicine->form map is domain knowledge
        #    (like the seasonal_trends mapping); the percentages are
        #    computed from real dataset values, not hardcoded.
        # ---------------------------------------------
        if demand_dataset:
            try:
                category_map = {
                    "Paracetamol": "Tablets & Capsules",
                    "Ibuprofen":   "Tablets & Capsules",
                    "Aspirin":     "Tablets & Capsules",
                    "Alprazolam":  "Tablets & Capsules",
                    "Zolpidem":    "Tablets & Capsules",
                    "Loratadine":  "Syrups & Suspensions",
                    "Diclofenac":  "Injections & IVs",
                    "Salbutamol":  "Others",
                }

                data = pd.read_csv(demand_dataset)
                data["_revenue"] = data["Units_Sold"] * data["Price"]
                data["_category"] = data["Medicine"].map(category_map).fillna("Others")

                grouped = data.groupby("_category")["_revenue"].sum()
                total = float(grouped.sum())

                if total > 0:
                    order = [
                        "Tablets & Capsules",
                        "Syrups & Suspensions",
                        "Injections & IVs",
                        "Others",
                    ]
                    result = [
                        {
                            "category": cat,
                            "percentage": int(round(float(grouped[cat]) / total * 100)),
                        }
                        for cat in order
                        if cat in grouped.index
                    ]
                    if result:
                        return result
            except Exception:
                pass

        # ---------------------------------------------
        # 3) Final fallback (only if dataset is unavailable)
        # ---------------------------------------------
        return [
            {"category": "Tablets & Capsules", "percentage": 45},
            {"category": "Syrups & Suspensions", "percentage": 25},
            {"category": "Injections & IVs", "percentage": 18},
            {"category": "Others", "percentage": 12},
        ]

    # =====================================================
    # AI RECOMMENDATIONS
    # Used by: BusinessGrowth page — AI Recommendations
    # Input: input_data { Revenue, Customers, Units_Sold },
    #        dataset path, top_medicines list
    # Output: list of recommendation strings
    # =====================================================

    def ai_recommendations(self, input_data, dataset, top_medicines, bills=None):

        # Always load CSV for avg_customers fallback
        data = pd.read_csv(dataset)

        # Use real MongoDB bills for last-month revenue when available
        last_revenue = None
        if bills:
            try:
                df = pd.DataFrame(bills)
                if "createdAt" in df.columns and not df.empty:
                    df["_dt"] = pd.to_datetime(df["createdAt"], errors="coerce")
                    df = df.dropna(subset=["_dt"])
                    df["_period"] = df["_dt"].dt.to_period("M")
                    monthly = df.groupby("_period")["totalAmount"].sum().sort_index()
                    if len(monthly) >= 2:
                        last_revenue = float(monthly.iloc[-2])
            except Exception:
                pass

        if last_revenue is None:
            latest = data.iloc[-1]
            last_revenue = float(latest["Revenue"])

        expected = self.predict(input_data)

        growth_pct = (
            ((expected - last_revenue) / last_revenue * 100)
            if last_revenue > 0 else 0
        )

        recommendations = []

        if growth_pct > 5:
            recommendations.append(
                f"Revenue projected to grow {round(growth_pct, 1)}% — "
                "increase stock for high-demand medicines"
            )
        elif growth_pct < -5:
            recommendations.append(
                f"Revenue may decline {abs(round(growth_pct, 1))}% — "
                "review pricing and slow-moving inventory"
            )
        else:
            recommendations.append(
                "Revenue trend is stable — maintain current stock levels"
            )

        if top_medicines:
            recommendations.append(
                f"Top performer: {top_medicines[0]} — "
                "ensure adequate stock levels"
            )

        avg_customers = float(data["Customers"].mean())

        if input_data.get("Customers", 0) > avg_customers:
            recommendations.append(
                "Above-average customer footfall detected — "
                "consider loyalty pricing"
            )
        else:
            recommendations.append(
                "Run promotions to boost customer footfall"
            )

        return recommendations

    # =====================================================
    # FINANCIAL: REVENUE TREND (6 months actual)
    # Used by: FinancialAnalysis page — Revenue Trend chart
    # =====================================================

    def revenue_trend(self, business_dataset: str, bills=None):

        if bills:
            try:
                df = pd.DataFrame(bills)
                if "createdAt" in df.columns and not df.empty:
                    df["_dt"] = pd.to_datetime(df["createdAt"], errors="coerce")
                    df = df.dropna(subset=["_dt"])
                    df["_period"] = df["_dt"].dt.to_period("M")
                    monthly = df.groupby("_period")["totalAmount"].sum().sort_index()
                    last_6 = monthly.tail(6)
                    if not last_6.empty:
                        return {
                            "labels": [str(p) for p in last_6.index],
                            "revenue": [round(float(v), 2) for v in last_6.values],
                        }
            except Exception:
                pass

        data = pd.read_csv(business_dataset)
        last_6 = data.tail(6)
        return {
            "labels": [str(row["Month"]) for _, row in last_6.iterrows()],
            "revenue": [round(float(row["Revenue"]), 2) for _, row in last_6.iterrows()],
        }

    # =====================================================
    # FINANCIAL: REVENUE VS EXPENSES (6 months)
    # Used by: FinancialAnalysis page — Revenue vs Expenses chart
    # =====================================================

    def revenue_vs_expenses(self, business_dataset: str, bills=None, pims_stats=None):

        if bills:
            try:
                df = pd.DataFrame(bills)
                if "createdAt" in df.columns and not df.empty:
                    df["_dt"] = pd.to_datetime(df["createdAt"], errors="coerce")
                    df = df.dropna(subset=["_dt"])
                    df["_period"] = df["_dt"].dt.to_period("M")

                    rev_by_month = df.groupby("_period")["totalAmount"].sum().sort_index()

                    if "costPrice" in df.columns and "quantity" in df.columns:
                        df["_cost"] = df["costPrice"] * df["quantity"]
                        cost_by_month = df.groupby("_period")["_cost"].sum()
                    else:
                        cost_by_month = rev_by_month * 0.45

                    monthly_salary = (pims_stats or {}).get("totalSalaries", 0) / 12
                    last_6 = rev_by_month.tail(6)

                    if not last_6.empty:
                        labels, revenues, expenses = [], [], []
                        for period in last_6.index:
                            rev = float(last_6[period])
                            cogs = float(cost_by_month.get(period, rev * 0.45))
                            exp = round(cogs + monthly_salary, 2)
                            labels.append(str(period))
                            revenues.append(round(rev, 2))
                            expenses.append(exp)
                        return {"labels": labels, "revenue": revenues, "expenses": expenses}
            except Exception:
                pass

        data = pd.read_csv(business_dataset)
        last_6 = data.tail(6)
        labels = [str(row["Month"]) for _, row in last_6.iterrows()]
        revenue = [round(float(row["Revenue"]), 2) for _, row in last_6.iterrows()]
        if "Profit" in data.columns:
            expenses = [round(float(row["Revenue"]) - float(row["Profit"]), 2) for _, row in last_6.iterrows()]
        else:
            expenses = [round(float(row["Revenue"]) * 0.45, 2) for _, row in last_6.iterrows()]
        return {"labels": labels, "revenue": revenue, "expenses": expenses}

    # =====================================================
    # FINANCIAL: TOP REVENUE MEDICINES
    # Used by: FinancialAnalysis page — Top Revenue Medicines chart
    # =====================================================

    def top_revenue_medicines(self, bills, demand_dataset: str):

        if bills:
            df = pd.DataFrame(bills)
            grouped = (
                df.groupby("medicine_name")["totalAmount"]
                .sum()
                .reset_index()
                .sort_values("totalAmount", ascending=False)
                .head(5)
            )
            return [
                {"name": str(row["medicine_name"]), "revenue": round(float(row["totalAmount"]), 2)}
                for _, row in grouped.iterrows()
            ]

        data = pd.read_csv(demand_dataset)
        grouped = (
            data.groupby("Medicine")
            .apply(lambda g: (g["Units_Sold"] * g["Price"]).sum())
            .reset_index()
        )
        grouped.columns = ["Medicine", "estimated_revenue"]
        grouped = grouped.sort_values("estimated_revenue", ascending=False).head(5)
        return [
            {"name": str(row["Medicine"]), "revenue": round(float(row["estimated_revenue"]), 2)}
            for _, row in grouped.iterrows()
        ]

    # =====================================================
    # FINANCIAL: MONTHLY SUMMARY TABLE
    # Used by: FinancialAnalysis page — Monthly Summary table
    # =====================================================

    def monthly_summary(self, business_dataset: str, bills=None, pims_stats=None):

        if bills:
            try:
                df = pd.DataFrame(bills)
                if "createdAt" in df.columns and not df.empty:
                    df["_dt"] = pd.to_datetime(df["createdAt"], errors="coerce")
                    df = df.dropna(subset=["_dt"])
                    df["_period"] = df["_dt"].dt.to_period("M")

                    rev_by_month = df.groupby("_period")["totalAmount"].sum().sort_index()

                    if "costPrice" in df.columns and "quantity" in df.columns:
                        df["_cost"] = df["costPrice"] * df["quantity"]
                        cost_by_month = df.groupby("_period")["_cost"].sum()
                    else:
                        cost_by_month = rev_by_month * 0.45

                    monthly_salary = (pims_stats or {}).get("totalSalaries", 0) / 12
                    last_3 = rev_by_month.tail(3)

                    if not last_3.empty:
                        result = []
                        for period in last_3.index:
                            rev = float(last_3[period])
                            cogs = float(cost_by_month.get(period, rev * 0.45))
                            exp = round(cogs + monthly_salary, 2)
                            profit = round(rev - exp, 2)
                            result.append({
                                "month": str(period),
                                "revenue": round(rev, 2),
                                "expense": exp,
                                "profit": profit,
                            })
                        return result
            except Exception:
                pass

        data = pd.read_csv(business_dataset)
        last_3 = data.tail(3)
        result = []
        for _, row in last_3.iterrows():
            revenue = float(row["Revenue"])
            if "Profit" in data.columns:
                profit = float(row["Profit"])
                expense = revenue - profit
            else:
                expense = revenue * 0.45
                profit = revenue - expense
            result.append({
                "month": str(row["Month"]),
                "revenue": round(revenue, 2),
                "expense": round(expense, 2),
                "profit": round(profit, 2),
            })
        return result

    # =====================================================
    # FINANCIAL: AI INSIGHTS
    # Used by: FinancialAnalysis page — AI Financial Insights
    # =====================================================

    def financial_insights(self, business_dataset: str, pims_stats: dict, bills=None):

        insights = []

        if bills:
            try:
                df = pd.DataFrame(bills)
                if "createdAt" in df.columns and not df.empty:
                    df["_dt"] = pd.to_datetime(df["createdAt"], errors="coerce")
                    df = df.dropna(subset=["_dt"])
                    df["_period"] = df["_dt"].dt.to_period("M")
                    monthly = df.groupby("_period")["totalAmount"].sum().sort_index()

                    if len(monthly) >= 2:
                        prev_rev = float(monthly.iloc[-2])
                        curr_rev = float(monthly.iloc[-1])
                        if prev_rev > 0:
                            rev_change = ((curr_rev - prev_rev) / prev_rev) * 100
                            if rev_change > 0:
                                insights.append(f"Revenue grew {round(rev_change, 1)}% vs last month — positive momentum")
                            else:
                                insights.append(f"Revenue dipped {abs(round(rev_change, 1))}% vs last month — review sales strategy")
            except Exception:
                pass

        if not insights:
            try:
                data = pd.read_csv(business_dataset)
                last_2 = data.tail(2)
                if len(last_2) >= 2:
                    prev_rev = float(last_2.iloc[0]["Revenue"])
                    curr_rev = float(last_2.iloc[1]["Revenue"])
                    if prev_rev > 0:
                        rev_change = ((curr_rev - prev_rev) / prev_rev) * 100
                        if rev_change > 0:
                            insights.append(f"Revenue grew {round(rev_change, 1)}% vs last month — positive momentum")
                        else:
                            insights.append(f"Revenue dipped {abs(round(rev_change, 1))}% vs last month — review sales strategy")
                    if "Profit" in last_2.columns:
                        prev_profit = float(last_2.iloc[0]["Profit"])
                        curr_profit = float(last_2.iloc[1]["Profit"])
                        if prev_rev > 0 and curr_rev > 0:
                            curr_margin = (curr_profit / curr_rev) * 100
                            prev_margin = (prev_profit / prev_rev) * 100
                            if abs(curr_margin - prev_margin) < 2:
                                insights.append(f"Profit margin stable at ~{round(curr_margin, 1)}%")
                            elif curr_margin > prev_margin:
                                insights.append(f"Profit margin improved to {round(curr_margin, 1)}% — cost efficiency increasing")
                            else:
                                insights.append(f"Profit margin under pressure at {round(curr_margin, 1)}% — monitor supplier costs")
            except Exception:
                pass

        net_profit = pims_stats.get("netProfit", 0)
        gross_profit = pims_stats.get("grossProfit", 0)
        salaries = pims_stats.get("totalSalaries", 0)

        if gross_profit > 0 and salaries > 0:
            salary_ratio = (salaries / gross_profit) * 100
            if salary_ratio > 40:
                insights.append(f"Staff salaries account for {round(salary_ratio, 1)}% of gross profit — consider optimising staffing")
            else:
                insights.append(f"Staff cost ratio healthy at {round(salary_ratio, 1)}% of gross profit")

        if net_profit > 0:
            insights.append(f"Net profit this period: ₹{round(net_profit, 0):.0f}")

        return insights

    # =====================================================
    # BUSINESS INTELLIGENCE REPORT
    # =====================================================

    def generate_report(

        self,

        dataset,

        input_data,

        top_medicines
    ):

        data = pd.read_csv(dataset)

        latest = data.iloc[-1]

        last_month_revenue = (
            latest["Revenue"]
        )

        expected_revenue = (
            self.predict(input_data)
        )

        # ---------------------------------------------
        # Financial Trend
        # ---------------------------------------------

        if expected_revenue > last_month_revenue:

            financial_trend = (
                "Positive Growth Expected"
            )

        elif expected_revenue < (

            last_month_revenue * 0.9
        ):

            financial_trend = (
                "Revenue Decline Risk"
            )

        else:

            financial_trend = (
                "Stable Financial Trend"
            )

        # ---------------------------------------------
        # Business Suggestions
        # ---------------------------------------------

        suggestions = []

        if expected_revenue > last_month_revenue:

            suggestions.append(
                "Increase stock for "
                "high-demand medicines"
            )

            suggestions.append(
                "Focus on fast-moving "
                "products"
            )

        else:

            suggestions.append(
                "Reduce slow-moving inventory"
            )

            suggestions.append(
                "Monitor pricing strategy"
            )

        suggestions.append(
            "Track seasonal medicine trends"
        )

        suggestions.append(
            f"Predicted revenue next month: "
            f"₹{round(expected_revenue, 2)}"
        )

        # ---------------------------------------------
        # Final Report
        # ---------------------------------------------

        report = {

            "last_month_revenue":
                round(
                    last_month_revenue,
                    2
                ),

            "expected_revenue":
                round(
                    expected_revenue,
                    2
                ),

            "financial_trend":
                financial_trend,

            "recommended_medicines":
                top_medicines,

            "business_suggestions":
                suggestions
        }

        return report
