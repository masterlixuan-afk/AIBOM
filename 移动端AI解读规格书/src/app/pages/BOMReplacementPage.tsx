import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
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
  matchMeta?: MatchMeta;
  original?: {
    model: string;
    params: string;
    package: string;
  };
}

const candidates: BOMItem[] = [
  {
    model: "SY8103ADC",
    brand: "Silergy（矽力杰）",
    price: "¥0.4625",
    stock: "32.7万",
    matchMeta: {
      package: "SOT-23-6",
      category: "DC-DC电源芯片",
      params: "18V/3A Buck",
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
    },
  },
  {
    model: "TPS563201DDCR",
    brand: "TI（德州仪器）",
    price: "¥0.4980",
    stock: "18.4万",
    matchMeta: {
      package: "SOT-23-6",
      category: "DC-DC电源芯片",
      params: "17V/3A Buck",
      productType: "现货",
      delivery: "1天内",
      cCode: "C87321",
      packing: "卷带",
      moq: "1",
      tariffRate: "0%",
      quantity: "2,000",
      originalPrice: "¥0.5350",
      unitPrice: "¥0.4980",
      totalPrice: "¥996.00",
    },
  },
  {
    model: "MP1470GJ-Z",
    brand: "MPS（芯源系统）",
    price: "¥0.5860",
    stock: "9.6万",
    matchMeta: {
      package: "SOT-23-6",
      category: "DC-DC电源芯片",
      params: "16V/2A Buck",
      productType: "现货",
      delivery: "2天内",
      cCode: "C120884",
      packing: "卷带",
      moq: "1",
      tariffRate: "0%",
      quantity: "2,000",
      originalPrice: "--",
      unitPrice: "¥0.5860",
      totalPrice: "¥1,172.00",
    },
  },
  {
    model: "RT8059GJ5",
    brand: "Richtek（立锜）",
    price: "¥0.4230",
    stock: "6.2万",
    matchMeta: {
      package: "SOT-23-5",
      category: "DC-DC电源芯片",
      params: "5.5V/1A Buck",
      productType: "在途",
      delivery: "4天内",
      cCode: "C138492",
      packing: "卷带",
      moq: "10",
      tariffRate: "0%",
      quantity: "2,000",
      originalPrice: "--",
      unitPrice: "¥0.4230",
      totalPrice: "¥846.00",
    },
  },
];

