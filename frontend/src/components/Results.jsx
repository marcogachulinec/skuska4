import { useRef } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const fmt = (n, dec = 2) => Number(n).toLocaleString("sk-SK", { minimumFractionDigits: dec, maximumFractionDigits: dec });

export default function Results({ data, onReset }) {
  const tableRef = useRef(null);

  const exportPDF = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });

    // Hlavička
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Kalkulátor stavebných materiálov", 14, 20);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Typ stavby: ${data.construction_type}`, 14, 30);
    doc.text(`Rozmery: ${fmt(data.length_m, 1)} m × ${fmt(data.width_m, 1)} m`, 14, 36);
    doc.text(`Plocha: ${fmt(data.area_m2)} m²`, 14, 42);
    doc.text(`Dátum: ${new Date().toLocaleDateString("sk-SK")}`, 14, 48);

    // Tabuľka vrstiev
    autoTable(doc, {
      startY: 56,
      head: [["Vrstva", "Materiál", "Hrúbka (cm)", "Objem (m³)", "Hmotnosť (t)", "Cena (€)"]],
      body: data.layers.map((l) => [
        l.name,
        l.material_label,
        fmt(l.thickness_cm, 1),
        fmt(l.volume_m3, 3),
        fmt(l.weight_t, 3),
        fmt(l.price_eur),
      ]),
      foot: [[
        { content: "CELKOM", colSpan: 3, styles: { fontStyle: "bold" } },
        { content: fmt(data.total_volume_m3, 3), styles: { fontStyle: "bold" } },
        { content: fmt(data.total_weight_t, 3), styles: { fontStyle: "bold" } },
        { content: fmt(data.total_price_eur), styles: { fontStyle: "bold" } },
      ]],
      styles: { fontSize: 9 },
      headStyles: { fillColor: [37, 99, 235] },
      footStyles: { fillColor: [243, 244, 246], textColor: [17, 24, 39] },
    });

    doc.save(`kalkulator_${data.construction_type}_${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Info hlavička */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Typ stavby", value: data.construction_type },
          { label: "Rozmery", value: `${fmt(data.length_m, 1)} × ${fmt(data.width_m, 1)} m` },
          { label: "Plocha", value: `${fmt(data.area_m2)} m²` },
        ].map((item) => (
          <div key={item.label} className="bg-blue-50 rounded-lg p-3 text-center">
            <p className="text-xs text-blue-600 font-medium">{item.label}</p>
            <p className="text-base font-bold text-blue-800 mt-0.5">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Tabuľka vrstiev */}
      <div className="overflow-x-auto">
        <table ref={tableRef} className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100">
              {["Vrstva", "Materiál", "Hrúbka (cm)", "Objem (m³)", "Hmotnosť (t)", "Cena (€)"].map((h) => (
                <th key={h} className="text-left px-3 py-2 font-semibold text-gray-700 border-b border-gray-200">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.layers.map((layer, i) => (
              <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                <td className="px-3 py-2 text-gray-800">{layer.name}</td>
                <td className="px-3 py-2 text-gray-600">{layer.material_label}</td>
                <td className="px-3 py-2 text-right text-gray-600">{fmt(layer.thickness_cm, 1)}</td>
                <td className="px-3 py-2 text-right text-gray-600">{fmt(layer.volume_m3, 3)}</td>
                <td className="px-3 py-2 text-right text-gray-600">{fmt(layer.weight_t, 3)}</td>
                <td className="px-3 py-2 text-right font-medium text-gray-800">{fmt(layer.price_eur)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-blue-600 text-white">
              <td className="px-3 py-3 font-bold" colSpan={3}>CELKOM</td>
              <td className="px-3 py-3 text-right font-bold">{fmt(data.total_volume_m3, 3)}</td>
              <td className="px-3 py-3 text-right font-bold">{fmt(data.total_weight_t, 3)}</td>
              <td className="px-3 py-3 text-right font-bold">{fmt(data.total_price_eur)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Súhrn */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Celkový objem", value: `${fmt(data.total_volume_m3, 3)} m³`, color: "green" },
          { label: "Celková hmotnosť", value: `${fmt(data.total_weight_t, 3)} t`, color: "orange" },
          { label: "Celková cena", value: `${fmt(data.total_price_eur)} €`, color: "purple" },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-xl p-4 text-center bg-${color}-50 border border-${color}-100`}>
            <p className={`text-xs font-medium text-${color}-600`}>{label}</p>
            <p className={`text-xl font-bold text-${color}-800 mt-1`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Akcie */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onReset}
          className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-2.5 rounded-lg transition-colors"
        >
          ← Nový výpočet
        </button>
        <button
          onClick={exportPDF}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          ↓ Exportovať PDF
        </button>
      </div>
    </div>
  );
}
