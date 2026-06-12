import {
  ArrowRight,
  Boxes,
  ChevronRight,
  Clock3,
  FileSpreadsheet,
  PackageCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from "lucide-react";
import { useNavigate } from "react-router";

const records = [
  {
    id: "BOM260527003390",
    fileName: "BOM_Project_LCSC_2026.xlsx",
    createdAt: "2026-05-27 14:32",
    productCount: 26,
    matchedCount: 24,
    status: "已完成",
  },
  {
    id: "BOM260518001826",
    fileName: "MC-C1180A81-AVERA0BOM简化.xlsx",
    createdAt: "2026-05-18 10:16",
    productCount: 18,
    matchedCount: 17,
    status: "已完成",
  },
];

const features = [
  { icon: Upload, title: "随心上传", text: "支持表格、文档与图片" },
  { icon: Sparkles, title: "智能匹配", text: "自动识别型号与参数" },
  { icon: Boxes, title: "海量库存", text: "快速匹配现货商品" },
  { icon: SlidersHorizontal, title: "采购偏好", text: "按价格、交期、品牌处理" },
];

export default function BOMHomePage() {
  const navigate = useNavigate();

  return (
    <div className="h-full overflow-auto bg-[#F2F2F7] font-sans text-[#1C1C1E]">
      <section className="relative overflow-hidden bg-white px-4 pb-5 pt-5">
        <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-[#007AFF]/8" />
        <div className="absolute -right-2 top-20 h-24 w-24 rounded-full bg-[#34C759]/8" />

        <div className="relative">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#007AFF]">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#007AFF] text-white">
              <FileSpreadsheet className="h-4 w-4" />
            </span>
            AI BOM 配单
          </div>

          <h1 className="mt-4 max-w-[310px] text-[25px] font-bold leading-[1.2]">
            AI 智能配单，
            <br />
            让 BOM 采购更简单
          </h1>
          <p className="mt-2 max-w-[300px] text-[12px] leading-[1.6] text-[#636366]">
            上传 BOM，AI 助手为你完成物料识别与整单匹配，快速输出可采购清单。
          </p>

          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-2">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F0F7FF] text-[#007AFF]">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold">{title}</div>
                  <div className="mt-0.5 text-[10px] leading-[1.35] text-[#8E8E93]">{text}</div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/bom-upload")}
            className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#007AFF] text-[14px] font-semibold text-white shadow-[0_6px_16px_rgba(0,122,255,0.2)] active:scale-[0.99]"
          >
            开始 AI 配单
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="mt-2 text-center text-[10px] text-[#8E8E93]">前往 AI 小助手上传 BOM 文件或图片</p>
        </div>
      </section>

      <section className="px-3 pb-6 pt-4">
        <div className="mb-2.5 flex items-center justify-between px-1">
          <div>
            <h2 className="text-[15px] font-semibold">配单记录</h2>
            <p className="mt-0.5 text-[10px] text-[#8E8E93]">查看历史 BOM 的匹配结果</p>
          </div>
          <span className="text-[11px] text-[#8E8E93]">共 {records.length} 条</span>
        </div>

        <div className="space-y-2">
          {records.map((record) => (
            <button
              type="button"
              key={record.id}
              onClick={() =>
                navigate("/bom-results", {
                  state: { fileName: record.fileName, bomId: record.id },
                })
              }
              className="w-full rounded-xl border border-black/5 bg-white p-3 text-left active:bg-[#F7F7FA]"
            >
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#007AFF]">
                  <FileSpreadsheet className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-[13px] font-semibold">{record.fileName}</h3>
                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#C7C7CC]" />
                  </div>
                  <div className="mt-1 text-[10px] text-[#8E8E93]">{record.id}</div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3 border-t border-black/5 pt-2.5 text-[10px] text-[#636366]">
                <span className="flex items-center gap-1">
                  <Clock3 className="h-3 w-3 text-[#8E8E93]" />
                  {record.createdAt}
                </span>
                <span className="flex items-center gap-1">
                  <PackageCheck className="h-3 w-3 text-[#34C759]" />
                  {record.matchedCount}/{record.productCount} 项
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
