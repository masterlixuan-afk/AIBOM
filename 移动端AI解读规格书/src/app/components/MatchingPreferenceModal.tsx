import { Search, X } from "lucide-react";

interface MatchingPreferenceModalProps {
  onClose: () => void;
}

export function MatchingPreferenceModal({ onClose }: MatchingPreferenceModalProps) {
  return (
    <div className="fixed inset-0 z-[220] bg-black/35 backdrop-blur-[2px] flex items-center justify-center p-4">
      <button aria-label="关闭" className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-[360px] max-h-[78vh] overflow-hidden rounded-[28px] bg-white border border-gray-100 shadow-[0_24px_60px_rgba(15,23,42,0.22)] flex flex-col">
        <header className="h-14 shrink-0 flex items-center justify-between px-4 bg-white border-b border-gray-100">
          <div>
            <h2 className="text-[16px] font-black text-gray-950">匹配偏好设置</h2>
            <p className="text-[11px] text-gray-400 mt-0.5">用于本次 BOM 智能匹配</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 active:bg-gray-200">
            <X className="w-4 h-4 text-gray-700" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F8FA]">
          <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_6px_18px_rgba(15,23,42,0.04)]">
            <div className="text-[14px] font-black text-gray-950 mb-3">价格偏好</div>
            <label className="h-10 px-4 rounded-xl border border-gray-200 bg-gray-50 inline-flex items-center gap-2 text-[13px] font-medium text-gray-700">
              <input type="checkbox" className="w-4 h-4 accent-[#0086E6]" />
              价格最优
            </label>
          </section>

          <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_6px_18px_rgba(15,23,42,0.04)]">
            <div className="text-[14px] font-black text-gray-950 mb-3">交期偏好</div>
            <div className="grid grid-cols-2 gap-2">
              {["1天内", "4天内", "7天内", "10天内"].map((item) => (
                <label key={item} className="h-10 rounded-xl border border-gray-200 bg-gray-50 px-3 inline-flex items-center gap-2 text-[13px] font-medium text-gray-700">
                  <input type="radio" name="delivery" className="w-4 h-4 accent-[#0086E6]" />
                  {item}
                </label>
              ))}
            </div>
            <label className="mt-2 h-10 rounded-xl border border-gray-200 bg-gray-50 px-3 flex items-center gap-2 text-[13px] font-medium text-gray-700">
              <input type="radio" name="delivery" className="w-4 h-4 accent-[#0086E6]" />
              自定义
              <input className="min-w-0 flex-1 h-8 bg-transparent px-1 text-[13px] outline-none placeholder:text-gray-400" placeholder="请输入" />
              天内
            </label>
          </section>

          <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_6px_18px_rgba(15,23,42,0.04)]">
            <div className="text-[14px] font-black text-gray-950 mb-3">品牌偏好</div>
            <div className="space-y-2">
              {["国产（内地）品牌", "国产（台系）品牌", "国际品牌"].map((item) => (
                <label key={item} className="h-10 rounded-xl border border-gray-200 bg-gray-50 px-3 flex items-center gap-2 text-[13px] font-medium text-gray-700">
                  <input type="checkbox" className="w-4 h-4 accent-[#0086E6]" />
                  {item}
                </label>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-[0_6px_18px_rgba(15,23,42,0.04)]">
            <div className="text-[14px] font-black text-gray-950 mb-1">指定品牌</div>
            <p className="text-[11px] leading-[1.6] text-gray-500 mb-3">
              对当前 BOM 中所有明细都生效，品牌匹配优先级：原需求品牌 &gt; 指定品牌 &gt; 品牌偏好。
            </p>
            <div className="h-11 rounded-xl border border-gray-200 flex items-center px-3 bg-gray-50 focus-within:border-[#0086E6] focus-within:bg-white">
              <input className="flex-1 bg-transparent outline-none text-[13px] placeholder:text-gray-400" placeholder="请输入或搜索品牌" />
              <Search className="w-4 h-4 text-gray-500" />
            </div>
          </section>
        </div>

        <footer className="shrink-0 p-3 border-t border-gray-100 bg-white flex gap-3">
          <button onClick={onClose} className="flex-1 h-11 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-700 bg-white">
            取消
          </button>
          <button onClick={onClose} className="flex-1 h-11 rounded-xl bg-[#0086E6] text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(0,134,230,0.22)]">
            保存偏好
          </button>
        </footer>
      </div>
    </div>
  );
}
