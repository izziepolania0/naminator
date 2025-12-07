import { useState } from "react";
import axios from "axios";

export interface GeneratedName {
  id: number;
  name: string;
  goodness: number;
}

export interface NameCombinationSet {
  id: number;
  name1: string;
  name2: string;
  createdAt: string;
  results: GeneratedName[];
}

function App() {
  const [name1, setName1] = useState("");
  const [name2, setName2] = useState("");
  const [results, setResults] = useState<GeneratedName[]>([]);
  const [history, setHistory] = useState<NameCombinationSet[]>([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"generate" | "history">("generate");
  const [error, setError] = useState("");

  async function fetchHistory() {
    const res = await axios.get<NameCombinationSet[]>(
      "http://localhost:3000/api/name-combinations"
    );
    setHistory(res.data);
  }

  async function handleGenerate() {
    if (!name1 || !name2) {
      setError("Both names are required.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await axios.post<NameCombinationSet>(
        "http://localhost:3000/api/name-combinations",
        { name1, name2 }
      );

      setResults(res.data.results);
      await fetchHistory();
    } catch {
      setError("Something went wrong generating names.");
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen p-8 flex flex-col items-center">
      <h1 className="text-4xl font-bold mb-2">Naminator</h1>
      <p className="text-lg mb-6">AI-powered name mashup generator.</p>

      <div className="flex gap-4 mb-8">
        <button
          className={`px-4 py-2 rounded ${
            view === "generate"
              ? "bg-blue-600 text-white"
              : "bg-white border shadow"
          }`}
          onClick={() => setView("generate")}
        >
          Generate
        </button>

        <button
          className={`px-4 py-2 rounded ${
            view === "history"
              ? "bg-blue-600 text-white"
              : "bg-white border shadow"
          }`}
          onClick={() => {
            setView("history");
            fetchHistory();
          }}
        >
          History
        </button>
      </div>

      {view === "generate" ? (
        <div className="w-full max-w-lg">
          <div className="flex flex-col gap-4 mb-6">
            <input
              className="border p-3 rounded shadow"
              placeholder="First name..."
              value={name1}
              onChange={(e) => setName1(e.target.value)}
            />
            <input
              className="border p-3 rounded shadow"
              placeholder="Second name..."
              value={name2}
              onChange={(e) => setName2(e.target.value)}
            />
          </div>

          {error && <p className="text-red-600 mb-4">{error}</p>}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="bg-blue-600 text-white w-full py-3 rounded shadow hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "Generating..." : "Generate Names"}
          </button>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map((r) => (
              <div
                key={r.id}
                className="bg-white p-4 rounded shadow text-center border"
              >
                <h3 className="text-xl font-semibold">{r.name}</h3>
                <p className="text-gray-600 mt-1">
                  Goodness: {r.goodness.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="w-full max-w-3xl">
          <h2 className="text-2xl font-bold mb-4">Past Generated Names</h2>

          {history.length === 0 && (
            <p className="text-gray-600">No past combinations yet.</p>
          )}

          <div className="flex flex-col gap-6">
            {history.map((set) => (
              <div key={set.id} className="bg-white p-5 rounded shadow border">
                <h3 className="text-xl font-semibold mb-2">
                  {set.name1} + {set.name2}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {set.results.map((r) => (
                    <div
                      key={r.id}
                      className="border p-3 rounded shadow text-center"
                    >
                      <p className="font-semibold">{r.name}</p>
                      <p className="text-gray-600 text-sm">
                        Goodness: {r.goodness.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
