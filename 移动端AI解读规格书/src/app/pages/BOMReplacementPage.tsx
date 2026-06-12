import { Check, ChevronLeft, Search } from "lucide-react";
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
  const [selectedModel, setSelectedModel] = useState(currentItem?.model || "");
  const originalDemand = "0402 100nF±10% 50V X7R";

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
    setSelectedModel(candidate.model);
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
        <div className="mt-2 rounded-xl border border-[#007AFF]/15 bg-[#F5FAFF] px-3 py-2 text-[12px] leading-[1.35]">
          <span className="font-semibold text-[#007AFF]">原需求 </span>
          <span className="font-semibold text-[#1C1C1E]">{originalDemand}</span>
        </div>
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
          const isSelected = selectedModel === item.model;
          return (
            <button
              type="button"
              key={item.model}
              onClick={() => chooseProduct(item)}
              className={`w-full rounded-2xl border bg-white p-3 text-left transition active:scale-[0.995] ${
                isSelected ? "border-[#007AFF] shadow-[0_0_0_1px_rgba(0,122,255,0.12)]" : "border-black/5"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold text-[#007AFF]">{item.model}</div>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    isSelected ? "border-[#007AFF] bg-[#007AFF] text-white" : "border-[#C7C7CC] text-transparent"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="mt-2 grid grid-cols-[42px_minmax(0,1fr)] gap-x-2 gap-y-1.5 rounded-xl bg-[#F7F7FA] p-2.5 text-[11px] leading-[1.4]">
                <span className="font-medium text-[#8E8E93]">封装</span>
                <span className="font-semibold text-[#1C1C1E]">{meta.package}</span>
                <span className="font-medium text-[#8E8E93]">参数</span>
                <span className="font-semibold text-[#1C1C1E]">{meta.params}</span>
                <span className="font-medium text-[#8E8E93]">品牌</span>
                <span className="font-semibold text-[#1C1C1E]">{item.brand}</span>
                <span className="font-medium text-[#8E8E93]">类目</span>
                <span className="font-semibold text-[#1C1C1E]">{meta.category}</span>
              </div>

              <div className="mt-2 text-[11px] leading-[1.4]">
                <div>
                  <span className="text-[#8E8E93]">类型/交期 </span>
                  <span className="font-medium text-[#1C1C1E]">{meta.productType} · {meta.delivery}</span>
                </div>
                <div className="mt-1.5 border-t border-black/5 pt-1.5">
                  <span className="text-[#8E8E93]">库存 </span>
                  <span className="font-medium text-[#1C1C1E]">{item.stock}</span>
                  <span className="mx-1 text-[#C7C7CC]">·</span>
                  <span className="text-[#8E8E93]">起订量 </span>
                  <span className="font-medium text-[#1C1C1E]">{meta.moq}</span>
                  <span className="mx-1 text-[#C7C7CC]">·</span>
                  <span className="text-[#8E8E93]">数量 </span>
                  <span className="font-medium text-[#1C1C1E]">{meta.quantity}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[#8E8E93]">单价 </span>
                    {meta.originalPrice !== "--" && (
                      <span className="mr-1 text-[#8E8E93] line-through">{meta.originalPrice}</span>
                    )}
                    <span className="font-medium text-[#FF3B30]">{meta.unitPrice}</span>
                  </div>
                  <span className="shrink-0 font-semibold text-[#FF3B30]">合计 {meta.totalPrice}</span>
                </div>
              </div>
            </button>
          );
        })}

        {visibleCandidates.length === 0 && (
          <div className="py-16 text-center text-[13px] text-[#8E8E93]">没有找到匹配商品</div>
        )}
      </div>
    </div>
  );
}
