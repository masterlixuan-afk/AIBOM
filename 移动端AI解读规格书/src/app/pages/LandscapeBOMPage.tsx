import { ChevronLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

const rows = [
  ["SY8103ADC", "18V/3A Buck", "SOT-23-6", "已匹配", "TPS563201DDCR", "TI（德州仪器）", "DC-DC电源芯片", "SOT-23-6", "现货", "1天", "32.7万", "1", "2,000", "¥0.4625", "¥925.00"],
  ["RC0603FR-0710KL", "10KΩ ±1% 1/10W", "0603", "已匹配", "C12345", "Uniroyal（厚声）", "电阻", "0603", "现货", "1天", "100万", "50", "5,000", "¥0.012", "¥60.00"],
  ["SGM2019-ADJ", "LDO 300mA", "SOT-23-5", "待确认", "SGM2019-3.3YN5G", "SGMICRO（圣邦微）", "电源芯片", "SOT-23-5", "在途", "4天", "8.5万", "1", "1,000", "¥0.1842", "¥184.20"],
  ["0402 100nF", "100nF±10% 50V X7R", "0402", "未匹配", "--", "--", "--", "--", "--", "--", "--", "--", "--", "--", "--"],
];

const columns = [
  "原型号", "原参数", "原封装", "匹配结果", "匹配型号", "品牌", "类目", "封装",
  "类型", "交期", "库存", "起订量", "购买数量", "单价", "合计",
];

export default function LandscapeBOMPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileName = location.state?.fileName || "BOM_Project_LCSC_2026.xlsx";

  return (
    <div className="flex h-full flex-col bg-[#f3f3f3] text-[#222]">
      <header className="flex h-11 shrink-0 items-center gap-3 border-b border-[#b7b7b7] bg-[#217346] px-3 text-white">
        <button type="button" onClick={() => navigate(-1)} className="flex h-7 w-7 items-center justify-center" aria-label="返回">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1 truncate text-[13px] font-semibold">{fileName}</div>
        <div className="rounded bg-white/15 px-2.5 py-1 text-[11px] font-semibold">
          已匹配 2 项 · 合计 ¥985.00
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-auto bg-white">
        <table className="min-w-[1510px] border-separate border-spacing-0 text-[10px] leading-[1.25]">
          <thead className="sticky top-0 z-20">
            <tr>
              <th className="sticky left-0 z-30 h-7 w-10 min-w-10 border-b border-r border-[#a6a6a6] bg-[#e7e6e6]" />
              {columns.map((column, index) => (
                <th
                  key={column}
                  className={`h-7 border-b border-r border-[#a6a6a6] bg-[#e7e6e6] px-2 text-left font-semibold ${
                    index === 3 ? "w-[62px] min-w-[62px]" : index < 6 ? "min-w-[125px]" : "min-w-[78px]"
                  }`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-[#eaf3ed]">
                <td className="sticky left-0 z-10 h-9 border-b border-r border-[#d0d0d0] bg-[#f3f3f3] text-center text-[#666]">
                  {rowIndex + 1}
                </td>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={`h-9 whitespace-nowrap border-b border-r border-[#d9d9d9] px-2 ${
                      cellIndex === 4 ? "font-semibold text-[#0070c0]" : ""
                    } ${
                      cellIndex === 14 ? "font-semibold text-[#c00000]" : ""
                    } ${
                      cellIndex === 3
                        ? cell === "已匹配"
                          ? "font-semibold text-[#008000]"
                          : cell === "待确认"
                            ? "font-semibold text-[#c65911]"
                            : "font-semibold text-[#c00000]"
                        : ""
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
            {Array.from({ length: 12 }).map((_, index) => (
              <tr key={`empty-${index}`}>
                <td className="sticky left-0 z-10 h-9 border-b border-r border-[#d0d0d0] bg-[#f3f3f3] text-center text-[#777]">
                  {rows.length + index + 1}
                </td>
                {columns.map((column) => (
                  <td key={column} className="h-9 border-b border-r border-[#e0e0e0]" />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