export default function BOMReplacementPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const results: BOMItem[] = location.state?.data || [];
  const currentItem: BOMItem | undefined = location.state?.item;
  const itemIndex: number = location.state?.itemIndex ?? -1;
  const fileName = location.state?.fileName || "BOM匹配结果";
  const [keyword, setKeyword] = useState("");
  const [isDemandExpanded, setIsDemandExpanded] = useState(false);
  const originalDemand = [
    currentItem?.original?.model,
    currentItem?.original?.package,
    currentItem?.original?.params,
  ].filter(Boolean).join(" · ") || "0402 100nF±10% 50V X7R";

  const canExpandOriginalDemand = originalDemand.length > 28;

  const visibleCandidates = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    const filtered = !query ? candidates : candidates.filter((item) =>
      [item.model, item.brand, item.matchMeta?.category, item.matchMeta?.params]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query))
    );
    return [...filtered].sort((a, b) => {
      if (a.model === currentItem?.model) return -1;
      if (b.model === currentItem?.model) return 1;
      return 0;
    });
  }, [currentItem?.model, keyword]);

  const chooseProduct = (candidate: BOMItem) => {
    const nextResults = [...results];
    if (itemIndex >= 0) {
      nextResults[itemIndex] = {
        ...candidate,
        original: currentItem?.original,
      };
    }
    window.setTimeout(() => {
      navigate("/bom-results", {
        replace: true,
        state: { data: nextResults, fileName },
      });
    }, 180);
  };

  return (
    <div className="flex h-screen flex-col bg-[#F2F2F7] font-sans">
      <header className="shrink-0 border-b border-black/5 bg-white/90 px-4 pb-3 pt-3 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="-ml-2 flex h-8 w-8 items-center justify-center rounded-full active:bg-gray-100"
            aria-label="返回"
          >
            <ChevronLeft className="h-6 w-6 text-[#007AFF]" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-[16px] font-semibold text-[#1C1C1E]">更换匹配商品</h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => canExpandOriginalDemand && setIsDemandExpanded((value) => !value)}
          className="mt-2 flex w-full items-start gap-1 rounded-xl border border-[#007AFF]/15 bg-[#F5FAFF] px-3 py-2 text-left text-[12px] leading-[1.35]"
        >
          <span className="font-semibold text-[#007AFF]">原需求 </span>
          <span className={`min-w-0 flex-1 font-semibold text-[#1C1C1E] ${canExpandOriginalDemand && !isDemandExpanded ? "truncate" : ""}`}>
            {originalDemand}
          </span>
          {canExpandOriginalDemand && (
            <ChevronRight className={`mt-[1px] h-4 w-4 shrink-0 text-[#007AFF] transition-transform ${isDemandExpanded ? "-rotate-90" : "rotate-90"}`} />
          )}
        </button>
        <label className="mt-2 flex h-9 items-center gap-2 rounded-xl bg-[#E9E9EF] px-3">
          <Search className="h-4 w-4 shrink-0 text-[#8E8E93]" />
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="搜索型号、品牌、参数"
            className="min-w-0 flex-1 bg-transparent text-[13px] text-[#1C1C1E] outline-none placeholder:text-[#8E8E93]"
          />
        </label>
      </header>

      <div className="flex-1 space-y-2 overflow-auto px-3 pb-5 pt-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[12px] font-semibold text-[#3C3C43]">全部匹配商品</span>
          <span className="text-[11px] text-[#8E8E93]">{visibleCandidates.length} 个结果</span>
        </div>

        {visibleCandidates.map((item) => {
          const meta = item.matchMeta!;
          const isCurrentMatch = item.model === currentItem?.model;
          return (
            <div
              key={item.model}
              className="w-full rounded-2xl border border-black/5 bg-white p-2.5 text-left"
            >
              <div className="rounded-xl bg-[#F7F7FA] p-2">
                <div className="relative grid grid-cols-[38px_minmax(0,1fr)] gap-x-2 gap-y-1 rounded-xl bg-white p-2 text-[11px] leading-[1.35]">
                  <button
                    type="button"
                    onClick={() => chooseProduct(item)}
                    className={`absolute right-2 top-2 z-10 rounded-full px-3 py-1 text-[11px] font-semibold active:scale-[0.98] ${
                      isCurrentMatch ? "bg-gray-100 text-gray-500" : "bg-[#007AFF] text-white"
                    }`}
                  >
                    {isCurrentMatch ? "已选择" : "选择"}
                  </button>
                  <span className="font-medium text-[#8E8E93]">型号</span>
                  <div className="flex min-w-0 items-start gap-2 pr-14">
                    <span className="min-w-0 flex-1 break-all text-[13px] font-semibold leading-[1.3] text-[#1C1C1E]">{item.model}</span>
                    <span className={`ml-auto flex shrink-0 flex-col items-end rounded px-1.5 py-0.5 text-right text-[9px] font-semibold leading-[1.3] ${
                      meta.productType === "现货"
                        ? "bg-green-50 text-green-600"
                        : meta.productType === "海外代购"
                          ? "bg-purple-50 text-purple-700"
                          : "bg-orange-50 text-orange-600"
                    }`}>
                      <span>{meta.productType}</span>
                      {meta.productType !== "现货" && <span className="font-medium opacity-75">{meta.delivery}</span>}
                    </span>
                  </div>
                  <span className="font-medium text-[#8E8E93]">封装</span>
                  <span className="font-semibold text-[#1C1C1E]">{meta.package}</span>
                  <span className="font-medium text-[#8E8E93]">参数</span>
                  <span className="font-semibold text-[#1C1C1E]">{meta.params}</span>
                  <span className="font-medium text-[#8E8E93]">品牌</span>
                  <span className="font-semibold text-[#1C1C1E]">{item.brand}</span>
                  <span className="font-medium text-[#8E8E93]">商品编号</span>
                  <span className="font-semibold text-[#1C1C1E]">{meta.cCode}</span>
                  <ChevronRight className="absolute right-0.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8E8E93]" />
                </div>

                <div className="mt-1 text-[11px] leading-[1.35]">
                  <div className="border-t border-black/5 pt-1 text-[10px] text-[#3C3C43]">
                    <span>库存 {item.stock}</span>
                    <span className="mx-1 text-[#C7C7CC]">·</span>
                    <span>起订 {meta.moq}</span>
                    <span className="float-right font-semibold text-[#1C1C1E]">购买数量 {meta.quantity}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[#8E8E93]">单价 </span>
                      <span className="font-medium text-[#FF3B30]">{meta.unitPrice}</span>
                    </div>
                    <span className="shrink-0 font-semibold text-[#FF3B30]">合计 {meta.totalPrice}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {visibleCandidates.length === 0 && (
          <div className="py-16 text-center text-[13px] text-[#8E8E93]">没有找到匹配商品</div>
        )}
      </div>
    </div>
  );
}
