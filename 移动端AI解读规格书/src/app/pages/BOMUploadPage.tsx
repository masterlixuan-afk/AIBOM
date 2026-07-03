import { ArrowRight, Camera, ChevronLeft, FileSpreadsheet, FileUp, Images, MessageCircle, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";

const uploadSources = [
  {
    label: "手机文件",
    description: "从本机选择表格或文档",
    icon: FileUp,
    color: "bg-blue-50 text-[#007AFF]",
    fileName: "BOM_Project_LCSC_2026.xlsx",
  },
  {
    label: "微信文件",
    description: "选择微信中的 BOM 文件",
    icon: MessageCircle,
    color: "bg-green-50 text-[#22A447]",
    fileName: "微信文件_BOM清单.xlsx",
  },
  {
    label: "拍摄",
    description: "拍摄纸质 BOM 清单",
    icon: Camera,
    color: "bg-orange-50 text-[#FF9500]",
    fileName: "BOM拍摄图片.jpg",
  },
  {
    label: "相册图片",
    description: "从相册选择清单图片",
    icon: Images,
    color: "bg-purple-50 text-[#AF52DE]",
    fileName: "BOM清单图片.png",
  },
];

export default function BOMUploadPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const defaultSource = (location.state as { defaultSource?: string } | null)?.defaultSource;
  const [selectedSource, setSelectedSource] = useState<(typeof uploadSources)[number] | null>(
    () => uploadSources.find((source) => source.label === defaultSource) ?? null
  );
  const [manualInput, setManualInput] = useState("");

  return (
    <div className="flex h-full flex-col bg-[#F2F2F7] font-sans text-[#1C1C1E]">
      <header className="flex h-12 shrink-0 items-center border-b border-black/5 bg-white px-3">
        <button type="button" onClick={() => navigate(-1)} className="flex h-9 w-9 items-center justify-center rounded-full active:bg-gray-100">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="flex-1 pr-9 text-center text-[16px] font-semibold">上传 BOM</h1>
      </header>

      <main className="flex-1 overflow-auto px-4 pb-5 pt-3">
        <div className="text-center">
          <h2 className="text-[17px] font-bold">选择 BOM 文件来源</h2>
          <p className="mt-0.5 text-[10px] text-[#6E6E73]">上传后将由 AI 助手识别并完成智能配单</p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {uploadSources.map((source) => {
            const Icon = source.icon;
            const selected = selectedSource?.label === source.label;
            return (
              <button
                key={source.label}
                type="button"
                onClick={() => {
                  if (source.label === "微信文件") {
                    navigate("/bom-wechat-upload");
                    return;
                  }
                  setSelectedSource(source);
                }}
                className={`rounded-xl border bg-white p-3 text-left transition active:scale-[0.98] ${
                  selected ? "border-[#007AFF] ring-2 ring-[#007AFF]/10" : "border-black/5"
                }`}
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${source.color}`}>
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div className="mt-2 text-[13px] font-semibold">{source.label}</div>
                <div className="mt-0.5 text-[10px] leading-4 text-[#636366]">{source.description}</div>
              </button>
            );
          })}
        </div>

        {selectedSource && (
          <div className="mt-4 rounded-2xl border border-[#007AFF]/15 bg-white p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#007AFF]">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-semibold">{selectedSource.fileName}</div>
                <div className="mt-0.5 text-[10px] text-[#8E8E93]">已选择，可开始识别</div>
              </div>
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#34C759]" />
            </div>
          </div>
        )}

        <div className="mt-4 rounded-xl bg-white/70 px-3 py-2.5 text-[10px] leading-5 text-[#8E8E93]">
          支持 XLS、XLSX、CSV、JPG、PNG、JPEG 等格式，单个文件最大不超过 10M
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-px flex-1 bg-black/5" />
            <span className="text-[11px] font-semibold text-[#3C3C43]">或手动输入物料</span>
            <span className="h-px flex-1 bg-black/5" />
          </div>
          <textarea
            value={manualInput}
            onChange={(event) => {
              setManualInput(event.target.value);
              if (event.target.value.trim()) setSelectedSource(null);
            }}
            placeholder={`请输入型号/封装/用量等信息进行匹配\n\n例如：\nSMT32F103C8T6  TQFP48  50pcs\n1uF/16V  0603  100pcs`}
            className="h-36 w-full resize-none rounded-2xl border border-[#C7C7CC] bg-white p-3 text-[12px] leading-5 text-[#1C1C1E] outline-none placeholder:text-[#6E6E73] focus:border-[#007AFF]"
          />
        </div>
      </main>

      <footer className="shrink-0 border-t border-black/5 bg-white px-4 pb-6 pt-3">
        <button
          type="button"
          disabled={!selectedSource && !manualInput.trim()}
          onClick={() =>
            navigate("/chat", {
              state: {
                bomUploadMessage: selectedSource
                  ? `已上传 BOM 文件：${selectedSource.fileName} BOM匹配`
                  : `${manualInput.trim()} BOM匹配`,
              },
            })
          }
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#007AFF] text-[14px] font-semibold text-white disabled:bg-[#C7C7CC]"
        >
          开始 AI 配单
          <ArrowRight className="h-4 w-4" />
        </button>
      </footer>
    </div>
  );
}
