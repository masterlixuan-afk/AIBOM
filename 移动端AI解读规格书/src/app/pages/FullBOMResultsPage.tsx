import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, X, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Copy, Maximize2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

interface MatchMeta {
  package: string;
  category: string;
  params: string;
  productType: string;
  delivery: string;
  cCode: string;
  packing: string;
  moq: string;
  tariffRate: string;
  quantity: string;
  originalPrice: string;
  unitPrice: string;
  totalPrice: string;
}

interface BOMItem {
  model: string;
  brand: string;
  price: string;
  stock: string;
  manuallyAdjusted?: boolean;
  matchMeta?: MatchMeta;
  img?: string;
  original?: {
    model: string;
    params: string;
    package: string;
  };
}

function getMatchMeta(item: BOMItem) {
  if (item.matchMeta) {
    return item.matchMeta;
  }

  if (item.stock === "0" || item.model === "未找到匹配型号") {
    return {
      package: "--",
      category: "--",
      params: "--",
      productType: "--",
      delivery: "--",
      cCode: "--",
      packing: "--",
      moq: "--",
      tariffRate: "--",
      quantity: "--",
      originalPrice: "--",
      unitPrice: "--",
      totalPrice: "--",
    };
  }

  if (item.model === "C12345") {
    return {
      package: "0603",
      category: "电阻",
      params: "10KΩ ±1% 1/10W",
      productType: "现货",
      delivery: "1天内",
      cCode: "C25804",
      packing: "卷带",
      moq: "50",
      tariffRate: "0%",
      quantity: "5,000",
      originalPrice: "--",
      unitPrice: "¥0.012",
      totalPrice: "¥60.00",
    };
  }

  if (item.model === "SGM2019-3.3YN5G") {
    return {
      package: "SOT-23-5",
      category: "电源芯片",
      params: "LDO 300mA",
      productType: "在途",
      delivery: "4天内",
      cCode: "C96572",
      packing: "编带",
      moq: "1",
      tariffRate: "0%",
      quantity: "1,000",
      originalPrice: "--",
      unitPrice: "¥0.1842",
      totalPrice: "¥184.20",
    };
  }

  return {
    package: "SOT-23-6",
    category: "DC-DC电源芯片",
    params: "17V/3A Buck",
    productType: "现货",
    delivery: "1天内",
    cCode: "C784853",
    packing: "卷带",
    moq: "1",
    tariffRate: "0%",
    quantity: "2,000",
    originalPrice: "¥0.5100",
    unitPrice: "¥0.4625",
    totalPrice: "¥925.00",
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

const defaultResults: BOMItem[] = [
  {
    model: "TPS563201DDCR",
    brand: "TI（德州仪器）",
    price: "¥0.4625",
    stock: "32.7万",
    manuallyAdjusted: true,
    original: {
      model: "SY8103ADC",
      params: "18V/3A Buck",
      package: "SOT-23-6",
    },
  },
  {
    model: "C12345",
    brand: "Uniroyal（厚声）",
    price: "¥0.012",
    stock: "100万",
    original: {
      model: "RC0603FR-0710KL",
      params: "10KΩ ±1% 1/10W",
      package: "0603",
    },
  },
  {
    model: "GRM155R71H104KE14D",
    brand: "Murata（村田）",
    price: "¥0.028",
    stock: "48.6万",
    matchMeta: {
      package: "0402",
      category: "贴片电容",
      params: "100nF ±10% 50V X7R",
      productType: "海外代购",
      delivery: "15个工作日",
      cCode: "C14663",
      packing: "卷带",
      moq: "100",
      tariffRate: "0%",
      quantity: "3,000",
      originalPrice: "¥0.032",
      unitPrice: "¥0.028",
      totalPrice: "¥84.00",
    },
    original: {
      model: "0402 100nF",
      params: "100nF ±10% 50V X7R",
      package: "0402",
    },
  },
  {
    model: "SGM2019-3.3YN5G",
    brand: "SGMICRO（圣邦微）",
    price: "¥0.1842",
    stock: "8.5万",
    original: {
      model: "SGM2019-ADJ",
      params: "LDO 300mA",
      package: "SOT-23-5",
    },
  },
  {
    model: "未找到匹配型号",
    brand: "--",
    price: "--",
    stock: "0",
    original: {
      model: "0603 0.1uF",
      params: "50V X7R",
      package: "0603",
    },
  },
];

export default function FullBOMResultsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const results: BOMItem[] = defaultResults;
  const [selectedItem, setSelectedItem] = useState<BOMItem | null>(null);
  const [activeStatus, setActiveStatus] = useState<"已匹配" | "待确认" | "未匹配">("已匹配");
  const [showAmountDetail, setShowAmountDetail] = useState(false);
  const orderableIndexes = useMemo(
    () => results.map((item, index) => (getStatus(item).text === "已匹配" ? index : -1)).filter((index) => index >= 0),
    [results]
  );
  const [selectedIndexes, setSelectedIndexes] = useState<Set<number>>(() => new Set(orderableIndexes));
  const [quantities, setQuantities] = useState<Record<number, number>>(() =>
    Object.fromEntries(results.map((item, index) => [index, Number(getMatchMeta(item).quantity.replace(/,/g, "")) || 0]))
  );
  const [purchaseSets, setPurchaseSets] = useState(1);
  const [orderTip, setOrderTip] = useState(false);
  const [confirmTip, setConfirmTip] = useState(false);
  const [manualTipIndex, setManualTipIndex] = useState<number | null>(null);
  const [cardGuideStep, setCardGuideStep] = useState(() => localStorage.getItem("bom-results-card-guide") === "seen" ? 0 : 1);
  const fileName = location.state?.fileName || "MC-C1180A81-AVERA0BOM简化 (2025)";
  const fileCode = "BOM260527003390";
  const isAllSelected = orderableIndexes.length > 0 && orderableIndexes.every((index) => selectedIndexes.has(index));
  const selectedCount = selectedIndexes.size;
  const getLineTotal = (item: BOMItem, index: number) => {
    const unitPrice = Number(getMatchMeta(item).unitPrice.replace(/[¥,]/g, ""));
    const quantity = quantities[index] ?? 0;
    return Number.isFinite(unitPrice) ? unitPrice * quantity : 0;
  };
  const formatCurrency = (value: number) => `¥${value.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const updateQuantity = (index: number, value: number) => {
    const moq = Number(getMatchMeta(results[index]).moq.replace(/,/g, "")) || 1;
    setQuantities((prev) => ({ ...prev, [index]: Math.max(moq, Math.floor(value) || moq) }));
  };
  const updatePurchaseSets = (value: number) => {
    const nextSets = Math.max(1, Math.floor(value) || 1);
    setPurchaseSets(nextSets);
    setQuantities(
      Object.fromEntries(
        results.map((item, index) => [
          index,
          getStatus(item).text === "已匹配"
            ? (Number(getMatchMeta(item).quantity.replace(/,/g, "")) || 0) * nextSets
            : Number(getMatchMeta(item).quantity.replace(/,/g, "")) || 0,
        ])
      )
    );
  };
  const selectedTotal = results.reduce((sum, item, index) => {
    if (!selectedIndexes.has(index)) return sum;
    return sum + getLineTotal(item, index);
  }, 0);
  const selectedTotalText = formatCurrency(selectedTotal);
  const statusTabs = ["已匹配", "待确认", "未匹配"] as const;
  const visibleResults = results
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => getStatus(item).text === activeStatus);
  const toggleItem = (index: number) => {
    const statusText = getStatus(results[index]).text;
    if (statusText === "待确认") {
      setConfirmTip(true);
      window.setTimeout(() => setConfirmTip(false), 2200);
      return;
    }
    if (statusText === "未匹配") {
      return;
    }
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
  const openReplacementPage = () => {
    if (!selectedItem) return;
    const itemIndex = results.indexOf(selectedItem);
    navigate("/bom-replace", {
      state: {
        data: results,
        fileName,
        itemIndex,
        item: selectedItem,
      },
    });
  };
  const getDiscountText = (item: BOMItem) => {
    const meta = getMatchMeta(item);
    const originalPrice = Number(meta.originalPrice.replace(/[¥,]/g, ""));
    const unitPrice = Number(meta.unitPrice.replace(/[¥,]/g, ""));
    if (!Number.isFinite(originalPrice) || !Number.isFinite(unitPrice) || originalPrice <= 0) return "";
    return `${Math.round((unitPrice / originalPrice) * 100)}折`;
  };

  return (
    <div className="flex flex-col h-screen bg-[#F2F2F7] font-sans relative">
      <header className="flex h-12 shrink-0 items-center border-b border-black/5 bg-white px-3">
        <button onClick={() => navigate(-1)} className="flex h-8 w-8 items-center justify-center rounded-full active:bg-gray-100">
          <ChevronLeft className="h-6 w-6 text-[#007AFF]" />
        </button>
        <h1 className="flex-1 pr-8 text-center text-[16px] font-semibold text-[#1C1C1E]">BOM 配单详情</h1>
      </header>

      <div className="flex-1 overflow-auto bg-[#F2F2F7] px-3 pb-24 space-y-2">
        <section className="mt-2 rounded-2xl border border-black/5 bg-white p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[14px] font-semibold text-[#1C1C1E]">{fileName}</h2>
              <div className="mt-0.5 flex items-center gap-1">
                <span className="truncate text-[10px] text-[#8E8E93]">{fileCode}</span>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(fileCode)}
                  className="flex h-5 w-5 shrink-0 items-center justify-center text-[#8E8E93]"
                  aria-label="复制BOM编号"
                >
                  <Copy className="h-3 w-3" />
                </button>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <div
                className="h-10 w-10 rounded-full p-[3px]"
                style={{ background: "conic-gradient(#34C759 0deg 324deg, #E5E5EA 324deg 360deg)" }}
              >
                <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-[11px] font-bold">90%</div>
              </div>
              <span className="text-[10px] font-semibold">匹配率</span>
            </div>
          </div>
          <div className="mt-2 flex h-9 items-center justify-between border-t border-black/5 pt-2">
            <div>
              <span className="text-[12px] font-semibold">采购套数</span>
              <span className="ml-1.5 text-[10px] text-[#8E8E93]">全单数量同步</span>
            </div>
            <div className="flex h-7 items-center rounded-full border border-gray-200 bg-[#F7F7FA]">
              <button type="button" onClick={() => updatePurchaseSets(purchaseSets - 1)} className="h-7 w-8 text-[15px] font-semibold text-[#007AFF]">-</button>
              <input
                value={purchaseSets}
                onChange={(event) => updatePurchaseSets(Number(event.target.value))}
                className="h-7 w-10 bg-transparent text-center text-[12px] font-semibold outline-none"
                inputMode="numeric"
                aria-label="采购套数"
              />
              <button type="button" onClick={() => updatePurchaseSets(purchaseSets + 1)} className="h-7 w-8 text-[15px] font-semibold text-[#007AFF]">+</button>
            </div>
          </div>
        </section>

        <div className="sticky top-0 z-10 -mx-3 bg-[#F2F2F7]/95 px-3 pb-1 pt-1 backdrop-blur">
          <div className="grid grid-cols-3 rounded-full bg-[#E9E9EF] p-0.5">
            {statusTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveStatus(tab)}
                className={`h-7 rounded-full text-[12px] font-semibold ${
                  activeStatus === tab ? "bg-white text-[#007AFF] shadow-sm" : "text-[#3C3C43]"
                }`}
              >
                {tab}
                {tab === "待确认" && ` ${results.filter((item) => getStatus(item).text === "待确认").length}`}
              </button>
            ))}
          </div>
        </div>

        {visibleResults.map(({ item, index: idx }) => {
          const status = getStatus(item);
          const StatusIcon = status.icon;
          const matchMeta = getMatchMeta(item);
          const isOrderable = status.text === "已匹配";
          const isChecked = selectedIndexes.has(idx);
          const quantity = quantities[idx] ?? 0;
          const lineTotalText = getLineTotal(item, idx) ? formatCurrency(getLineTotal(item, idx)) : matchMeta.totalPrice;
          return (
            <div key={idx} className={`bg-white rounded-2xl p-2.5 border ${isChecked ? "border-[#007AFF]/35" : "border-black/5"}`}>
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    className={`flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold ${
                      isChecked
                        ? "bg-[#007AFF] border-[#007AFF] text-white"
                        : isOrderable
                          ? "bg-white border-gray-300 text-transparent"
                          : "bg-gray-100 border-gray-200 text-transparent"
                    }`}
                    aria-label={status.text === "待确认" ? "待确认商品不可选择" : isChecked ? "取消选择" : "选择商品"}
                  >
                    ✓
                  </button>
                  <div className={`space-y-0.5 min-w-0 ${cardGuideStep === 1 && idx === visibleResults[0]?.index ? "relative z-50 rounded-xl bg-white p-2 shadow-lg" : ""}`}>
                    <div className="flex items-center">
                      <span className="text-[13px] font-semibold text-[#1C1C1E]">{item.original?.model || "--"}</span>
                    </div>
                    <p className="text-[11px] text-[#3C3C43] leading-tight">
                      参数 {item.original?.params || "--"} · 封装 {item.original?.package || "--"}
                    </p>
                    {cardGuideStep === 1 && idx === visibleResults[0]?.index && (
                      <div className="absolute left-0 top-[calc(100%+12px)] w-[230px] rounded-xl bg-[#1C1C1E] p-3 text-white shadow-xl">
                        <div className="absolute -top-2 left-6 h-4 w-4 rotate-45 bg-[#1C1C1E]" />
                        <p className="relative text-[12px] leading-5">这里是您上传的 BOM 原始物料信息</p>
                        <button type="button" onClick={() => setCardGuideStep(2)} className="relative mt-2 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#1C1C1E]">
                          下一步
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center"
                  onClick={() => {
                    if (!item.manuallyAdjusted) return;
                    setManualTipIndex(idx);
                    window.setTimeout(() => setManualTipIndex(null), 1800);
                  }}
                >
                  {item.manuallyAdjusted ? (
                    <CheckCircle2 className="h-4 w-4 text-orange-500" />
                  ) : (
                    <StatusIcon className={`h-4 w-4 ${status.iconClassName}`} />
                  )}
                  {item.manuallyAdjusted && manualTipIndex === idx && (
                    <span className="absolute right-0 top-7 z-20 whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-lg">
                      手动匹配结果
                    </span>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                className={`w-full rounded-xl bg-[#F7F7FA] p-2 text-left ${cardGuideStep === 2 && idx === visibleResults[0]?.index ? "relative z-50 ring-2 ring-[#007AFF] shadow-xl" : ""}`}
              >
                {cardGuideStep === 2 && idx === visibleResults[0]?.index && (
                  <div className="absolute bottom-[calc(100%+12px)] left-3 w-[230px] rounded-xl bg-[#007AFF] p-3 text-white shadow-xl">
                    <div className="absolute -bottom-2 left-6 h-4 w-4 rotate-45 bg-[#007AFF]" />
                    <p className="relative text-[12px] leading-5">这里是系统为您匹配到的商品信息</p>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        localStorage.setItem("bom-results-card-guide", "seen");
                        setCardGuideStep(0);
                      }}
                      className="relative mt-2 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#007AFF]"
                    >
                      我知道了
                    </button>
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="min-w-0 truncate text-[13px] font-semibold text-[#007AFF]">
                    {item.original?.model === "SY8103ADC" && !item.matchMeta ? "SY8103ADC" : item.model}
                    </div>
                    <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                      matchMeta.productType === "现货" ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                    }`}>
                      {matchMeta.productType}
                    </span>
                  </div>
                <div className="relative mt-1 grid grid-cols-[38px_minmax(0,1fr)] gap-x-2 gap-y-1 rounded-xl bg-white p-2 pr-8 text-[11px] leading-[1.35]">
                  <span className="font-medium text-[#8E8E93]">封装</span>
                  <span className="font-semibold text-[#1C1C1E]">{matchMeta.package}</span>
                  <span className="font-medium text-[#8E8E93]">参数</span>
                  <span className="font-semibold text-[#1C1C1E]">
                    {item.original?.model === "SY8103ADC" && !item.matchMeta ? item.original?.params : matchMeta.params}
                  </span>
                  <span className="font-medium text-[#8E8E93]">品牌</span>
                  <span className="font-semibold text-[#1C1C1E]">{item.brand}</span>
                  <span className="font-medium text-[#8E8E93]">类目</span>
                  <span className="font-semibold text-[#1C1C1E]">{matchMeta.category}</span>
                  <ChevronRight className="absolute right-2 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8E8E93]" />
                </div>
                <div className="mt-1 text-[11px] leading-[1.35]">
                  <div className="flex items-center justify-between gap-2 border-t border-black/5 pt-1 text-[10px]">
                    <div className="min-w-0 truncate text-[#3C3C43]">
                      <span>库存 {item.stock}</span>
                      <span className="mx-1 text-[#C7C7CC]">·</span>
                      <span>起订 {matchMeta.moq}</span>
                      <span className="mx-1 text-[#C7C7CC]">·</span>
                      <span>{matchMeta.delivery}</span>
                    </div>
                    {isOrderable && (
                      <div
                        className="flex h-7 shrink-0 items-center rounded-full border border-gray-200 bg-white"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => updateQuantity(idx, quantity - 1)}
                          className="h-7 w-7 text-[15px] font-semibold text-[#007AFF]"
                        >
                          -
                        </button>
                        <input
                          value={quantity}
                          onChange={(event) => updateQuantity(idx, Number(event.target.value))}
                          className="h-7 w-[52px] bg-transparent text-center text-[11px] font-semibold text-[#1C1C1E] outline-none"
                          inputMode="numeric"
                          aria-label="购买数量"
                        />
                        <button
                          type="button"
                          onClick={() => updateQuantity(idx, quantity + 1)}
                          className="h-7 w-7 text-[15px] font-semibold text-[#007AFF]"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <div className="min-w-0 text-[#3C3C43]">
                      <span className="text-[#8E8E93]">单价 </span>
                      <span className="font-medium text-[#FF3B30]">{matchMeta.unitPrice}</span>
                      {getDiscountText(item) && <span className="ml-1 text-[10px] text-[#FF3B30]">{getDiscountText(item)}</span>}
                    </div>
                    <div className="shrink-0 text-[11px] font-semibold text-[#FF3B30]">合计 {lineTotalText}</div>
                  </div>
                </div>
                </div>
              </button>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => navigate("/bom-landscape", { state: { data: results, fileName } })}
          className="mx-auto mb-4 flex flex-col items-center gap-1 px-4 py-2 text-[#3C3C43]"
        >
          <Maximize2 className="h-5 w-5 text-[#007AFF]" />
          <span className="text-[10px]">横屏查看</span>
        </button>
      </div>

      <div className="absolute left-0 right-0 bottom-0 z-10 bg-white/85 backdrop-blur-xl border-t border-black/5 px-3 pt-2.5 pb-4 shadow-[0_-6px_20px_rgba(15,23,42,0.04)]">
        {showAmountDetail && (
          <div className="absolute bottom-[64px] left-3 w-[238px] rounded-2xl bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.18)] border border-black/5">
            <h3 className="text-[14px] font-bold text-[#1C1C1E]">金额明细</h3>
            <div className="mt-3 space-y-2 border-b border-gray-100 pb-3 text-[12px]">
              <div className="flex justify-between"><span className="text-[#3C3C43]">商品总额</span><span>{selectedTotalText}</span></div>
              <div className="flex justify-between font-bold"><span>合计</span><span>{selectedTotalText}</span></div>
            </div>
            <h3 className="mt-3 text-[14px] font-bold text-[#1C1C1E]">购买明细</h3>
            <div className="mt-3 space-y-2 text-[12px]">
              <div className="flex justify-between"><span className="text-[#3C3C43]">合计项</span><span>{selectedCount}项</span></div>
              <div className="flex justify-between"><span className="text-[#3C3C43]">整单交期</span><span>1天</span></div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAll}
            className="flex items-center gap-1.5 px-1 py-2 text-[12px] font-semibold text-[#1C1C1E]"
          >
            <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] ${
              isAllSelected ? "bg-[#007AFF] border-[#007AFF] text-white" : "bg-white border-gray-300 text-transparent"
            }`}>
              ✓
            </span>
            全选
          </button>
          <button
            type="button"
            onClick={() => setShowAmountDetail((value) => !value)}
            className="min-w-0 flex-1 text-left"
          >
            <div className="text-[13px] font-bold text-[#FF3B30]">合计：{selectedTotalText}</div>
            <div className="text-[10px] text-[#3C3C43]">明细⌃</div>
          </button>
          <button
            onClick={() => {
              if (selectedCount > 0) {
                setOrderTip(true);
                window.setTimeout(() => setOrderTip(false), 1800);
              }
            }}
            disabled={selectedCount === 0}
            className="h-10 px-3 rounded-full bg-[#E9E9EF] text-[12px] font-semibold text-[#1C1C1E]"
          >
            加入购物车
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

      {confirmTip && (
        <div className="absolute left-1/2 bottom-20 z-30 w-[280px] -translate-x-1/2 rounded-2xl bg-gray-900 px-4 py-2.5 text-center text-[12px] font-medium leading-[1.45] text-white shadow-lg">
          待确认匹配结果需要人工确认，您可以点击详情进行确认
        </div>
      )}

      {cardGuideStep > 0 && <div className="pointer-events-none absolute inset-0 z-40 bg-black/55" />}

      {selectedItem && (
        <div className="absolute inset-0 z-20 bg-black/30 backdrop-blur-[2px] flex items-end">
          <button className="absolute inset-0" onClick={() => setSelectedItem(null)} aria-label="关闭详情" />
          <div className="relative w-full bg-white rounded-t-[28px] border-t border-gray-200 shadow-[0_-12px_40px_rgba(15,23,42,0.18)] overflow-hidden">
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
                  matched: selectedItem.original?.model === "SY8103ADC" && !selectedItem.matchMeta ? "SY8103ADC" : selectedItem.model || "--",
                },
                {
                  label: "品牌",
                  original: "--",
                  matched: selectedItem.brand || "--",
                },
                {
                  label: "类目",
                  original: "--",
                  matched: getMatchMeta(selectedItem).category,
                },
                {
                  label: "封装",
                  original: selectedItem.original?.package || "--",
                  matched: getMatchMeta(selectedItem).package,
                },
                {
                  label: "参数",
                  original: selectedItem.original?.params || "--",
                  matched: selectedItem.original?.model === "SY8103ADC" && !selectedItem.matchMeta ? selectedItem.original?.params || "--" : getMatchMeta(selectedItem).params,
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
                {
                  label: "C编码",
                  original: "--",
                  matched: getMatchMeta(selectedItem).cCode,
                },
                {
                  label: "库存",
                  original: "--",
                  matched: selectedItem.stock || "--",
                },
                {
                  label: "包装",
                  original: "--",
                  matched: getMatchMeta(selectedItem).packing,
                },
                {
                  label: "起订量",
                  original: "--",
                  matched: getMatchMeta(selectedItem).moq,
                },
                {
                  label: "购买数量",
                  original: "--",
                  matched: getMatchMeta(selectedItem).quantity,
                },
                {
                  label: "原价",
                  original: "--",
                  matched: getMatchMeta(selectedItem).originalPrice,
                },
                {
                  label: "单价",
                  original: "--",
                  matched: getMatchMeta(selectedItem).unitPrice,
                },
                {
                  label: "合计价",
                  original: "--",
                  matched: getMatchMeta(selectedItem).totalPrice,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className={`grid grid-cols-[68px_1fr_1fr] gap-2 items-center rounded-lg border px-3 py-2 ${
                    ["型号", "品牌", "类目", "封装", "参数"].includes(row.label)
                      ? "border-blue-100 bg-blue-50/45"
                      : "border-gray-100 bg-gray-50/60"
                  }`}
                >
                  <div className={`text-[11px] font-bold ${["型号", "品牌", "类目", "封装", "参数"].includes(row.label) ? "text-[#007AFF]" : "text-gray-500"}`}>{row.label}</div>
                  <div className={`min-w-0 text-[12px] leading-[1.35] break-all ${["型号", "品牌", "类目", "封装", "参数"].includes(row.label) ? "font-semibold text-gray-950" : "text-gray-900"}`}>
                    {row.original}
                  </div>
                  <div className={`min-w-0 text-[12px] leading-[1.35] break-all ${["型号", "品牌", "类目", "封装", "参数"].includes(row.label) ? "font-semibold text-gray-950" : "text-gray-900"}`}>
                    {row.matched}
                  </div>
                </div>
              ))}
              </div>

              {getStatus(selectedItem).text === "待确认" ? (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className="h-11 rounded-full bg-[#007AFF] text-[14px] font-semibold text-white active:scale-[0.99] transition"
                  >
                    确认型号
                  </button>
                  <button
                    type="button"
                    onClick={openReplacementPage}
                    className="h-11 rounded-full bg-[#E9E9EF] text-[14px] font-semibold text-[#1C1C1E] active:scale-[0.99] transition"
                  >
                    更换型号
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openReplacementPage}
                  className="mt-4 h-11 w-full rounded-full bg-[#007AFF] text-[14px] font-semibold text-white active:scale-[0.99] transition"
                >
                  更换型号
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
