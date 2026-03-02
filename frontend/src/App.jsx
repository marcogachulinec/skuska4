import { useState } from "react";
import CalculatorForm from "./components/CalculatorForm";
import Results from "./components/Results";

export default function App() {
  const [result, setResult] = useState(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white text-lg font-bold select-none">
            S
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">
              Kalkulátor stavebných materiálov
            </h1>
            <p className="text-xs text-gray-500">Cesty, chodníky, parkoviská</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          {result ? (
            <Results data={result} onReset={() => setResult(null)} />
          ) : (
            <CalculatorForm onResult={setResult} />
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Ceny materiálov sú orientačné. Hustoty: štrk 1,8 t/m³ · drť 1,9 · piesok 1,6 · betón 2,4 · asfalt 2,3 · recyklát 1,7
        </p>
      </main>
    </div>
  );
}
