import { Check, ChevronRight, X } from "lucide-react";
import { useState } from "react";

interface MatchingPreferenceModalProps {
  onClose: () => void;
  onConfirm: (preferences: string[]) => void;
}

const deliveryOptions = ["不限", "1天内", "4天内", "7天内"];
const brandOptions = ["不限", "国产（内地）", "国产（台系）", "国际品牌"];

export function MatchingPreferenceModal({ onClose, onConfirm }: MatchingPreferenceModalProps) {
  const [priceFirst, setPriceFirst] = useState(false);
  const [delivery, setDelivery] = useState("不限");
  const [brand, setBrand] = useState("不限");
  const [customBrand, setCustomBrand] = useState("");

  const handleConfirm = () => {
    const preferences: string[] = [];

    if (priceFirst) {
      preferences.push("价格优先");
    }

    if (delivery !== "不限") {
      preferences.push(`交期${delivery}`);
    }

    if (customBrand.trim()) {
      preferences.push(`指定品牌为${customBrand.trim()}`);
    } else if (brand !== "不限") {
      preferences.push(`品牌为${brand.replace(/[（）]/g, "")}`);
    }

    onConfirm(preferences.length ? preferences : ["按交付方式优先匹配现货"]);
  };

  return (
    <div className="fixed inset-0 z-[220] flex items-end bg-black/45">
      <button aria-label="关闭" className="absolute inset-0" onClick={onClose} />

      <div className="relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[24px] bg-[#F2F2F7]">
        <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-[#C7C7CC]" />
        <header className="flex h-12 shrink-0 items-center justify-between px-4">
          <button onClick={onClose} className="text-[14px] text-[#007AFF]">取消</button>
          <h2 className="text-[16px] font-semibold">匹配偏好</h2>
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E5E5EA]">
            <X className="h-4 w-4 text-[#636366]" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-3 pb-3">
          <p className="mb-2 px-1 text-[10px] text-[#8E8E93]">偏好仅影响本次 BOM 匹配结果</p>

          <section className="overflow-hidden rounded-xl bg-white">
            <button type="button" onClick={() => setPriceFirst(!priceFirst)} className="flex h-12 w-full items-center px-4 text-left active:bg-[#F2F2F7]">
              <div className="flex-1">
                <div className="text-[14px]">价格优先</div>
                <div className="text-[10px] text-[#8E8E93]">优先匹配价格更低的商品</div>
              </div>
              <span className={`relative h-7 w-12 rounded-full transition-colors ${priceFirst ? "bg-[#34C759]" : "bg-[#E5E5EA]"}`}>
                <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${priceFirst ? "translate-x-[22px]" : "translate-x-0.5"}`} />
              </span>
            </button>
          </section>

          <div className="mb-2 mt-3 px-1 text-[12px] text-[#8E8E93]">期望交期</div>
          <section className="rounded-xl bg-white p-3">
            <div className="grid grid-cols-4 gap-2">
            {deliveryOptions.map((item, index) => (
              <button
                key={item}
                type="button"
                onClick={() => setDelivery(item)}
                className={`flex h-9 items-center justify-center rounded-lg text-[11px] ${
                  delivery === item ? "bg-[#007AFF] font-semibold text-white" : "bg-[#F2F2F7] text-[#3C3C43]"
                }`}
              >
                {item}
              </button>
            ))}
            </div>
            <button type="button" className="mt-2 flex h-9 w-full items-center rounded-lg bg-[#F2F2F7] px-3 text-[12px] active:bg-[#E5E5EA]">
              <span className="flex-1 text-left">自定义交期</span>
              <span className="text-[12px] text-[#8E8E93]">输入天数</span>
              <ChevronRight className="ml-1 h-4 w-4 text-[#C7C7CC]" />
            </button>
          </section>

          <div className="mb-2 mt-3 px-1 text-[12px] text-[#8E8E93]">品牌偏好</div>
          <section className="rounded-xl bg-white p-3">
            <div className="grid grid-cols-2 gap-2">
            {brandOptions.map((item, index) => (
              <button
                key={item}
                type="button"
                onClick={() => setBrand(item)}
                className={`flex h-9 items-center justify-center rounded-lg text-[11px] ${
                  brand === item ? "bg-blue-50 font-semibold text-[#007AFF]" : "bg-[#F2F2F7] text-[#3C3C43]"
                }`}
              >
                {brand === item && <Check className="mr-1 h-3.5 w-3.5" />}
                {item}
              </button>
            ))}
            </div>
          </section>

          <div className="mb-2 mt-3 px-1 text-[12px] text-[#8E8E93]">指定品牌</div>
          <div className="rounded-xl bg-white px-4 py-1.5">
            <input
              value={customBrand}
              onChange={(event) => setCustomBrand(event.target.value)}
              className="h-9 w-full bg-transparent text-[14px] outline-none placeholder:text-[#C7C7CC]"
              placeholder="请输入品牌名称，可不填"
            />
          </div>
          <p className="mt-1.5 px-1 text-[10px] text-[#8E8E93]">优先级：原需求品牌 ＞ 指定品牌 ＞ 品牌偏好</p>
        </div>

        <footer className="shrink-0 border-t border-black/5 bg-white px-4 pb-6 pt-3">
          <button onClick={handleConfirm} className="h-12 w-full rounded-xl bg-[#007AFF] text-[15px] font-semibold text-white active:bg-[#0066D6]">
            确认并重新匹配
          </button>
        </footer>
      </div>
    </div>
  );
}
