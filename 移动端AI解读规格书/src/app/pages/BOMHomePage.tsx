import {
  ArrowRight,
  Boxes,
  Camera,
  ChevronRight,
  Clock3,
  FileSpreadsheet,
  FolderOpen,
  Images,
  MessageCircle,
  PackageCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useNavigate } from "react-router";

const records = [
  {
    id: "BOM260527003390",
    fileName: "BOM_Project_LCSC_2026.xlsx",
    createdAt: "2026-05-27 14:32",
    productCount: 26,
    matchedCount: 24,
    status: "已完成",
    dealOrders: ["SO260527008891", "SO260528001406"],
  },
  {
    id: "BOM260518001826",
    fileName: "MC-C1180A81-AVERA0BOM简化.xlsx",
    createdAt: "2026-05-18 10:16",
    productCount: 18,
    matchedCount: 17,
    status: "已完成",
    dealOrders: ["SO260518003277"],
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
  const [orderDialog, setOrderDialog] = useState<{ fileName: string; orders: string[] } | null>(null);
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const [manualInput, setManualInput] = useState("");

  return (
    <div className="relative h-full overflow-hidden bg-[#F2F2F7] font-sans text-[#1C1C1E]">
      <div className="h-full overflow-auto pb-4">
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
            onClick={() => setShowUploadMenu((visible) => !visible)}
            className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#007AFF] text-[14px] font-semibold text-white shadow-[0_6px_16px_rgba(0,122,255,0.2)] active:scale-[0.99]"
          >
            上传BOM文件/图片
          </button>

          <div className="mt-3">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-px flex-1 bg-black/5" />
              <span className="text-[11px] font-semibold text-[#3C3C43]">或手动输入物料</span>
              <span className="h-px flex-1 bg-black/5" />
            </div>
            <div className="relative">
              <textarea
                value={manualInput}
                onChange={(event) => setManualInput(event.target.value)}
                placeholder={`请输入型号/封装/用量等信息进行匹配\n\n例如：\nSMT32F103C8T6  TQFP48  50pcs\n1uF/16V  0603  100pcs`}
                className="h-28 w-full resize-none rounded-2xl border border-[#C7C7CC] bg-white p-3 pb-11 text-[12px] leading-5 text-[#1C1C1E] outline-none placeholder:text-[#6E6E73] focus:border-[#007AFF]"
              />
              <button
                type="button"
                disabled={!manualInput.trim()}
                onClick={() => navigate("/chat", { state: { bomUploadMessage: `${manualInput.trim()} BOM匹配` } })}
                className="absolute bottom-3 right-3 flex h-6 items-center justify-center rounded-full bg-[#007AFF] px-2.5 text-[11px] font-semibold text-white disabled:bg-[#C7C7CC]"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="px-3 pb-6 pt-4">
        <div className="mb-2.5 flex items-center justify-between px-1 [&>span]:hidden">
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

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-black/5 pt-2.5 text-[10px] text-[#636366]">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Clock3 className="h-3 w-3 text-[#8E8E93]" />
                    {record.createdAt}
                  </span>
                  <span className="hidden">
                    <PackageCheck className="h-3 w-3 text-[#34C759]" />
                    {record.matchedCount}/{record.productCount} 项
                  </span>
                </div>
                <div className="shrink-0" onClick={(event) => event.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setOrderDialog({ fileName: record.fileName, orders: record.dealOrders })}
                    className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#8E8E93]"
                  >
                    {record.dealOrders[0]}
                    <ChevronRight className="h-3 w-3 text-[#C7C7CC]" />
                  </button>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
      </div>

      <AnimatePresence>
        {showUploadMenu && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 124, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute bottom-0 left-0 right-0 z-40 overflow-hidden border-t border-black/5 bg-white px-4 pt-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]"
          >
            <div className="grid h-[100px] grid-cols-4 gap-2">
              {[
                { label: "微信文件", icon: MessageCircle, color: "bg-green-50 text-green-600", action: () => navigate("/bom-wechat-upload") },
                { label: "本地文件", icon: FolderOpen, color: "bg-orange-50 text-orange-500", action: () => navigate("/chat", { state: { bomUploadMessage: "已从手机本地选择 BOM 文件：Project_BOM_List.xlsx BOM匹配" } }) },
                { label: "拍摄", icon: Camera, color: "bg-blue-50 text-blue-500", action: () => navigate("/chat", { state: { bomUploadMessage: "已拍摄 BOM 图片：BOM_Photo.jpg BOM匹配" } }) },
                { label: "相册", icon: Images, color: "bg-purple-50 text-purple-500", action: () => navigate("/chat", { state: { bomUploadMessage: "已从相册选择 BOM 图片：BOM_Image.jpg BOM匹配" } }) },
              ].map(({ label, icon: Icon, color, action }) => (
                <button
                  key={label}
                  type="button"
                  onClick={action}
                  className="flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl bg-gray-50 px-1 active:bg-gray-100"
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="whitespace-nowrap text-[11px] font-medium text-gray-700">{label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {orderDialog && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/35">
          <button className="absolute inset-0" onClick={() => setOrderDialog(null)} aria-label="关闭成交订单" />
          <div className="relative min-h-[33%] w-full rounded-t-[24px] bg-white p-4 pb-7 shadow-[0_-10px_30px_rgba(15,23,42,0.14)]">
            <div className="mb-2">
              <h3 className="text-[14px] font-semibold text-[#1C1C1E]">成交订单</h3>
              <p className="mt-0.5 truncate text-[10px] text-[#8E8E93]">{orderDialog.fileName}</p>
            </div>
            <div className="divide-y divide-black/5">
              {orderDialog.orders.map((order) => (
                <button
                  key={order}
                  type="button"
                  className="flex h-10 w-full items-center justify-between text-left text-[13px] font-semibold text-[#1C1C1E]"
                >
                  {order}
                  <ChevronRight className="h-4 w-4 text-[#C7C7CC]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
