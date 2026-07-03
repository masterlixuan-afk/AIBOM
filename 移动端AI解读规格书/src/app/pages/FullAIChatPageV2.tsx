import React, { useState, useRef, useEffect } from "react";
import {
  ChevronLeft,
  Keyboard,
  Mic,
  PlusCircle,
  X,
  Send,
  MoreHorizontal,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MessageBubble } from "../components/MessageBubble";
import { useNavigate } from "react-router";

interface Message {
  id: string;
  type: "ai" | "user";
  content: string;
  preferences?: string[];
  recommendations?: {
    model: string;
    brand: string;
    price: string;
    stock: string;
    img: string;
    original?: {
      model: string;
      params: string;
      package: string;
    }
  }[];
}

function extractPreferenceIntent(text: string) {
  const normalized = text.trim().toLowerCase();
  const items: string[] = [];

  if (
    normalized.includes("低价") ||
    normalized.includes("便宜") ||
    normalized.includes("价格低") ||
    normalized.includes("价格优先") ||
    normalized.includes("最低价") ||
    normalized.includes("太贵") ||
    normalized.includes("贵了")
  ) {
    items.push("价格优先");
  }

  if (
    normalized.includes("现货") ||
    normalized.includes("不要订货") ||
    normalized.includes("别订货") ||
    normalized.includes("不接受订货") ||
    normalized.includes("不要代购") ||
    normalized.includes("别代购") ||
    normalized.includes("不接受代购") ||
    normalized.includes("不要海外代购") ||
    normalized.includes("发货快") ||
    normalized.includes("快一点") ||
    normalized.includes("尽快发货")
  ) {
    items.push("交期为1天");
  }

  const brandOptions = [
    { label: "国产", keywords: ["不要国外", "不要国际", "不要进口", "不要国外的牌子", "不要国外牌子"] },
    { label: "国产", keywords: ["国产", "国货", "内地品牌", "大陆品牌"] },
    { label: "台产", keywords: ["台产", "台系", "台湾品牌"] },
    { label: "国际", keywords: ["国际", "进口", "国外品牌", "海外品牌"] },
  ];

  let matchedBrand: { label: string; index: number } | null = null;
  for (const option of brandOptions) {
    for (const keyword of option.keywords) {
      const index = text.indexOf(keyword);
      if (index !== -1 && (!matchedBrand || index < matchedBrand.index)) {
        matchedBrand = { label: option.label, index };
      }
    }
  }

  if (matchedBrand) {
    items.push(`品牌为${matchedBrand.label}`);
  }

  return items;
}

