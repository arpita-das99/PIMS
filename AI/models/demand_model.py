import os
import math
import joblib
import pandas as pd

from xgboost import XGBRegressor


class DemandModel:
    def __init__(self):
        self.model = XGBRegressor(
            n_estimators=700,
            learning_rate=0.02,
            max_depth=6,
            min_child_weight=2,
            subsample=0.85,
            colsample_bytree=0.85,
            reg_alpha=0.05,
            reg_lambda=1.0,
            tree_method="hist",
            objective="reg:squarederror",
            random_state=42,
            n_jobs=-1,
        )
        self.model_path = "saved_models/geo_demand_model.pkl"
        self.columns_path = "saved_models/geo_columns.pkl"
        self.defaults_path = "saved_models/geo_defaults.pkl"

    # =====================================================
    # INTERNAL HELPERS
    # =====================================================

    def _month_to_season(self, month_num: int) -> str:
        if month_num in (12, 1, 2):
            return "Winter"
        if month_num in (3, 4, 5):
            return "Spring"
        if month_num in (6, 7, 8):
            return "Summer"
        return "Fall"

    def _parse_month(self, series: pd.Series) -> pd.Series:
        dt = pd.to_datetime(series, errors="coerce")
        if dt.notna().any():
            return dt
        # Fallback for unexpected month formats
        return pd.to_datetime(series.astype(str), errors="coerce")

    def _add_time_features(self, df: pd.DataFrame) -> pd.DataFrame:
        df = df.copy()

        if "Month" not in df.columns:
            raise ValueError("Dataset must contain a 'Month' column.")
        if "Area" not in df.columns or "Medicine" not in df.columns:
            raise ValueError("Dataset must contain 'Area' and 'Medicine' columns.")
        if "Units_Sold" not in df.columns:
            raise ValueError("Dataset must contain 'Units_Sold' column.")

        df["_month_dt"] = self._parse_month(df["Month"])
        df = df.sort_values(["Area", "Medicine", "_month_dt"], kind="stable")

        df["Month_Num"] = df["_month_dt"].dt.month.fillna(0).astype(int)
        df["Year"] = df["_month_dt"].dt.year.fillna(0).astype(int)
        df["Month_Sin"] = df["Month_Num"].apply(
            lambda x: math.sin(2 * math.pi * x / 12) if x else 0
        )
        df["Month_Cos"] = df["Month_Num"].apply(
            lambda x: math.cos(2 * math.pi * x / 12) if x else 0
        )

        group = df.groupby(["Area", "Medicine"], sort=False)

        df["Prev_Units_Sold"] = group["Units_Sold"].shift(1)
        df["Rolling_3"] = group["Units_Sold"].transform(
            lambda s: s.shift(1).rolling(3, min_periods=1).mean()
        )
        df["Rolling_6"] = group["Units_Sold"].transform(
            lambda s: s.shift(1).rolling(6, min_periods=1).mean()
        )
        df["Sales_Change"] = df["Units_Sold"] - df["Prev_Units_Sold"]

        # Cold-start fallback: fill lag NaNs with per-medicine median
        medicine_median = df.groupby("Medicine")["Units_Sold"].transform("median").fillna(0.0)
        for col in ["Prev_Units_Sold", "Rolling_3", "Rolling_6"]:
            df[col] = df[col].fillna(medicine_median)
        df["Sales_Change"] = df["Sales_Change"].fillna(0.0)

        df = df.drop(columns=["_month_dt"])
        return df

    def _build_prediction_row(self, series_df: pd.DataFrame) -> pd.DataFrame:
        """
        Build one forward-looking row from the latest history of an Area + Medicine series.
        """
        latest = series_df.sort_values("Month", kind="stable").iloc[-1].copy()
        history = series_df.sort_values("Month", kind="stable")["Units_Sold"]

        latest_dt = self._parse_month(pd.Series([latest["Month"]])).iloc[0]
        if pd.isna(latest_dt):
            month_num = int(latest.get("Month_Num", 0))
            year = int(latest.get("Year", 0))
            next_month_num = month_num + 1 if month_num < 12 else 1
            next_year = year + 1 if month_num == 12 else year
            next_dt = pd.Timestamp(year=max(next_year, 2000), month=max(next_month_num, 1), day=1)
        else:
            next_dt = latest_dt + pd.DateOffset(months=1)

        next_month_num = int(next_dt.month)
        next_year = int(next_dt.year)

        prev_1 = float(history.iloc[-1]) if len(history) >= 1 else 0.0
        roll_3 = float(history.tail(3).mean()) if len(history) >= 1 else 0.0
        roll_6 = float(history.tail(6).mean()) if len(history) >= 1 else 0.0

        row = {
            "Month": next_dt.strftime("%Y-%m"),
            "Area": latest["Area"],
            "Medicine": latest["Medicine"],
            "Season": self._month_to_season(next_month_num),
            "Price": latest.get("Price", 0),
            "Month_Num": next_month_num,
            "Year": next_year,
            "Month_Sin": math.sin(2 * math.pi * next_month_num / 12),
            "Month_Cos": math.cos(2 * math.pi * next_month_num / 12),
            "Prev_Units_Sold": prev_1,
            "Rolling_3": roll_3,
            "Rolling_6": roll_6,
            "Sales_Change": 0.0,
        }

        return pd.DataFrame([row])

    def _prepare_training_frame(self, dataset: str) -> pd.DataFrame:
        data = pd.read_csv(dataset)
        drop_cols = ["Population", "Age_Group", "Competitor_Stock", "Profit"]
        data = data.drop(columns=[c for c in drop_cols if c in data.columns])
        data = self._add_time_features(data)

        # Remove rows without valid target history
        data = data.dropna(subset=["Units_Sold"])
        return data

    def _prepare_prediction_frame(self, input_df: pd.DataFrame) -> pd.DataFrame:
        if "Month" in input_df.columns:
            input_df = input_df.copy()
            input_df["_month_dt"] = self._parse_month(input_df["Month"])
            if input_df["_month_dt"].notna().any():
                month_num = input_df["_month_dt"].dt.month.fillna(0).astype(int)
                input_df["Month_Num"] = month_num
                input_df["Year"] = input_df["_month_dt"].dt.year.fillna(0).astype(int)
                input_df["Month_Sin"] = input_df["Month_Num"].apply(
                    lambda x: math.sin(2 * math.pi * x / 12) if x else 0
                )
                input_df["Month_Cos"] = input_df["Month_Num"].apply(
                    lambda x: math.cos(2 * math.pi * x / 12) if x else 0
                )
                input_df = input_df.drop(columns=["_month_dt"])
        return input_df

    # =====================================================
    # TRAIN MODEL
    # =====================================================

    def train(self, dataset: str):
        data = self._prepare_training_frame(dataset)

        target = "Units_Sold"
        X = data.drop(columns=[target])
        y = data[target]

        X = pd.get_dummies(X)

        columns = X.columns.tolist()

        self.model.fit(X, y)

        os.makedirs("saved_models", exist_ok=True)

        joblib.dump(self.model, self.model_path)
        joblib.dump(columns, self.columns_path)

        # Store simple training defaults for safer cold-start use
        defaults = {
            "units_sold_median": float(y.median()) if not y.empty else 0.0,
            "price_median": float(data["Price"].median()) if "Price" in data.columns else 0.0,
        }
        joblib.dump(defaults, self.defaults_path)

        print("\nGeo Demand Model Saved")

    # =====================================================
    # PREDICT AREA DEMAND
    # =====================================================

    def predict_area_demand(self, area: str, dataset: str, top_n: int = 5):
        model = joblib.load(self.model_path)
        columns = joblib.load(self.columns_path)

        data = pd.read_csv(dataset)
        if "Area" not in data.columns or "Medicine" not in data.columns:
            raise ValueError("Dataset must contain 'Area' and 'Medicine' columns.")

        area_data = data[data["Area"].astype(str).str.lower() == area.lower()].copy()

        if area_data.empty:
            print(f"\nNo data found for area: {area}")
            return []

        predictions = []

        for medicine in area_data["Medicine"].dropna().unique().tolist():
            medicine_series = area_data[area_data["Medicine"] == medicine].copy()
            if medicine_series.empty:
                continue

            pred_row = self._build_prediction_row(medicine_series)
            pred_row = self._prepare_prediction_frame(pred_row)
            pred_row = pd.get_dummies(pred_row)
            pred_row = pred_row.reindex(columns=columns, fill_value=0)

            predicted_units = float(model.predict(pred_row)[0])

            latest = medicine_series.sort_values("Month", kind="stable").iloc[-1]

            predictions.append(
                {
                    "medicine": medicine,
                    "predicted_demand": round(max(predicted_units, 0.0), 2),
                    "price": float(latest.get("Price", 0)),
                }
            )

        if not predictions:
            return []

        ranked = sorted(
            predictions,
            key=lambda x: x["predicted_demand"],
            reverse=True,
        )

        return ranked[:top_n] if top_n is not None else ranked

    # =====================================================
    # DEMAND PREDICTION SERIES (actual + predicted weekly)
    # Used by: DemandForecast page — Demand Prediction chart
    # Input: area string, dataset path
    # Output: { labels, actual, predicted }
    #   actual:    last 4 weeks aggregated from dataset
    #   predicted: next 2 weeks forecasted
    # =====================================================

    def demand_prediction_series(self, area: str, dataset: str):

        data = pd.read_csv(dataset)

        area_data = data[
            data["Area"].astype(str).str.lower() == area.lower()
        ].copy()

        if area_data.empty:
            # Return zeroed fallback so the chart still renders
            return {
                "labels": ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6"],
                "actual": [0, 0, 0, 0, None, None],
                "predicted": [None, None, None, 0, 0, 0],
            }

        area_data["_month_dt"] = self._parse_month(area_data["Month"])
        area_data = area_data.sort_values("_month_dt")

        # Build a stable actual series: for each of the last 4 unique dates in the
        # dataset, sum each medicine's latest known Units_Sold at or before that date.
        # Raw monthly totals are unreliable because sparse datasets often only have
        # 1-2 medicines per month, making the totals incomparable to all-medicine sums.
        unique_dates = sorted(area_data["_month_dt"].unique())
        last_4_dates = unique_dates[-4:] if len(unique_dates) >= 4 else unique_dates

        actual_values = []
        for cutoff in last_4_dates:
            per_med_latest = (
                area_data[area_data["_month_dt"] <= cutoff]
                .groupby("Medicine")["Units_Sold"]
                .last()
            )
            actual_values.append(round(float(per_med_latest.sum()), 1))

        while len(actual_values) < 4:
            actual_values.insert(0, actual_values[0] if actual_values else 0.0)

        # Predict next month total across ALL medicines (comparable to actual_values,
        # which also represent all medicines).
        all_preds = self.predict_area_demand(area, dataset, top_n=None)

        next_month_total = round(
            sum(item["predicted_demand"] for item in all_preds), 1
        ) if all_preds else 0.0

        # Wk 6: dampen growth to avoid compounding blowup; cap growth at ±100%
        last_actual = actual_values[-1] if actual_values else 1.0
        raw_growth = (next_month_total - last_actual) / last_actual if last_actual > 0 else 0
        capped_growth = max(-1.0, min(raw_growth, 1.0))
        next_next_total = round(next_month_total * (1 + capped_growth * 0.5), 1)

        # Build week labels from the 4 cutoff dates
        labels = [f"Wk {i + 1}" for i in range(len(last_4_dates))]
        labels += ["Wk 5", "Wk 6"]

        # Handoff: last actual point is shared with first predicted
        actual = actual_values + [None, None]
        predicted = [None, None, None, actual_values[-1], next_month_total, next_next_total]

        return {
            "labels": labels,
            "actual": actual,
            "predicted": predicted,
        }

    # =====================================================
    # DEMAND BY MEDICINE (top 5 predicted for area)
    # Used by: DemandForecast page — Demand by Medicine chart
    # Input: area string, dataset path
    # Output: list of { medicine, predicted_demand, price }
    # This is the same as predict_area_demand — exposed
    # here with a clearer name for the frontend endpoint.
    # =====================================================

    def demand_by_medicine(self, area: str, dataset: str):

        return self.predict_area_demand(area, dataset)

    # =====================================================
    # SEASONAL TRENDS
    # Used by: DemandForecast page — Seasonal Trends chart
    # Input: dataset path
    # Output: { labels, flu, allergy, supplements }
    #   Monthly average units sold per medicine category
    #   across all areas and all years in the dataset
    # =====================================================

    def seasonal_trends(self, dataset: str):

        data = pd.read_csv(dataset)

        data["_month_dt"] = self._parse_month(data["Month"])
        data["Month_Num"] = data["_month_dt"].dt.month.fillna(0).astype(int)

        # Map medicine names to the three trend categories
        flu_medicines = {"Paracetamol", "Ibuprofen", "Aspirin", "Diclofenac"}
        allergy_medicines = {"Loratadine"}
        supplement_medicines = {"Salbutamol", "Alprazolam", "Zolpidem"}

        month_labels = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ]

        flu_trend = []
        allergy_trend = []
        supplement_trend = []

        for m in range(1, 13):

            month_data = data[data["Month_Num"] == m]

            flu_avg = round(float(
                month_data[
                    month_data["Medicine"].isin(flu_medicines)
                ]["Units_Sold"].mean()
            ), 1) if not month_data.empty else 0.0

            allergy_avg = round(float(
                month_data[
                    month_data["Medicine"].isin(allergy_medicines)
                ]["Units_Sold"].mean()
            ), 1) if not month_data.empty else 0.0

            supplement_avg = round(float(
                month_data[
                    month_data["Medicine"].isin(supplement_medicines)
                ]["Units_Sold"].mean()
            ), 1) if not month_data.empty else 0.0

            flu_trend.append(flu_avg if not pd.isna(flu_avg) else 0.0)
            allergy_trend.append(allergy_avg if not pd.isna(allergy_avg) else 0.0)
            supplement_trend.append(supplement_avg if not pd.isna(supplement_avg) else 0.0)

        return {
            "labels": month_labels,
            "flu": flu_trend,
            "allergy": allergy_trend,
            "supplements": supplement_trend,
        }

    # =====================================================
    # AI SMART SUGGESTIONS
    # Used by: DemandForecast page — AI Smart Suggestions
    # Input: area string, dataset path
    # Output: list of suggestion strings
    # =====================================================

    def ai_smart_suggestions(self, area: str, dataset: str):

        top = self.predict_area_demand(area, dataset)

        if not top:
            return [
                "No demand data available for this area",
                "Ensure your area name matches the dataset",
            ]

        suggestions = []

        # Top medicine reorder alert
        top_med = top[0]
        suggestions.append(
            f"High demand expected for {top_med['medicine']} "
            f"({round(top_med['predicted_demand'])} units) — reorder soon"
        )

        # Second medicine tip if available
        if len(top) >= 2:
            suggestions.append(
                f"Stock up on {top[1]['medicine']} — "
                f"predicted {round(top[1]['predicted_demand'])} units next month"
            )

        # Seasonal insight from the dataset
        data = pd.read_csv(dataset)
        data["_month_dt"] = self._parse_month(data["Month"])
        data["Month_Num"] = data["_month_dt"].dt.month.fillna(0).astype(int)

        import datetime
        current_month = datetime.datetime.now().month
        season = self._month_to_season(current_month)

        suggestions.append(
            f"Current season is {season} — "
            f"monitor seasonal medicine demand trends"
        )

        return suggestions

