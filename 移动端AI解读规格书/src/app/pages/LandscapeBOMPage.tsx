import React, { useState } from "react";
import { 
  ChevronLeft, 
  ShoppingCart, 
  CheckCircle2,
  AlertTriangle,
  CircleX,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { motion } from "motion/react";

interface BOMItem {
  model: string;
  brand: string;
  category: string;
  package: string;
  price: string;
  stock: string;
  original: {
    model: string;
    params: string;
    package: string;
  };
  recommend_params: string;
  status: "已匹配" | "待确认" | "未匹配";
}

function normalizeBomStatus(item: Partial<BOMItem>): BOMItem["status"] {
  if (item.stock === "0" || item.model === "未找到匹配型号") {
    return "未匹配";
  }
  if (item.model === "SGM2019-3.3YN5G") {
    return "待确认";
  }
  return "已匹配";
}

export default function LandscapeBOMPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeStatus, setActiveStatus] = useState<"全部" | "已匹配" | "待确认" | "未匹配">("已匹配");
  const bomData: BOMItem[] = ((location.state?.data as Partial<BOMItem>[] | undefined)?.map((item) => ({
    category: item.category || (item.brand === "--" ? "--" : "电源芯片"),
    package: item.package || item.original?.package || "--",
    price: item.price || "--",
    stock: item.stock || "0",
    recommend_params: item.recommend_params || item.original?.params || "--",
    status: item.status || normalizeBomStatus(item),
    ...item,
  })) as BOMItem[] | undefined) || [
    {
      model: "TPS563201DDCR",
      brand: "TI (德州仪器)",
      category: "电源芯片",
      package: "SOT-23-6",
      price: "¥0.4625",
      stock: "32.7万+",
      original: {
        model: "SY8103ADC",
        params: "18V/3A Buck",
        package: "SOT-23-6"
      },
      recommend_params: "17V/3A Buck SOT-23-6",
      status: "已匹配"
    },
    {
      model: "RC0603FR-0710KL",
      brand: "Uniroyal (厚声)",
      category: "贴片电阻",
      package: "0603",
      price: "¥0.012",
      stock: "100万+",
      original: {
        model: "RC0603FR-0710KL",
        params: "10KΩ ±1% 1/10W",
        package: "0603"
      },
      recommend_params: "10KΩ ±1% 1/10W 0603",
      status: "待确认"
    },
    {
      model: "未找到匹配型号",
      brand: "--",
      category: "--",
      package: "--",
      price: "--",
      stock: "0",
      original: {
        model: "0603 0.1uF",
        params: "50V X7R",
        package: "0603"
      },
      recommend_params: "没有匹配到合适结果",
      status: "未匹配"
    }
  ];
  const allRows = [...bomData, ...bomData, ...bomData, ...bomData, ...bomData, ...bomData];
  const visibleRows = activeStatus === "全部" ? allRows : allRows.filter((item) => item.status === activeStatus);
  const statusTabs: Array<"已匹配" | "待确认" | "未匹配"> = ["已匹配", "待确认", "未匹配"];

  return (
    <div className="fixed inset-0 bg-black overflow-hidden flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white shadow-2xl overflow-hidden flex flex-col"
        style={{
          width: '96vw',
          height: '48vw',
          maxWidth: '920px',
          maxHeight: '460px',
          borderRadius: '48px',
          border: '14px solid #1a1a1a',
          boxShadow: '0 0 0 2px #333, 0 30px 80px rgba(0,0,0,0.8)',
        }}
      >
        <div className="absolute top-1/2 left-4 -translate-y-1/2 w-1.5 h-14 bg-[#222] rounded-full z-50 opacity-80" />
        
        <div className="flex flex-col h-full w-full bg-white pt-3">
          <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-10 shrink-0 z-20">
            <div className="flex items-center gap-6">
              <button 
                onClick={() => navigate(-1)}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 active:scale-90 transition-all border border-gray-100"
              >
                <ChevronLeft className="w-6 h-6 text-gray-800" />
              </button>
              <div className="inline-flex rounded-xl bg-gray-100 p-0.5 gap-0.5">
                {statusTabs.map((status) => {
                  const isActive = activeStatus === status;
                  return (
                    <button
                      key={status}
                      onClick={() => setActiveStatus(status)}
                      className={`h-7 px-3 rounded-lg text-[12px] font-black transition-all ${
                        isActive ? "bg-white text-[#0086E6] shadow-sm" : "text-gray-700"
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end leading-none mr-2">
                <span className="text-[10px] text-gray-600 font-bold mb-1 uppercase">合计：</span>
                <span className="text-[18px] font-black text-[#E60012]">¥ 1,432.50</span>
              </div>
              <button className="h-10 px-6 bg-[#0086E6] text-white rounded-xl text-[14px] font-black shadow-lg shadow-blue-100 active:scale-95 transition-all flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" /> 立即下单
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-hidden bg-gray-50/50 p-4">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm h-full overflow-x-auto overflow-y-auto">
              <table className="min-w-[760px] w-auto text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-gray-100 text-gray-900">
                    <th className="w-12 min-w-12 py-4 px-3 border-r border-gray-200">
                      <div className="flex items-center justify-center gap-2">
                        <input type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#0086E6] focus:ring-0" defaultChecked />
                        <span className="text-[10px] font-black italic uppercase text-gray-700">#</span>
                      </div>
                    </th>
                    <th className="w-[132px] min-w-[132px] py-4 px-3 text-[11px] font-black tracking-wide border-r border-gray-200 whitespace-nowrap">原型号/参数</th>
                    <th className="w-[72px] min-w-[72px] py-4 px-3 text-[11px] font-black tracking-wide border-r border-gray-200 text-center whitespace-nowrap">原封装</th>
                    <th className="w-[146px] min-w-[146px] py-4 px-3 text-[11px] font-black tracking-wide border-r border-gray-200 whitespace-nowrap">型号/参数</th>
                    <th className="w-[112px] min-w-[112px] py-4 px-3 text-[11px] font-black tracking-wide border-r border-gray-200 whitespace-nowrap">品牌/类目</th>
                    <th className="w-[68px] min-w-[68px] py-4 px-3 text-[11px] font-black tracking-wide border-r border-gray-200 text-center whitespace-nowrap">封装</th>
                    <th className="w-[76px] min-w-[76px] py-4 px-3 text-[11px] font-black tracking-wide border-r border-gray-200 text-right whitespace-nowrap">价格</th>
                    <th className="w-[76px] min-w-[76px] py-4 px-3 text-[11px] font-black tracking-wide border-r border-gray-200 whitespace-nowrap">库存</th>
                    <th className="w-[64px] min-w-[64px] py-4 px-3 text-[11px] font-black tracking-wide text-center whitespace-nowrap">匹配状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {visibleRows.map((item, idx) => (
                    <tr key={idx} className="active:bg-blue-50/40 transition-colors">
                      <td className="py-3 px-3 border-r border-gray-50 bg-gray-50/20">
                        <div className="flex items-center justify-center gap-2">
                          <input type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#0086E6] focus:ring-0" defaultChecked />
                          <span className="text-[11px] text-gray-600 font-mono font-bold">{idx + 1}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 border-r border-gray-50">
                        <div className="flex flex-col">
                          <span className="text-[12px] font-bold text-gray-900 break-words leading-[1.35]">{item.original.model}</span>
                          <span className="text-[10px] text-gray-700 mt-0.5 font-medium break-words leading-[1.35]">{item.original.params}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 border-r border-gray-50 text-center">
                        <span className="text-[11px] font-bold text-gray-700 whitespace-nowrap">{item.original.package}</span>
                      </td>
                      <td className="py-3 px-3 border-r border-gray-50">
                        <div className="flex flex-col">
                          <span className={`text-[12px] font-black break-words leading-[1.35] ${item.status === "未匹配" ? "text-gray-600" : "text-[#0086E6]"}`}>{item.model}</span>
                          <span className="text-[10px] text-gray-700 mt-0.5 font-medium break-words leading-[1.35]">{item.recommend_params}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 border-r border-gray-50">
                        <div className="flex flex-col">
                          <span className="text-[11px] text-gray-900 font-bold break-words leading-[1.35]">{item.brand}</span>
                          <span className="text-[10px] text-gray-700 font-medium mt-0.5 break-words leading-[1.35]">{item.category}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 border-r border-gray-50 text-center">
                        <span className="text-[11px] font-bold text-gray-700 whitespace-nowrap">{item.package}</span>
                      </td>
                      <td className="py-3 px-3 border-r border-gray-50 text-right">
                        <span className="text-[14px] font-black text-[#E60012] tracking-tighter">{item.price}</span>
                      </td>
                      <td className="py-3 px-3 border-r border-gray-50 text-[11px] font-bold text-gray-700">
                        {item.stock}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {item.status === "已匹配" ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-500 mx-auto" />
                        ) : item.status === "待确认" ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-orange-500 mx-auto" />
                        ) : (
                          <CircleX className="w-3.5 h-3.5 text-red-500 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
        </div>
      </motion.div>

      <div className="absolute bottom-8 flex flex-col items-center gap-3 opacity-30">
        <div className="w-12 h-1.5 bg-white/20 rounded-full" />
        <span className="text-white text-[10px] font-black uppercase tracking-[0.4em]">Simulator: Professional Landscape Mode</span>
      </div>
    </div>
  );
}
