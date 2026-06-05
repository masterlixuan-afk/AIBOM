import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, X, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";

interface BOMItem {
  model: string;
  brand: string;
  price: string;
  stock: string;
  img?: string;
  original?: {
    model: string;
    params: string;
    package: string;
  };
}

function getMatchMeta(item: BOMItem) {
  if (item.stock === "0" || item.model === "未找到匹配型号") {
    return {
      package: "--",
      params: "--",
      productType: "--",
      delivery: "--",
    };
  }

  if (item.model === "C12345") {
    return {
      package: "0603",
      params: "10KΩ ±1% 1/10W",
      productType: "现货",
      delivery: "1天内",
    };
  }

  if (item.model === "SGM2019-3.3YN5G") {
    return {
      package: "SOT-23-5",
      params: "LDO 300mA",
      productType: "在途",
      delivery: "4天内",
    };
  }

  return {
    package: "SOT-23-6",
    params: "17V/3A Buck",
    productType: "现货",
    delivery: "1天内",
  };
}

function getStatus(item: BOMItem) {
  if (item.stock === "0" || item.model === "未找到匹配型号") {
    return {
      text: "未匹配",
      className: "bg-red-50 text-red-600 border-red-100",
      iconClassName: "text-red-500",
      icon: XCircle,
    };
  }
  if (item.model === "SGM2019-3.3YN5G") {
    return {
      text: "待确认",
      className: "bg-orange-50 text-orange-600 border-orange-100",
      iconClassName: "text-orange-500",
      icon: AlertTriangle,
    };
  }
  return {
    text: "已匹配",
    className: "bg-green-50 text-green-600 border-green-100",
    iconClassName: "text-green-500",
    icon: CheckCircle2,
  };
}