export const FullAIChatPageV2 = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showFullTable, setShowFullTable] = useState<{show: boolean, data?: Message['recommendations']}>({show: false});
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const startY = useRef<number>(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pendingResponseRef = useRef<number | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = (text: string) => {
    if (!text.trim() || pendingResponseRef.current !== null) return;
    const hasBomRecommendations = messages.some((message) => Boolean(message.recommendations?.length));
    const userMsg: Message = {
      id: Date.now().toString(),
      type: "user",
      content: text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    // Mock AI response
    pendingResponseRef.current = window.setTimeout(() => {
      let aiMsg: Message;
      const isBomRequest = text.toLowerCase().includes("bom");
      const extractedPreferences = hasBomRecommendations ? extractPreferenceIntent(text) : [];

      if (extractedPreferences.length > 0) {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          preferences: extractedPreferences,
          content: `已收到您的要求，你是希望按照：\n${extractedPreferences.map((item, index) => `${index + 1}. ${item}`).join("\n")}\n这${extractedPreferences.length}个要求来重新匹配对吗？`,
        };
      } else if (text.includes("BOM匹配")) {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: "为您完成 BOM 智能配单。本次识别结果如下：\n✅ 完全匹配 24 行\n⚠️ 待确认 1 行\n❌ 无法匹配 1 行\n您可以点击下方表格查看详情，或进入全屏工作台进行深度核对。",
          recommendations: [
            {
              model: "TPS563201DDCR",
              brand: "TI (德州仪器)",
              price: "¥0.4625",
              stock: "32.7万",
              img: "https://images.unsplash.com/photo-1591405351990-4726e33df58d?q=80&w=200&auto=format&fit=crop",
              original: {
                model: "SY8103ADC",
                params: "18V/3A Buck",
                package: "SOT-23-6"
              }
            },
            {
              model: "C12345",
              brand: "Uniroyal (厚声)",
              price: "¥0.012",
              stock: "100万",
              img: "https://images.unsplash.com/photo-1591488320449-011701bb6704?q=80&w=200&auto=format&fit=crop",
              original: {
                model: "RC0603FR-0710KL",
                params: "10KΩ ±1% 1/10W",
                package: "0603"
              }
            },
            {
              model: "未找到匹配型号",
              brand: "--",
              price: "--",
              stock: "0",
              img: "",
              original: {
                model: "CUSTOM-IC-99",
                params: "Special logic controller",
                package: "BGA-144"
              }
            },
            {
              model: "SGM2019-3.3YN5G",
              brand: "SGMICRO (圣邦微)",
              price: "¥0.1842",
              stock: "4.2万",
              img: "https://images.unsplash.com/photo-1591405351990-4726e33df58d?q=80&w=200&auto=format&fit=crop",
              original: {
                model: "SGM2019-ADJ",
                params: "LDO 300mA",
                package: "SOT-23-5"
              }
            }
          ]
        };
      } else if (isBomRequest) {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: "您好，如需处理 BOM 清单，请点击底部左侧按钮上传 BOM 文件或者图片哦~",
        };
      } else if (false) {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: "为您完成 BOM 智能配单。本次识别结果如下：\n✅ 完全匹配 24 行\n⚠️ 待确认 1 行\n❌ 无法匹配 1 行\n您可以点击下方表格查看详情，或进入全屏工作台进行深度核对。",
          recommendations: [
            {
              model: "TPS563201DDCR",
              brand: "TI (德州仪器)",
              price: "¥0.4625",
              stock: "32.7万+",
              img: "https://images.unsplash.com/photo-1591405351990-4726e33df58d?q=80&w=200&auto=format&fit=crop",
              original: {
                model: "SY8103ADC",
                params: "18V/3A Buck",
                package: "SOT-23-6"
              }
            },
            {
              model: "C12345",
              brand: "Uniroyal (厚声)",
              price: "¥0.012",
              stock: "100万+",
              img: "https://images.unsplash.com/photo-1591488320449-011701bb6704?q=80&w=200&auto=format&fit=crop",
              original: {
                model: "RC0603FR-0710KL",
                params: "10KΩ ±1% 1/10W",
                package: "0603"
              }
            },
            {
              model: "未找到匹配型号",
              brand: "--",
              price: "--",
              stock: "0",
              img: "",
              original: {
                model: "CUSTOM-IC-99",
                params: "Special logic controller",
                package: "BGA-144"
              }
            },
            {
              model: "SGM2019-3.3YN5G",
              brand: "SGMICRO (圣邦微)",
              price: "¥0.1842",
              stock: "4.2万+",
              img: "https://images.unsplash.com/photo-1591405351990-4726e33df58d?q=80&w=200&auto=format&fit=crop",
              original: {
                model: "SGM2019-ADJ",
                params: "LDO 300mA",
                package: "SOT-23-5"
              }
            }
          ]
        };
      } else {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `针对您提到的需求，我已经为您匹配到了最合适的元器件。该芯片具备 ${
            text.includes("3A") ? "3A 输出能力" : "高效能电源管理"
          }，适用于工业级环境，输入电压支持 4.5V-17V，是目前立创商城的热销型号。`,
          recommendations: text.includes("替代") || text.includes("选型") ? [
            {
              model: "TPS563201DDCR",
              brand: "TI (德州仪器)",
              price: "¥0.4625",
              stock: "32.7万+",
              img: "https://images.unsplash.com/photo-1591405351990-4726e33df58d?q=80&w=200&auto=format&fit=crop"
            }
          ] : undefined
        };
      }
      setMessages((prev) => [...prev, aiMsg]);
      setIsLoading(false);
      pendingResponseRef.current = null;
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (pendingResponseRef.current !== null) {
        window.clearTimeout(pendingResponseRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#F5F5F5] font-sans relative">
      {/* Header */}
      <header className="bg-white h-12 flex items-center px-4 shrink-0 border-b border-gray-100 z-10">
        <button onClick={() => navigate(-1)} className="p-1 -ml-1">
          <ChevronLeft className="w-6 h-6 text-[#333]" />
        </button>
        <h1 className="flex-1 text-center text-[16px] font-bold text-[#333]">
          AI智能助手
        </h1>
        <button className="p-1">
          <MoreHorizontal className="w-6 h-6 text-[#333]" />
        </button>
      </header>

      {/* Message List */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar pb-32"
      >
        {messages.length === 0 ? (
          <div className="pt-8 flex flex-col items-center">
            <div className="w-16 h-16 bg-gradient-to-tr from-[#0086E6] to-[#00A3FF] rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-100">
              <div className="w-8 h-8 text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </div>
            </div>
            
            <h2 className="text-[20px] font-bold text-[#333] mb-2 text-center px-8 leading-tight">
              立创商城 AI 智能助手 V2
            </h2>
            <p className="text-[14px] text-gray-500 mb-10 text-center px-10">
              全新架构，为您提供更精准的元器件分析
            </p>

            <div className="w-full space-y-6">
              <section>
                <h3 className="text-[12px] font-bold text-gray-400 uppercase tracking-wider mb-3 px-2">常用功能</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: "🔍", title: "精准搜样", desc: "快速定位型号" },
                    { icon: "🔄", title: "替代方案", desc: "匹配兼容料" },
                    { icon: "⚡", title: "BOM配单", desc: "智能解析清单" },
                    { icon: "📋", title: "批量选型", desc: "多参数比对" },
                  ].map((item, i) => (
                    <div key={i} className="bg-white p-3 rounded-xl border border-gray-100 flex flex-col gap-1 shadow-sm active:bg-gray-50 transition-colors" onClick={() => handleSend(item.title)}>
                      <span className="text-xl">{item.icon}</span>
                      <span className="text-[13px] font-bold text-[#333]">{item.title}</span>
                      <span className="text-[11px] text-gray-400">{item.desc}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="flex flex-col">
              {msg.type === "ai" && msg.recommendations ? (
                <div className="mt-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                  {/* 头部：回复文案 + 状态统计 */}
                  <div className="p-4 bg-white">
                    <div className="text-[14px] text-gray-800 leading-[1.45] mb-2 whitespace-pre-wrap">
                      {msg.content}
                    </div>
                    <div className="flex items-center justify-between py-2 px-3 bg-blue-50/50 rounded-xl border border-blue-100/30">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-4 bg-[#0086E6] rounded-full"></div>
                        <span className="text-[12px] font-bold text-gray-700">BOM 智能配单清单</span>
                      </div>
                    </div>
                  </div>

                  {/* 滚动卡片组 */}
                  <div className="divide-y divide-gray-50 max-h-[60vh] overflow-y-auto no-scrollbar border-t border-gray-50">
                    {msg.recommendations.map((item, idx) => (
                      <div key={idx} className="p-4 hover:bg-gray-50/50 transition-colors relative">
                        {/* 顶部左侧微型索引 */}
                        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 opacity-30">
                          <div className="w-1 h-3 bg-gray-400 rounded-full"></div>
                          <span className="text-[10px] font-mono font-bold text-gray-600">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <div className="flex gap-3">
                          {/* 右侧：详细对比 */}
                          <div className="flex-1 min-w-0">
                            {/* 第一行：原始需求信息 */}
                            <div className="mb-2">
                              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                                <span className="text-[10px] font-bold tracking-tighter">原始需求</span>
                                <div className="h-px flex-1 bg-gray-100"></div>
                              </div>
                              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                                <div className="col-span-2 flex justify-between">
                                  <span className="text-[13px] font-bold text-gray-700 truncate">{item.original?.model}</span>
                                  <span className="text-[11px] text-gray-500 font-medium">{item.original?.brand || "不限品牌"}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-[10px] text-gray-400">封装:</span>
                                  <span className="text-[10px] text-gray-600 font-medium truncate">{item.original?.package}</span>
                                </div>
                                <div className="flex items-center gap-1 justify-end">
                                  <span className="text-[10px] text-gray-400">参数:</span>
                                  <span className="text-[10px] text-gray-600 font-medium truncate">{item.original?.params}</span>
                                </div>
                              </div>
                            </div>

                            {/* 第二行：AI 匹配结果信息 */}
                            <div className="bg-blue-50/50 rounded-xl p-2.5 border border-blue-100/30 relative overflow-hidden">
                              <div className="flex items-center gap-1.5 text-[#0086E6] mb-1.5">
                                <span className="text-[10px] font-bold tracking-tighter">AI 匹配</span>
                                <div className="h-px flex-1 bg-blue-100/50"></div>
                              </div>
                              
                              <div className="flex justify-between items-start mb-1">
                                <h4 className="text-[14px] font-black text-[#0086E6] truncate pr-16">{item.model}</h4>
                                <div className="shrink-0 text-right">
                                  <span className="text-[14px] font-black text-[#E60012]">{item.price}</span>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-1.5">
                                {item.brand && (
                                  <div className="flex items-center gap-1">
                                    <span className="text-[10px] text-gray-400">品牌:</span>
                                    <span className="text-[11px] text-gray-700 font-bold truncate">{item.brand}</span>
                                  </div>
                                )}
                                <div className="flex items-center gap-1 justify-end">
                                  <span className="text-[10px] text-gray-400">库存:</span>
                                  <span className="text-[11px] text-gray-900 font-bold truncate">{item.stock}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-[10px] text-gray-400">封装:</span>
                                  <span className="text-[11px] text-gray-700 font-medium truncate">{item.original?.package}</span>
                                </div>
                                <div className="flex items-center gap-1 justify-end">
                                  <span className="text-[10px] text-gray-400">参数:</span>
                                  <span className="text-[11px] text-gray-700 font-medium truncate">{item.original?.params}</span>
                                </div>
                              </div>

                              {/* 状态图标 */}
                              <div className="absolute top-2 right-2 flex items-center gap-1">
                                {item.model === "未找到匹配型号" ? (
                                  <div className="flex items-center justify-center w-6 h-6 bg-red-50 text-red-600 rounded-lg border border-red-100 shadow-sm">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-4 h-4"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                                  </div>
                                ) : item.model === "SGM2019-3.3YN5G" ? (
                                  <div className="flex items-center justify-center w-6 h-6 bg-orange-50 text-orange-600 rounded-lg border border-orange-100 shadow-sm">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-4 h-4"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-center w-6 h-6 bg-green-50 text-green-600 rounded-lg border border-green-100 shadow-sm">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-4 h-4"><polyline points="20 6 9 17 4 12"/></svg>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {/* 第三行：仅展示库存，移除规格书和购物车按钮 */}
                            <div className="mt-2 px-1">
                              <span className="text-[11px] text-gray-400 font-medium">库存: <span className="text-gray-900">{item.stock}</span></span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 底部：操作区域 */}
                  <div className="p-3 bg-gray-50/80 border-t border-gray-100 flex justify-center">
                    <button 
                      onClick={() => navigate("/bom-results", { state: { data: msg.recommendations, fileName: "BOM_Consolidated_V2.xlsx" } })}
                      className="w-full h-10 bg-white border border-gray-200 text-gray-700 rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 active:bg-gray-100 transition-colors shadow-sm"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
                      进入全屏核对工作台
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <MessageBubble type={msg.type} content={msg.content} />
                  {msg.recommendations && (
                    <div className="mt-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                      {/* ... existing recommendations block ... */}
                    </div>
                  )}
                </>
              )}
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white px-4 py-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-2">
              <div className="flex gap-1">
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="w-1.5 h-1.5 bg-[#0086E6] rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                  className="w-1.5 h-1.5 bg-[#0086E6] rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                  className="w-1.5 h-1.5 bg-[#0086E6] rounded-full"
                />
              </div>
              <span className="text-gray-400 text-[13px]">AI 正在生成建议...</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Input Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-3 pb-8 z-50">
        <AnimatePresence>
          {showUploadMenu && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute bottom-full left-3 mb-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 flex flex-col gap-1 z-[60] min-w-[140px]"
            >
              <button 
                onClick={() => {
                  setShowUploadMenu(false);
                  handleSend("已选择图片文件：PCBA_Layout.jpg");
                }}
                className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 rounded-xl transition-colors w-full text-left"
              >
                <div className="w-8 h-8 bg-blue-50 text-blue-500 rounded-lg flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                </div>
                <span className="text-[14px] text-gray-700 font-medium">照片/图片</span>
              </button>
              <div className="h-px bg-gray-50 mx-2" />
              <button 
                onClick={() => {
                  setShowUploadMenu(false);
                  handleSend("Project_BOM_List.xlsx BOM匹配");
                }}
                className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 rounded-xl transition-colors w-full text-left"
              >
                <div className="w-8 h-8 bg-orange-50 text-orange-500 rounded-lg flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <span className="text-[14px] text-gray-700 font-medium">BOM 文件</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowUploadMenu(!showUploadMenu)}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90 ${showUploadMenu ? 'bg-blue-50 text-[#0086E6]' : 'bg-gray-50 text-gray-400'}`}
          >
            <PlusCircle className="w-5 h-5" />
          </button>

          <div className="flex-1 bg-gray-100 h-11 rounded-full px-4 flex items-center">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend(inputText)}
              placeholder="问问 AI 搜样、配单、找替代..."
              className="w-full bg-transparent border-none outline-none text-[14px] text-gray-800 placeholder:text-gray-400"
            />
          </div>

          <button
            onClick={() => handleSend(inputText)}
            disabled={!inputText.trim()}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              inputText.trim() ? "bg-[#0086E6] text-white shadow-md shadow-blue-100" : "bg-gray-100 text-gray-300"
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
