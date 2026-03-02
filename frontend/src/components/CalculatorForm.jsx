import { useState } from "react";
import LayerRow from "./LayerRow";

const API = "http://localhost:8000";

const DEFAULT_LAYER = (materials) => ({
  name: "",
  thickness_cm: 20,
  material: materials[0]?.key ?? "štrk",
});

export default function CalculatorForm({ onResult }) {
  const [constructionTypes, setConstructionTypes] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    construction_type: "cesta",
    length_m: "",
    width_m: "",
  });
  const [layers, setLayers] = useState([]);

  // Načítaj číselníky pri prvom renderi
  useState(() => {
    Promise.all([
      fetch(`${API}/construction-types`).then((r) => r.json()),
      fetch(`${API}/materials`).then((r) => r.json()),
    ])
      .then(([types, mats]) => {
        setConstructionTypes(types);
        setMaterials(mats);
        setForm((f) => ({ ...f, construction_type: types[0]?.key ?? "cesta" }));
        setLayers([{ name: "Vrstva 1", thickness_cm: 20, material: mats[0]?.key ?? "štrk" }]);
        setLoaded(true);
      })
      .catch(() => setError("Nepodarilo sa pripojiť k serveru. Uistite sa, že backend beží na porte 8000."));
  }, []);

  const handleField = (field, value) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleLayerChange = (i, field, value) =>
    setLayers((ls) => ls.map((l, idx) => (idx === i ? { ...l, [field]: value } : l)));

  const addLayer = () =>
    setLayers((ls) => [
      ...ls,
      { name: `Vrstva ${ls.length + 1}`, thickness_cm: 20, material: materials[0]?.key ?? "štrk" },
    ]);

  const removeLayer = (i) => setLayers((ls) => ls.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (layers.length === 0) { setError("Pridajte aspoň jednu vrstvu."); return; }
    if (!form.length_m || !form.width_m) { setError("Vyplňte dĺžku a šírku."); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API}/calculate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          length_m: parseFloat(form.length_m),
          width_m: parseFloat(form.width_m),
          layers: layers.map((l) => ({ ...l, thickness_cm: parseFloat(l.thickness_cm) })),
        }),
      });
      if (!res.ok) throw new Error("Chyba výpočtu");
      onResult(await res.json());
    } catch {
      setError("Chyba pri výpočte. Skontrolujte zadané hodnoty.");
    } finally {
      setLoading(false);
    }
  };

  if (!loaded && !error) {
    return <p className="text-center text-gray-500 py-12">Načítavam...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Typ stavby */}
      <div>
        <h2 className="text-base font-semibold text-gray-700 mb-3">Typ stavby</h2>
        <div className="flex flex-wrap gap-3">
          {constructionTypes.map((ct) => (
            <label
              key={ct.key}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer transition-colors ${
                form.construction_type === ct.key
                  ? "border-blue-500 bg-blue-50 text-blue-700 font-medium"
                  : "border-gray-300 text-gray-600 hover:border-gray-400"
              }`}
            >
              <input
                type="radio"
                name="construction_type"
                value={ct.key}
                checked={form.construction_type === ct.key}
                onChange={() => handleField("construction_type", ct.key)}
                className="sr-only"
              />
              {ct.label}
            </label>
          ))}
        </div>
      </div>

      {/* Rozmery */}
      <div>
        <h2 className="text-base font-semibold text-gray-700 mb-3">Rozmery</h2>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">Dĺžka (m)</label>
            <input
              type="number"
              value={form.length_m}
              min="0.1"
              step="0.1"
              required
              onChange={(e) => handleField("length_m", e.target.value)}
              placeholder="napr. 100"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">Šírka (m)</label>
            <input
              type="number"
              value={form.width_m}
              min="0.1"
              step="0.1"
              required
              onChange={(e) => handleField("width_m", e.target.value)}
              placeholder="napr. 6"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Vrstvy */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-700">Vrstvy konštrukcie</h2>
          <button
            type="button"
            onClick={addLayer}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
          >
            + Pridať vrstvu
          </button>
        </div>

        {layers.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4 border border-dashed border-gray-300 rounded-lg">
            Žiadne vrstvy. Kliknite na "Pridať vrstvu".
          </p>
        )}

        <div className="space-y-3">
          {layers.map((layer, i) => (
            <LayerRow
              key={i}
              index={i}
              layer={layer}
              materials={materials}
              onChange={handleLayerChange}
              onRemove={removeLayer}
            />
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-lg transition-colors"
      >
        {loading ? "Vypočítavam..." : "Vypočítať"}
      </button>
    </form>
  );
}
