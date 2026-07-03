import { AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, CheckCircle2, ChevronLeft, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";

const rows = [
  ["SY8103ADC", "Silergy（矽力杰）", "SOT-23-6", "18V/3A Buck", "C784852", "已匹配", "TPS563201DDCR", "TI（德州仪器）", "DC-DC电源芯片", "SOT-23-6", "17V/3A Buck", "现货", "1天", "C784853", "2,000", "32.7万", "1", "¥0.4625", "¥925.00"],
  ["RC0603FR-0710KL", "YAGEO（国巨）", "0603", "10KΩ ±1% 1/10W", "C25803", "已匹配", "C12345", "Uniroyal（厚声）", "电阻", "0603", "10KΩ ±1% 1/10W", "现货", "1天", "C25804", "5,000", "100万", "50", "¥0.012", "¥60.00"],
  ["SGM2019-ADJ", "SGMICRO（圣邦微）", "SOT-23-5", "LDO 300mA", "C521898", "待确认", "SGM2019-3.3YN5G", "SGMICRO（圣邦微）", "电源芯片", "SOT-23-5", "LDO 300mA", "订货", "4天", "C521899", "1,000", "8.5万", "1", "¥0.1842", "¥184.20"],
  ["0402 100nF", "--", "0402", "100nF±10% 50V X7R", "--", "无法匹配", "--", "--", "--", "--", "--", "--", "--", "--", "--", "--", "--", "--", "--"],
];

const columns = [
  "原型号", "原品牌", "原封装", "原参数", "原C编码", "匹配结果", "匹配型号", "品牌", "类目", "封装",
  "参数", "类型", "交期", "商品编号", "购买数量", "库存", "起订量", "单价", "合计",
];

type StatusText = "已匹配" | "待确认" | "无法匹配";

export default function LandscapeBOMPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileName = location.state?.fileName || "BOM_Project_LCSC_2026.xlsx";
  const [tableRows, setTableRows] = useState(rows);
  const [statusMenuRow, setStatusMenuRow] = useState<number | null>(null);
  const [manualConfirmedRows, setManualConfirmedRows] = useState<Set<number>>(() => new Set());
  const [statusToast, setStatusToast] = useState("");
  const [sort, setSort] = useState<{ column: 12 | 17; direction: "asc" | "desc" } | null>(null);
  useEffect(() => {
    if (tableRows.some((row) => row.length !== columns.length)) {
      setTableRows(rows);
      setManualConfirmedRows(new Set());
      setStatusMenuRow(null);
    }
  }, [tableRows]);
  const showStatusToast = (text: string) => {
    setStatusToast(text);
    window.setTimeout(() => setStatusToast(""), 1800);
  };
  const updateRowStatus = (sourceIndex: number, value: StatusText, label = value) => {
    setTableRows((current) =>
      current.map((targetRow, index) =>
        index === sourceIndex
          ? targetRow.map((targetCell, targetCellIndex) => targetCellIndex === 5 ? value : targetCell)
          : targetRow
      )
    );
    setManualConfirmedRows((current) => {
      const next = new Set(current);
      if (label === "确认匹配") {
        next.add(sourceIndex);
      } else {
        next.delete(sourceIndex);
      }
      return next;
    });
    setStatusMenuRow(null);
    if (label === "确认匹配") {
      showStatusToast("已修改为 确认匹配");
    }
  };
  const sortedRows = useMemo(() => {
    const indexedRows = tableRows.map((row, sourceIndex) => ({ row, sourceIndex }));
    if (!sort) return indexedRows;
    const getValue = (row: string[]) => {
      const cell = row[sort.column];
      if (!cell || cell === "--") return null;
      if (sort.column === 17) return Number(cell.replace(/[^\d.]/g, ""));
      const dayMatch = cell.match(/[\d.]+/);
      return dayMatch ? Number(dayMatch[0]) : 0;
    };
    return indexedRows.sort((a, b) => {
      const aValue = getValue(a.row);
      const bValue = getValue(b.row);
      if (aValue === null) return 1;
      if (bValue === null) return -1;
      return sort.direction === "asc" ? aValue - bValue : bValue - aValue;
    });
  }, [sort, tableRows]);
  const toggleSort = (column: 12 | 17) => {
    setSort((current) =>
      current?.column === column
        ? { column, direction: current.direction === "asc" ? "desc" : "asc" }
        : { column, direction: "asc" }
    );
  };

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
        <table className="min-w-[1720px] border-separate border-spacing-0 text-[10px] leading-[1.25]">
          <thead className="sticky top-0 z-20">
            <tr>
              <th className="sticky left-0 z-30 h-7 w-10 min-w-10 border-b border-r border-[#a6a6a6] bg-[#e7e6e6]" />
              {columns.map((column, index) => (
                <th
                  key={column}
                  className={`h-7 border-b border-r border-[#a6a6a6] bg-[#e7e6e6] px-2 text-left font-semibold ${
                    index === 5 ? "w-[70px] min-w-[70px]" : index < 7 ? "min-w-[125px]" : "min-w-[78px]"
                  }`}
                >
                  {index === 12 || index === 17 ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(index as 12 | 17)}
                      className="flex w-full items-center justify-between gap-1"
                    >
                      <span>{column}</span>
                      {sort?.column !== index ? (
                        <ArrowUpDown className="h-3 w-3 text-[#666]" />
                      ) : sort.direction === "asc" ? (
                        <ArrowUp className="h-3 w-3 text-[#217346]" />
                      ) : (
                        <ArrowDown className="h-3 w-3 text-[#217346]" />
                      )}
                    </button>
                  ) : column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedRows.map(({ row, sourceIndex }, rowIndex) => (
              <tr key={sourceIndex} className="hover:bg-[#eaf3ed]">
                <td className="sticky left-0 z-10 h-9 border-b border-r border-[#d0d0d0] bg-[#f3f3f3] text-center text-[#666]">
                  {rowIndex + 1}
                </td>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={`relative h-9 whitespace-nowrap border-b border-r border-[#d9d9d9] px-2 ${
                      cellIndex === 6 ? "font-semibold text-[#0070c0]" : ""
                    } ${
                      cellIndex === 11
                        ? cell === "现货"
                          ? "font-semibold text-[#008000]"
                          : cell === "订货"
                            ? "font-semibold text-[#c65911]"
                            : cell === "海外代购"
                              ? "font-semibold text-[#7030a0]"
                              : ""
                        : ""
                    } ${
                      cellIndex === 18 ? "font-semibold text-[#c00000]" : ""
                    } ${
                      cellIndex === 5
                        ? cell === "已匹配"
                          ? manualConfirmedRows.has(sourceIndex)
                            ? "font-semibold text-[#c65911]"
                            : "font-semibold text-[#008000]"
                          : cell === "待确认"
                            ? "cursor-pointer font-semibold text-[#c65911]"
                            : "font-semibold text-[#c00000]"
                        : ""
                    }`}
                  >
                    {cellIndex === 5 ? (
                      (() => {
                        const statusCell = cell as StatusText;
                        const isManualConfirmed = statusCell === "已匹配" && manualConfirmedRows.has(sourceIndex);
                        const statusOptions = statusCell === "待确认"
                          ? [
                              { label: "确认匹配", value: "已匹配" as StatusText },
                              { label: "无法匹配", value: "无法匹配" as StatusText },
                            ]
                          : statusCell === "已匹配"
                            ? [
                                { label: "待确认", value: "待确认" as StatusText },
                                { label: "无法匹配", value: "无法匹配" as StatusText },
                              ]
                            : [];
                        return (
                      <>
                        <button
                          type="button"
                          disabled={cell === "无法匹配"}
                          onClick={(event) => {
                            event.stopPropagation();
                            if (cell !== "无法匹配") {
                              setStatusMenuRow((current) => current === sourceIndex ? null : sourceIndex);
                            }
                          }}
                          className={`inline-flex w-full items-center justify-between gap-1 rounded-full border px-2 py-0.5 text-left ${
                            cell === "已匹配"
                              ? "border-green-100 bg-green-50 text-green-600"
                              : cell === "待确认"
                                ? "border-orange-100 bg-orange-50 text-orange-600"
                                : "cursor-default border-red-100 bg-red-50 text-red-600"
                          }`}
                        >
                          <span className="inline-flex min-w-0 items-center gap-1">
                            {cell === "已匹配" ? (
                              <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${isManualConfirmed ? "text-orange-500" : "text-green-500"}`} />
                            ) : cell === "待确认" ? (
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 shrink-0 text-red-500" />
                            )}
                            <span className="truncate">{cell}</span>
                          </span>
                          {cell !== "无法匹配" && <span className="text-[9px]">⌄</span>}
                        </button>
                        {statusMenuRow === sourceIndex && cell !== "无法匹配" && (
                          <div className="absolute left-1 top-8 z-40 w-[132px] overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_8px_22px_rgba(15,23,42,0.18)]">
                            {statusOptions.map(({ label, value }) => {
                              const optionClass =
                                value === "已匹配"
                                  ? "text-green-600"
                                  : value === "待确认"
                                    ? "text-orange-600"
                                    : "text-red-600";
                              const isSelected = value === statusCell && label !== "确认匹配";
                              return (
                                <button
                                  key={label}
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    updateRowStatus(sourceIndex, value, label);
                                  }}
                                  className={`flex h-9 w-full items-center justify-between px-3 text-[11px] font-semibold ${
                                    isSelected ? `bg-[#f3f3f3] ${optionClass}` : `${optionClass} hover:bg-[#f8f8f8]`
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-1.5">
                                    {value === "已匹配" ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                                    ) : value === "待确认" ? (
                                      <AlertTriangle className="h-3.5 w-3.5 text-orange-500" />
                                    ) : (
                                      <XCircle className="h-3.5 w-3.5 text-red-500" />
                                    )}
                                    {label}
                                  </span>
                                  {isSelected && <span>✓</span>}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </>
                        );
                      })()
                    ) : cell}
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

      {statusToast && (
        <div className="absolute left-1/2 top-14 z-50 -translate-x-1/2 rounded-full bg-gray-900 px-4 py-2 text-[12px] font-medium text-white shadow-lg">
          {statusToast}
        </div>
      )}

    </div>
  );
}