export default function FullBOMResultsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const results: BOMItem[] = location.state?.data || [];
  const [selectedItem, setSelectedItem] = useState<BOMItem | null>(null);
  const orderableIndexes = useMemo(
    () => results.map((item, index) => (getStatus(item).text === "未匹配" ? -1 : index)).filter((index) => index >= 0),
    [results]
  );
  const [selectedIndexes, setSelectedIndexes] = useState<Set<number>>(() => new Set(orderableIndexes));
  const [orderTip, setOrderTip] = useState(false);
  const fileName = location.state?.fileName || "MC-C1180A81-AVERA0BOM简化 (2025)";
  const fileCode = "BOM260527003390";
  const isAllSelected = orderableIndexes.length > 0 && orderableIndexes.every((index) => selectedIndexes.has(index));
  const selectedCount = selectedIndexes.size;
  const toggleItem = (index: number) => {
    setSelectedIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };
  const toggleAll = () => {
    setSelectedIndexes(isAllSelected ? new Set() : new Set(orderableIndexes));
  };

  return (
    <div className="flex flex-col h-screen bg-[#F2F2F7] font-sans relative">
      <header className="bg-white/90 backdrop-blur-xl min-h-[64px] pt-2 flex items-center justify-between gap-3 px-4 shrink-0 border-b border-black/5 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={() => navigate(-1)} className="w-8 h-8 -ml-2 rounded-full flex items-center justify-center active:bg-gray-100">
            <ChevronLeft className="w-6 h-6 text-[#007AFF]" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold text-[#1C1C1E] truncate">{fileName}</h1>
            <p className="text-[11px] text-[#8E8E93] truncate">{fileCode}</p>
          </div>
        </div>
        <div className="shrink-0 flex flex-col items-center gap-0.5">
          <div
            className="w-10 h-10 rounded-full p-[3px]"
            style={{ background: "conic-gradient(#34C759 0deg 324deg, #E5E5EA 324deg 360deg)" }}
          >
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-[11px] font-semibold text-[#1C1C1E]">
              90%
            </div>
          </div>
          <span className="text-[9px] font-medium text-[#8E8E93] leading-none">匹配率</span>
        </div>
      </header>

      <div className="flex-1 overflow-auto bg-[#F2F2F7] p-3 space-y-2 pb-24">
        {results.map((item, idx) => {
          const status = getStatus(item);
          const StatusIcon = status.icon;
          const matchMeta = getMatchMeta(item);
          const isOrderable = status.text !== "未匹配";
          const isChecked = selectedIndexes.has(idx);
          return (
            <div key={idx} className={`bg-white rounded-2xl p-2.5 border ${isChecked ? "border-[#007AFF]/35" : "border-black/5"}`}>
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => isOrderable && toggleItem(idx)}
                    disabled={!isOrderable}
                    className={`flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold ${
                      isChecked
                        ? "bg-[#007AFF] border-[#007AFF] text-white"
                        : isOrderable
                          ? "bg-white border-gray-300 text-transparent"
                          : "bg-gray-100 border-gray-200 text-transparent"
                    }`}
                    aria-label={isChecked ? "取消选择" : "选择商品"}
                  >
                    ✓
                  </button>
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center">
                      <span className="text-[13px] font-semibold text-[#1C1C1E]">{item.original?.model || "--"}</span>
                    </div>
                    <p className="text-[11px] text-[#3C3C43] leading-tight">
                      参数 {item.original?.params || "--"} · 封装 {item.original?.package || "--"}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold shrink-0 text-[#8E8E93]">
                  <StatusIcon className={`w-3 h-3 ${status.iconClassName}`} />
                  {status.text}
                </span>
              </div>

              <div className="rounded-xl bg-[#F7F7FA] p-2">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 mb-0.5">
                  <div className="min-w-0 truncate text-[13px] font-semibold text-[#007AFF]">
                    {item.model}
                  </div>
                  <button
                    onClick={() => setSelectedItem(item)}
                    className="inline-flex h-5 shrink-0 items-center justify-end gap-0.5 text-[11px] font-semibold text-[#007AFF]"
                  >
                    详情 <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[11px] leading-[1.35] text-[#3C3C43]">
                  <div className="font-medium break-all">{item.brand} · {matchMeta.package}</div>
                  <div className="mt-0.5 break-all">
                    <span className="text-[#8E8E93]">参数 </span>
                    <span className="font-medium text-[#1C1C1E]">{matchMeta.params}</span>
                  </div>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-black/5 pt-1.5 text-[11px] leading-none">
                  <div className="min-w-0 text-[#3C3C43]">
                    <span className="text-[#8E8E93]">库存 </span>
                    <span className="font-medium text-[#1C1C1E]">{item.stock}</span>
                    <span className="mx-1 text-[#C7C7CC]">·</span>
                    <span className="text-[#8E8E93]">类型 </span>
                    <span className="font-medium text-[#1C1C1E]">{matchMeta.productType}</span>
                    <span className="mx-1 text-[#C7C7CC]">·</span>
                    <span className="font-medium text-[#1C1C1E]">{matchMeta.delivery}</span>
                  </div>
                  <div className="shrink-0 font-semibold text-[#FF3B30]">{item.price}</div>
                </div>
              </div>
            </div>
          );
        })}

        <div className="pt-1 pb-4">
          <div className="bg-white rounded-2xl p-3 border border-black/5">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[13px] text-[#3C3C43]">物料总计</span>
              <span className="text-[13px] font-semibold text-[#1C1C1E]">{results.length} 项</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[13px] text-[#3C3C43]">待确认项</span>
              <span className="text-[13px] font-semibold text-orange-600">{results.filter((item) => getStatus(item).text === "待确认").length} 项</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute left-0 right-0 bottom-0 z-10 bg-white/85 backdrop-blur-xl border-t border-black/5 px-3 pt-2.5 pb-4 shadow-[0_-6px_20px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAll}
            className="flex items-center gap-2 px-1 py-2 text-[12px] font-semibold text-[#1C1C1E]"
          >
            <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] ${
              isAllSelected ? "bg-[#007AFF] border-[#007AFF] text-white" : "bg-white border-gray-300 text-transparent"
            }`}>
              ✓
            </span>
            全选
          </button>
          <div className="min-w-0 flex-1 text-[11px] text-[#8E8E93]">
            已选 <span className="font-semibold text-[#1C1C1E]">{selectedCount}</span> 项
          </div>
          <button
            onClick={() => navigate("/bom-landscape", { state: { data: results, fileName } })}
            className="h-10 px-3 rounded-full bg-[#E9E9EF] text-[12px] font-semibold text-[#1C1C1E]"
          >
            横屏查看
          </button>
          <button
            onClick={() => {
              if (selectedCount > 0) {
                setOrderTip(true);
                window.setTimeout(() => setOrderTip(false), 1800);
              }
            }}
            disabled={selectedCount === 0}
            className="h-10 px-4 rounded-full bg-[#007AFF] text-[12px] font-semibold text-white disabled:bg-gray-300"
          >
            去下单
          </button>
        </div>
      </div>

      {orderTip && (
        <div className="absolute left-1/2 bottom-20 z-30 -translate-x-1/2 rounded-full bg-gray-900 px-4 py-2 text-[12px] font-medium text-white shadow-lg">
          已选择 {selectedCount} 个商品，进入下单确认
        </div>
      )}

      {selectedItem && (
        <div className="absolute inset-0 z-20 bg-black/30 backdrop-blur-[2px] flex items-end">
          <button className="absolute inset-0" onClick={() => setSelectedItem(null)} aria-label="关闭详情" />
          <div className="relative w-full bg-white rounded-t-[28px] border-t border-gray-200 shadow-[0_-12px_40px_rgba(15,23,42,0.18)] max-h-[78vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-bold text-gray-900">物料匹配详情</h2>
                <p className="text-[11px] text-gray-400 mt-0.5">{selectedItem.original?.model || "--"}</p>
              </div>
              <button onClick={() => setSelectedItem(null)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <X className="w-4 h-4 text-gray-700" />
              </button>
            </div>

            <div className="p-4">
              <div className="grid grid-cols-[68px_1fr_1fr] gap-2 items-center px-3 pb-2">
                <div />
                <div className="text-[10px] text-gray-400 font-bold">原信息</div>
                <div className="text-[10px] text-[#0086E6] font-bold">匹配信息</div>
              </div>

              <div className="space-y-2">
              {[
                {
                  label: "型号",
                  original: selectedItem.original?.model || "--",
                  matched: selectedItem.model || "--",
                },
                {
                  label: "品牌",
                  original: "--",
                  matched: selectedItem.brand || "--",
                },
                {
                  label: "封装",
                  original: selectedItem.original?.package || "--",
                  matched: getMatchMeta(selectedItem).package,
                },
                {
                  label: "参数",
                  original: selectedItem.original?.params || "--",
                  matched: getMatchMeta(selectedItem).params,
                },
                {
                  label: "库存",
                  original: "--",
                  matched: selectedItem.stock || "--",
                },
                {
                  label: "价格",
                  original: "--",
                  matched: selectedItem.price || "--",
                },
                {
                  label: "商品类型",
                  original: "--",
                  matched: getMatchMeta(selectedItem).productType,
                },
                {
                  label: "交期",
                  original: "--",
                  matched: getMatchMeta(selectedItem).delivery,
                },
              ].map((row) => (
                <div key={row.label} className="grid grid-cols-[68px_1fr_1fr] gap-2 items-center rounded-lg border border-gray-100 bg-gray-50/60 px-3 py-2">
                  <div className="text-[11px] font-bold text-gray-500">{row.label}</div>
                  <div className="min-w-0 text-[12px] leading-[1.35] text-gray-900 break-all">
                    {row.original}
                  </div>
                  <div className="min-w-0 text-[12px] leading-[1.35] text-gray-900 break-all">
                    {row.matched}
                  </div>
                </div>
              ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
