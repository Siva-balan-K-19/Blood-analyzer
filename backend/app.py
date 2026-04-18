from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd

app = Flask(__name__)
CORS(app)

@app.route("/analyze", methods=["POST"])
def analyze():
    file = request.files["file"]
    df = pd.read_csv(file)

    parameter = request.form.get("parameter")

    values = df[parameter].tolist()
    dates = df["Date"].tolist()

    # Trend detection
    if values[-1] > values[0]:
        trend = "Increasing"
    elif values[-1] < values[0]:
        trend = "Decreasing"
    else:
        trend = "Stable"

    # Alerts
    alerts = []

    if "Glucose" in df.columns and any(df["Glucose"] > 120):
        alerts.append("Diabetes Risk")

    if "Hemoglobin" in df.columns and any(df["Hemoglobin"] < 12):
        alerts.append("Anemia Risk")

    return jsonify({
        "dates": dates,
        "values": values,
        "trend": trend,
        "alerts": alerts
    })

if __name__ == "__main__":
    app.run(debug=True)