export default function LayerRow({ layer, index, materials, onChange, onRemove }) {
  const handle = (field, value) => onChange(index, field, value);

  return (
    <div className="flex flex-wrap gap-3 items-end bg-gray-50 border border-gray-200 rounded-lg p-3">
      <div className="flex-1 min-w-[140px]">
        <label className="block text-xs font-medium text-gray-600 mb-1">Názov vrstvy</label>
        <input
          type="text"
          value={layer.name}
          onChange={(e) => handle("name", e.target.value)}
          placeholder="napr. Podkladová vrstva"
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="w-32">
        <label className="block text-xs font-medium text-gray-600 mb-1">Hrúbka (cm)</label>
        <input
          type="number"
          value={layer.thickness_cm}
          min="1"
          step="0.5"
          onChange={(e) => handle("thickness_cm", e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="w-36">
        <label className="block text-xs font-medium text-gray-600 mb-1">Materiál</label>
        <select
          value={layer.material}
          onChange={(e) => handle("material", e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {materials.map((m) => (
            <option key={m.key} value={m.key}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={() => onRemove(index)}
        className="px-3 py-2 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
        title="Odstrániť vrstvu"
      >
        ✕ Odstrániť
      </button>
    </div>
  );
}
