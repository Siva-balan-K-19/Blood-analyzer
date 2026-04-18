import React, { useState } from "react";
import Papa from "papaparse";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement);

function App() {
  const [data, setData] = useState([]);
  const [parameter, setParameter] = useState("Glucose");
  const [trend, setTrend] = useState("");
  const [alerts, setAlerts] = useState([]);

  const handleFile = (e) => {
    const file = e.target.files[0];

    Papa.parse(file, {
      header: true,
      complete: (results) => {
        const parsed = results.data.filter((row) => row.Date);
        setData(parsed);
      },
    });
  };

  const analyze = () => {
    const values = data.map((d) => Number(d[parameter]));

    if (values[values.length - 1] > values[0]) {
      setTrend("📈 Increasing");
    } else if (values[values.length - 1] < values[0]) {
      setTrend("📉 Decreasing");
    } else {
      setTrend("➖ Stable");
    }

    let alertList = [];

    if (parameter === "Glucose" && values.some((v) => v > 120)) {
      alertList.push("🚨 Diabetes Risk");
    }

    if (parameter === "Hemoglobin" && values.some((v) => v < 12)) {
      alertList.push("⚠️ Anemia Risk");
    }

    setAlerts(alertList);
  };

  const chartData = {
    labels: data.map((d) => d.Date),
    datasets: [
      {
        label: parameter,
        data: data.map((d) => Number(d[parameter])),
        borderColor: "#3b82f6",
        backgroundColor: "#93c5fd",
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          🧠 Blood Report Analyzer
        </h1>

        {/* Upload Card */}
        <div className="bg-white p-6 rounded-2xl shadow mb-6">
          <h2 className="text-lg font-semibold mb-3">Upload CSV</h2>
          <input type="file" accept=".csv" onChange={handleFile} />
        </div>

        {/* Controls */}
        <div className="bg-white p-6 rounded-2xl shadow mb-6 flex gap-4 items-center">
          <select
            className="p-2 border rounded"
            onChange={(e) => setParameter(e.target.value)}
          >
            <option>Glucose</option>
            <option>Hemoglobin</option>
            <option>WBC</option>
            <option>Platelets</option>
          </select>

          <button
            onClick={analyze}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Analyze
          </button>
        </div>

        {/* Chart */}
        {data.length > 0 && (
          <div className="bg-white p-6 rounded-2xl shadow mb-6">
            <h2 className="text-lg font-semibold mb-4">📊 Trend Graph</h2>
            <Line data={chartData} />
          </div>
        )}

        {/* Insight */}
        {trend && (
          <div className="bg-white p-6 rounded-2xl shadow mb-6">
            <h2 className="text-lg font-semibold mb-2">🧠 Insight</h2>
            <p className="text-xl">{trend}</p>
          </div>
        )}

        {/* Alerts */}
        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-lg font-semibold mb-2">🚨 Alerts</h2>

          {alerts.length > 0 ? (
            alerts.map((a, i) => (
              <div
                key={i}
                className="bg-red-100 text-red-700 p-3 rounded mb-2"
              >
                {a}
              </div>
            ))
          ) : (
            <div className="bg-green-100 text-green-700 p-3 rounded">
              No risks detected ✅
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;