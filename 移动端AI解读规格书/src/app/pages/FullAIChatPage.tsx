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
  Camera,
  Images,
  MessageCircle,
  FolderOpen,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MessageBubble } from "../components/MessageBubble";
import { MatchingPreferenceModal } from "../components/MatchingPreferenceModal";
import { useLocation, useNavigate } from "react-router";

interface Message {
  id: string;
  type: "ai" | "user";
  content: string;
  attachment?: {
    type: "image";
    name: string;
    url: string;
  };
  preferences?: string[];
  hidePreferenceInfo?: boolean;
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

type UploadParseState = {
  status: "checking" | "success" | "failed";
  fileName: string;
  kind: "file" | "image";
} | null;

const bomMatchSummary = "本次识别结果如下：\n\n共识别 26 行\n完全匹配 24 行：现货 18 行、订货 4 行、海外代购 2 行，最长交期 15个工作日\n待确认 1 行\n无法匹配 1 行\n合计金额 ¥1,069.00\n整单交期 15个工作日\n\n您可以点击下方表格查看详情，或进入全屏工作台进行深度核对。";

const bomRecommendations: NonNullable<Message["recommendations"]> = [
  {
    model: "SY8103ADC",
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
    model: "RC0603FR-0710KL",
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
    model: "SGM2019-ADJ",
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
];

function buildPreferenceMatchMessage(preferences: string[]) {
  return `本次将按照以下匹配逻辑重新匹配：${preferences.join("、")}。\n\n${bomMatchSummary}`;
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
    normalized.includes("小于7天") ||
    normalized.includes("7天内") ||
    normalized.includes("交期小于7") ||
    normalized.includes("交期少于7")
  ) {
    items.push("交期小于7天");
  } else if (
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
    items.push("交期优先");
  }

  const brandOptions = [
    { label: "国产", keywords: ["不要国外", "不要国际", "不要进口", "不要国外的牌子", "不要国外品牌"] },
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

const quickPreferenceCommands = [
  "改为低价优先",
  "只要国产品牌",
  "交期小于7天",
];

const bomProcessingSteps = [
  "解析文件内容",
  "识别BOM字段与物料需求",
  "查询库存、价格和交期",
  "生成匹配结果",
];

export const FullAIChatPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const uploadHandled = useRef(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showFullTable, setShowFullTable] = useState<{show: boolean, data?: Message['recommendations']}>({show: false});
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const [showPreferenceModal, setShowPreferenceModal] = useState(false);
  const [loadingText, setLoadingText] = useState("AI 正在生成建议...");
  const [bomProcessingStep, setBomProcessingStep] = useState<number | null>(null);
  const [uploadParseState, setUploadParseState] = useState<UploadParseState>(null);
  const [uploadParseAlert, setUploadParseAlert] = useState("");
  const [appliedQuickCommands, setAppliedQuickCommands] = useState<Set<string>>(new Set());
  const startY = useRef<number>(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pendingResponseRef = useRef<number | null>(null);
  const processingIntervalRef = useRef<number | null>(null);
  const uploadParseTimeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const applyPreferenceRematch = (preferences: string[], appliedCommand?: string) => {
    if (pendingResponseRef.current !== null) return;

    setLoadingText("正在按新的匹配偏好重新匹配...");
    setIsLoading(true);
    pendingResponseRef.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type: "ai",
          content: buildPreferenceMatchMessage(preferences),
          recommendations: bomRecommendations,
          hidePreferenceInfo: true,
        },
      ]);

      if (appliedCommand) {
        setAppliedQuickCommands((prev) => new Set(prev).add(appliedCommand));
      }

      setIsLoading(false);
      pendingResponseRef.current = null;
    }, 900);
  };

  const handlePreferenceConfirm = (preferences: string[]) => {
    applyPreferenceRematch(preferences);
  };

  const handleQuickPreferenceCommand = (command: string) => {
    if (pendingResponseRef.current !== null) return;
    const preferences = extractPreferenceIntent(command);
    if (!preferences.length) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: "user",
        content: command,
      },
    ]);
    applyPreferenceRematch(preferences, command);
  };

  const clearUploadParseTimers = () => {
    uploadParseTimeoutsRef.current.forEach((timer) => window.clearTimeout(timer));
    uploadParseTimeoutsRef.current = [];
  };

  const handleUploadParse = (source: "local-file" | "photo" | "album") => {
    clearUploadParseTimers();
    const isPhotoFailure = source === "photo";
    const fileName = source === "local-file" ? "Project_BOM_List.xlsx" : "BOM_Image.jpg";
    const kind = source === "local-file" ? "file" : "image";

    setUploadParseState({ status: "checking", fileName, kind });

    const resultTimer = window.setTimeout(() => {
      if (isPhotoFailure) {
        setUploadParseState(null);
        setUploadParseAlert("无法解析文件，请重新上传");
        const alertTimer = window.setTimeout(() => setUploadParseAlert(""), 1800);
        uploadParseTimeoutsRef.current.push(alertTimer);
        return;
      }

      setUploadParseState({ status: "success", fileName, kind });
      const sendTimer = window.setTimeout(() => {
        setUploadParseState(null);
        handleSend(
          kind === "image" ? "请帮我将图片解析为BOM清单" : `请帮我处理这个 BOM 文件：${fileName}`,
          {
            forceBomProcessing: true,
            attachment: kind === "image"
              ? {
                  type: "image",
                  name: fileName,
                  url: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?q=80&w=600&auto=format&fit=crop",
                }
              : undefined,
          }
        );
      }, 650);
      uploadParseTimeoutsRef.current.push(sendTimer);
    }, 900);

    uploadParseTimeoutsRef.current.push(resultTimer);
  };

  const handleSend = (text: string, options?: { forceBomProcessing?: boolean; attachment?: Message["attachment"] }) => {
    if (!text.trim() || pendingResponseRef.current !== null) return;
    const hasBomRecommendations = messages.some((message) => Boolean(message.recommendations?.length));
    const isBomUploadRequest = Boolean(options?.forceBomProcessing) || text.includes("BOM匹配");
    const extractedPreferences = hasBomRecommendations ? extractPreferenceIntent(text) : [];
    const userMsg: Message = {
      id: Date.now().toString(),
      type: "user",
      content: text,
      attachment: options?.attachment,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoadingText(
      extractedPreferences.length > 0
        ? "正在识别您的匹配偏好..."
        : isBomUploadRequest
          ? "正在解析 BOM，并匹配价格、库存和交期..."
          : "AI 正在生成建议..."
    );
    if (isBomUploadRequest) {
      setBomProcessingStep(0);
      processingIntervalRef.current = window.setInterval(() => {
        setBomProcessingStep((step) => {
          if (step === null || step >= bomProcessingSteps.length - 1) return step;
          return step + 1;
        });
      }, 520);
    } else {
      setBomProcessingStep(null);
    }
    setIsLoading(true);

    // Mock AI response
    pendingResponseRef.current = window.setTimeout(() => {
      let aiMsg: Message;
      const isBomRequest = text.toLowerCase().includes("bom");

      if (extractedPreferences.length > 0) {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          preferences: extractedPreferences,
          content: `已收到您的要求，是否按照：\n${extractedPreferences.map((item, index) => `${index + 1}. ${item}`).join("\n")}\n这 ${extractedPreferences.length} 个要求重新匹配？`,
        };
      } else if (isBomUploadRequest) {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `为您完成 BOM 智能配单。${bomMatchSummary}`,
          recommendations: bomRecommendations
        };
      } else if (isBomRequest) {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: "您好，如需处理 BOM 清单，请点击底部左侧按钮上传 BOM 文件或者图片。",
        };
      } else if (false) {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `为您完成 BOM 智能配单。${bomMatchSummary}`,
          recommendations: bomRecommendations
        };
      } else {
        aiMsg = {
          id: (Date.now() + 1).toString(),
          type: "ai",
          content: `针对您提出的需求，我已经为您匹配到合适的元器件。该芯片具备 ${
            text.includes("3A") ? "3A 输出能力" : "高效能电源管理"
          }，适用于工业级环境，输入电压支持 4.5V-17V，是目前立创商城的热销型号。`,
          recommendations: text.includes("替代") || text.includes("选型") ? [
            {
              model: "TPS563201DDCR",
              brand: "TI (德州仪器)",
              price: "¥0.4625",
              stock: "32.7万",
              img: "https://images.unsplash.com/photo-1591405351990-4726e33df58d?q=80&w=200&auto=format&fit=crop"
            }
          ] : undefined
        };
      }
      setMessages((prev) => [...prev, aiMsg]);
      if (processingIntervalRef.current !== null) {
        window.clearInterval(processingIntervalRef.current);
        processingIntervalRef.current = null;
      }
      setBomProcessingStep(null);
      setIsLoading(false);
      pendingResponseRef.current = null;
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (pendingResponseRef.current !== null) {
        window.clearTimeout(pendingResponseRef.current);
      }
      if (processingIntervalRef.current !== null) {
        window.clearInterval(processingIntervalRef.current);
      }
      clearUploadParseTimers();
    };
  }, []);

  useEffect(() => {
    const uploadMessage = (location.state as { bomUploadMessage?: string } | null)?.bomUploadMessage;
    if (!uploadMessage || uploadHandled.current) return;
    uploadHandled.current = true;
    window.history.replaceState({}, document.title);
    handleSend(uploadMessage);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#F5F5F5] font-sans relative">
      {/* Header */}
      <header className={`bg-white h-12 flex items-center px-4 shrink-0 border-b border-gray-100 z-10 transition-transform duration-300 ${
        showUploadMenu ? "-translate-y-[108px]" : ""
      }`}>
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
        className={`flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar pb-32 transition-transform duration-300 ${
          showUploadMenu ? "-translate-y-[108px]" : ""
        }`}
      >
        {messages.length === 0 ? (
          <div className="pt-8 flex flex-col items-center">
            <div className="w-16 h-16 bg-gradient-to-tr from-[#0086E6] to-[#00A3FF] rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-100">
              <div className="w-8 h-8 text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </div>
            </div>
            
            <h2 className="text-[20px] font-bold text-[#333] mb-2 text-center px-8 leading-tight">
              立创商城 AI 智能助手
            </h2>
            <p className="text-[14px] text-gray-500 mb-10 text-center px-10">
              基于立创海量数据，为您提供高效的元器件咨询体验
            </p>

            <div className="w-full space-y-6">
              <section>
                <h3 className="text-[12px] font-bold text-gray-400 uppercase tracking-wider mb-3 px-2">能力清单</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: "🔎", title: "精准搜料", desc: "快速定位海量型号" },
                    { icon: "🔧", title: "一键替代方案", desc: "匹配兼容替代料" },
                    { icon: "📊", title: "参数解读", desc: "深度解析规格书" },
                    { icon: "⚡", title: "AI-BOM配单", desc: "" },
                  ].map((item, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => item.title.includes("BOM") && setShowUploadMenu(true)}
                      className="bg-white p-3 rounded-xl border border-gray-100 flex flex-col gap-1 text-left active:bg-blue-50 active:border-[#0086E6]"
                    >
                      <span className="text-xl">{item.icon}</span>
                      <span className="text-[13px] font-bold text-[#333]">{item.title}</span>
                      {item.desc && <span className="text-[11px] text-gray-400">{item.desc}</span>}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-[12px] font-bold text-gray-400 uppercase tracking-wider mb-3 px-2">
                  {showUploadMenu ? "你可以这样操作" : "试着这样对我说"}
                </h3>
                <div className="space-y-2">
                  {(showUploadMenu
                    ? [
                        "点击下方按钮上传 BOM 文件或图片",
                        "也可以直接在输入框描述 BOM 需求",
                      ]
                    : [
                        "帮我找一个 TPS563201 的替代料",
                        "我想看 10uF 0603 贴片电容的库存",
                        "这款芯片在工业环境下的温漂表现如何？",
                      ]
                  ).map((text, i) => (
                    <button
                      key={i}
                      onClick={() => !showUploadMenu && handleSend(text)}
                      className="w-full text-left bg-white px-4 py-3 rounded-xl border border-gray-100 text-[14px] text-gray-700 active:bg-gray-50 transition-colors flex items-center justify-between"
                    >
                      <span className="flex items-center gap-3 truncate">
                        {showUploadMenu && <span className="shrink-0 text-[13px] font-bold italic text-gray-900">{String(i + 1).padStart(2, "0")}</span>}
                        <span className="truncate">{text}</span>
                      </span>
                      <div className="w-5 h-5 flex items-center justify-center text-gray-300">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.preferences?.length) {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                  className="w-full mb-5"
                >
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.04)] p-4">
                    <div className="text-[14px] leading-[1.7] text-gray-800">
                      {msg.content.split('\n').map((line, i) => (
                        <div key={i} className={i > 0 ? 'mt-1' : ''}>{line}</div>
                      ))}
                    </div>
                    <button
                      onClick={() => handlePreferenceConfirm(msg.preferences || [])}
                      className="mt-4 h-10 px-5 rounded-xl bg-[#0086E6] text-white text-[13px] font-bold active:scale-[0.98] transition-transform"
                    >
                      确认
                    </button>
                  </div>
                </motion.div>
              );
            }

            if (!msg.recommendations) {
              if (msg.attachment?.type === "image") {
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                    className="flex justify-end"
                  >
                    <div className="max-w-[78%] overflow-hidden rounded-2xl bg-[#0086E6] text-white shadow-sm">
                      <img
                        src={msg.attachment.url}
                        alt={msg.attachment.name}
                        className="h-36 w-full object-cover"
                      />
                      <div className="px-3 py-2">
                        <div className="text-[13px] leading-[1.45]">{msg.content}</div>
                      </div>
                    </div>
                  </motion.div>
                );
              }
              return <MessageBubble key={msg.id} type={msg.type} content={msg.content} />;
            }

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                className="w-full mb-5"
              >
                <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.04)] p-2.5">
                  <div className="text-[12px] leading-[1.55] text-gray-800 mb-2.5">
                    {msg.content.split('\n').map((line, i) => (
                      <div key={i} className={`${i > 0 ? 'mt-1' : ''} ${line.includes("合计金额") ? "font-bold text-[#FF3B30]" : ""}`}>{line}</div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    {msg.recommendations.map((item, idx) => {
                      const isFailed = item.stock === "0" || item.model.includes("未找到");
                      const isPending = item.model.includes("SGM2019");
                      const StatusIcon = isFailed ? XCircle : isPending ? AlertTriangle : CheckCircle2;
                      const statusClass = isFailed
                        ? "bg-red-50 text-red-600 border-red-100"
                        : isPending
                          ? "bg-orange-50 text-orange-600 border-orange-100"
                          : "bg-green-50 text-green-600 border-green-100";
                      const isModelMismatch =
                        item.model.trim().toLowerCase() !==
                        (item.original?.model || "").trim().toLowerCase();

                      return (
                        <div key={idx} className="rounded-lg border border-gray-200 bg-white p-2">
                          <div className="grid grid-cols-2 divide-x divide-gray-200">
                            <section className="min-w-0 py-1 pr-2">
                              <div className="mb-1 flex items-center gap-1.5 text-[9px] font-bold text-gray-700">
                                <span>原需求</span>
                                <span className="text-gray-400">#{idx + 1}</span>
                              </div>
                              <div className="space-y-0.5 text-[10px] leading-[1.35]">
                                <div className="font-bold text-gray-900 truncate">{item.original?.model || "--"}</div>
                                <div className="font-medium text-gray-800 truncate">{item.original?.package || "--"}</div>
                                <div className="font-medium text-gray-800 line-clamp-2">{item.original?.params || "--"}</div>
                              </div>
                            </section>

                            <section className="min-w-0 py-1 pl-2">
                              <div className="mb-1 flex items-center justify-between gap-1">
                                <span className="text-[9px] font-bold text-gray-700">匹配结果</span>
                                <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${statusClass}`} aria-label={isFailed ? "匹配失败" : isPending ? "匹配待确认" : "匹配成功"}>
                                  <StatusIcon className="h-3 w-3" />
                                </span>
                              </div>
                              {isFailed ? (
                                <div className="text-[10px] text-gray-500 leading-[1.35]">没有匹配到合适商品</div>
                              ) : (
                                <div className="space-y-0.5 text-[10px] leading-[1.35]">
                                  <div className={`font-bold truncate ${isModelMismatch ? "text-red-600" : "text-gray-900"}`}>{item.model}</div>
                                  <div className="font-medium text-gray-800 truncate">{item.brand}</div>
                                  <div className="font-medium text-gray-800 truncate">SOT-23-6 / 17V-3A</div>
                                </div>
                              )}
                            </section>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => navigate("/bom-results", { state: { data: msg.recommendations, fileName: "BOM_Project_LCSC_2026.xlsx" } })}
                    className="mt-2.5 w-full h-8 rounded-lg bg-[#0086E6] text-white text-[11px] font-bold flex items-center justify-center gap-1 active:scale-[0.98] transition-transform"
                  >
                    查看完整匹配结果
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  {!msg.hidePreferenceInfo && (
                    <div className="mt-2 rounded-xl bg-[#F0F7FF] border border-blue-100 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-bold text-gray-900">当前按交付方式优先匹配现货</div>
                        </div>
                        <button
                          onClick={() => setShowPreferenceModal(true)}
                          className="shrink-0 text-[10px] font-bold text-[#0086E6] bg-white border border-blue-100 px-2.5 py-1 rounded-full"
                        >
                          调整规则
                        </button>
                      </div>
                      <div className="mt-1.5 rounded-lg bg-white/70 px-2 py-1.5 text-[10px] leading-[1.45] text-gray-700">
                        你可以修改匹配偏好，目前支持价格、交期、品牌产地以及指定品牌。
                      </div>
                    </div>
                  )}

                </div>
                {quickPreferenceCommands.some((command) => !appliedQuickCommands.has(command)) && (
                  <div className="mt-2 flex flex-col items-start gap-1.5 pl-1">
                    {quickPreferenceCommands.filter((command) => !appliedQuickCommands.has(command)).map((command) => (
                    <button
                      key={command}
                      onClick={() => handleQuickPreferenceCommand(command)}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-left text-[12px] font-medium text-gray-800 shadow-[0_1px_4px_rgba(0,0,0,0.04)] active:bg-gray-50 active:scale-[0.99] transition"
                    >
                      <span className="truncate">{command}</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-500" />
                    </button>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })
        )}

        {uploadParseState && (
          <div className="flex justify-start">
            <div className="w-[260px] rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
              <div className="mb-2 text-[12px] font-semibold text-gray-500">
                正在解析上传内容
              </div>
              <div className="mb-3 rounded-xl bg-gray-50 px-3 py-2">
                <div className="truncate text-[13px] font-semibold text-gray-900">
                  {uploadParseState.kind === "image" ? "BOM 图片" : uploadParseState.fileName}
                </div>
                <div className="mt-0.5 text-[11px] text-gray-500">
                  {uploadParseState.kind === "file" ? "BOM 文件" : "BOM 图片"}
                </div>
              </div>
              <div className="space-y-2">
                {[
                  "解析文件内容",
                  "识别是否为 BOM 清单",
                ].map((step, index) => {
                  const isDone = uploadParseState.status === "success" || index === 0;
                  return (
                    <div key={step} className="flex items-center gap-2 text-[13px] text-gray-800">
                      <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isDone ? "border-[#34C759] bg-[#34C759] text-white" : "border-gray-300 bg-white text-transparent"
                      }`}>
                        <CheckCircle2 className="h-3 w-3" />
                      </span>
                      <span>{uploadParseState.status === "success" && index === 1 ? "已识别为有效 BOM 清单" : step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex justify-start">
            {bomProcessingStep !== null ? (
              <div className="w-[240px] rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-gray-500">查看处理过程</span>
                  <ChevronRight className="h-4 w-4 -rotate-90 text-gray-400" />
                </div>
                <div className="space-y-2">
                  {bomProcessingSteps.map((step, index) => {
                    const isDone = index <= bomProcessingStep;
                    return (
                      <div key={step} className="flex items-center gap-2 text-[13px] text-gray-800">
                        <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          isDone ? "border-[#34C759] bg-[#34C759] text-white" : "border-gray-300 bg-white text-transparent"
                        }`}>
                          <CheckCircle2 className="h-3 w-3" />
                        </span>
                        <span>{step}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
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
                <span className="text-gray-400 text-[13px]">{loadingText}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {uploadParseAlert && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute left-1/2 top-16 z-[120] -translate-x-1/2 rounded-full bg-black/80 px-4 py-2 text-[13px] font-medium text-white shadow-lg"
          >
            {uploadParseAlert}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPreferenceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <MatchingPreferenceModal
              onClose={() => setShowPreferenceModal(false)}
              onConfirm={(preferences) => {
                setShowPreferenceModal(false);
                applyPreferenceRematch(preferences);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Screen Table Modal (Vertical) */}
      <AnimatePresence>
        {showFullTable.show && (
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[200] bg-white flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 h-14 border-b border-gray-100 bg-white shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowFullTable({show: false})}
                  className="p-1 -ml-1 active:scale-90 transition-transform"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-800" />
                </button>
                <div>
                  <h2 className="text-[16px] font-bold text-gray-900 leading-none">BOM 智能配单详情</h2>
                  <p className="text-[11px] text-gray-400 mt-1">共识别出 {showFullTable.data?.length} 项物料</p>
                </div>
              </div>
              <button 
                className="text-[13px] font-bold text-[#0086E6] bg-blue-50 px-3 py-1.5 rounded-lg active:opacity-70"
              >
                导出 PDF
              </button>
            </div>
            
            {/* Table Area - Optimized Vertical List */}
            <div className="flex-1 overflow-auto bg-gray-50/50 p-3 space-y-2">
              {showFullTable.data?.map((item, idx) => (
                <div key={idx} className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm active:bg-blue-50 transition-colors">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex gap-2">
                      <span className="flex-shrink-0 w-5 h-5 bg-gray-100 rounded text-[10px] font-mono flex items-center justify-center text-gray-500">{idx + 1}</span>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-medium px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">BOM需求</span>
                          <span className="text-[13px] font-bold text-gray-900">{item.original?.model}</span>
                        </div>
                        <p className="text-[11px] text-gray-500 leading-tight">{item.original?.params} 路 {item.original?.package}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-600 border border-green-100 shrink-0">匹配成功</span>
                  </div>

                  <div className="bg-blue-50/40 rounded-lg p-2.5 mb-3 border border-blue-100/30">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold px-1.5 py-0.5 bg-[#0086E6] text-white rounded">AI推荐</span>
                          <span className="text-[14px] font-bold text-[#0086E6]">{item.model}</span>
                        </div>
                        <p className="text-[12px] text-gray-700 font-medium">{item.brand}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-[16px] font-bold text-[#E60012] leading-none">{item.price}</div>
                        <div className="text-[10px] text-gray-400 mt-1">含税单价</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[12px]">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-400">当前库存:</span>
                        <span className="text-gray-900 font-medium">{item.stock}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-400">匹配度</span>
                        <span className="text-blue-600 font-bold">100%</span>
                      </div>
                    </div>
                    <button className="text-[#0086E6] font-bold flex items-center gap-0.5">
                      详情 <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Summary Info Card */}
              <div className="pt-2 pb-6">
                <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100/50">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[13px] text-gray-600">物料总计</span>
                    <span className="text-[13px] font-bold text-gray-900">{showFullTable.data?.length} 项</span>
                  </div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[13px] text-gray-600">优惠减免</span>
                    <span className="text-[13px] font-bold text-green-600">- ¥ 42.80</span>
                  </div>
                  <div className="h-px bg-blue-100/50 my-3" />
                  <div className="flex justify-between items-center">
                    <span className="text-[14px] font-bold text-gray-900">预计合计金额</span>
                    <span className="text-[18px] font-bold text-[#E60012]">¥ 1,432.50</span>
                  </div>
                </div>
                <p className="text-[11px] text-gray-400 mt-4 leading-relaxed px-1">
                  * 价格受实时汇率及库存变动影响，请以最终结算页为准。AI 推荐已优先为您选择立创现货及高性价比品牌。
                </p>
              </div>
            </div>

            {/* Bottom Footer */}
            <div className="p-4 bg-white border-t border-gray-100 pb-10">
              <button className="w-full bg-[#0086E6] text-white h-12 rounded-xl text-[15px] font-bold shadow-lg shadow-blue-100 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                全部加入购物车
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Particle Overlay */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-[2px] overflow-hidden flex flex-col items-center justify-center pointer-events-none"
          >
            {/* Cancel Indicator */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="mb-20 flex flex-col items-center gap-4"
            >
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isCanceling
                    ? "bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.6)]"
                    : "bg-white/20 backdrop-blur-md border border-white/30"
                }`}
              >
                <X
                  className={`w-8 h-8 ${
                    isCanceling ? "text-white" : "text-white/60"
                  }`}
                />
              </div>
              <span
                className={`text-[14px] font-bold ${
                  isCanceling ? "text-red-500" : "text-white/80"
                }`}
              >
                {isCanceling ? "松开 取消" : "上滑 取消"}
              </span>
            </motion.div>

            {/* Large Particle Flow */}
            <div className="absolute inset-0 flex items-end">
              <motion.div
                className={`absolute bottom-[-10%] left-[-20%] w-[140vw] h-[60vh] rounded-full filter blur-[100px] opacity-40 mix-blend-screen transition-colors duration-500 ${
                  isCanceling ? "bg-red-600" : "bg-[#0086E6]"
                }`}
                animate={{
                  scale: [1, 1.2, 1],
                  x: [-30, 30, -30],
                }}
                transition={{ duration: 6, repeat: Infinity }}
              />
              <motion.div
                className={`absolute bottom-[-10%] right-[-20%] w-[140vw] h-[60vh] rounded-full filter blur-[100px] opacity-30 mix-blend-screen transition-colors duration-500 ${
                  isCanceling ? "bg-orange-600" : "bg-[#8E54E9]"
                }`}
                animate={{
                  scale: [1.2, 0.9, 1.2],
                  x: [30, -30, 30],
                }}
                transition={{ duration: 8, repeat: Infinity }}
              />
              
              {/* Vertical Streamers */}
              {Array.from({ length: 30 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute bottom-0 bg-white rounded-full"
                  style={{
                    width: Math.random() * 5 + 2 + "px",
                    height: Math.random() * 30 + 10 + "px",
                    left: `${Math.random() * 100}%`,
                    opacity: Math.random() * 0.4 + 0.1,
                  }}
                  animate={{
                    y: [-40, -Math.random() * 800 - 300],
                    opacity: [0, 1, 0],
                    scale: [0.5, 1.5, 0.5],
                  }}
                  transition={{
                    duration: Math.random() * 2 + 1,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                    ease: "easeOut",
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Input Area */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-100 bg-white px-3 pb-8 pt-3"
      >
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowUploadMenu(!showUploadMenu)}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90 ${showUploadMenu ? 'bg-blue-50 text-[#0086E6]' : 'bg-gray-50 text-gray-400'}`}
          >
            <PlusCircle className="w-5 h-5" />
          </button>

          {isVoiceMode ? (
            <div
              className={`flex-1 h-11 rounded-full flex items-center justify-center cursor-pointer select-none relative touch-none transition-all active:scale-[0.98] ${
                isRecording ? "bg-blue-50" : "bg-gray-100"
              }`}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setIsRecording(true);
                setIsCanceling(false);
                startY.current = e.clientY;
              }}
              onPointerMove={(e) => {
                if (!isRecording) return;
                if (startY.current - e.clientY > 80) {
                  setIsCanceling(true);
                } else {
                  setIsCanceling(false);
                }
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                e.currentTarget.releasePointerCapture(e.pointerId);
                const shouldSend = isRecording && !isCanceling;
                setIsRecording(false);
                setIsCanceling(false);
                if (shouldSend) {
                  handleSend("我想查找适用于工业环境的替代料方案");
                }
              }}
              onPointerCancel={() => {
                setIsRecording(false);
                setIsCanceling(false);
              }}
            >
              {isRecording && (
                <motion.div
                  layoutId="active-voice"
                  className={`absolute inset-0 rounded-full pointer-events-none transition-colors duration-300 ${
                    isCanceling ? "bg-red-500/10" : "bg-[#0086E6]/10"
                  }`}
                  animate={{
                    scale: [1, 1.05, 1],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              )}
              <span
                className={`text-[15px] font-bold ${
                  isCanceling
                    ? "text-red-500"
                    : isRecording
                    ? "text-[#0086E6]"
                    : "text-gray-700"
                }`}
              >
                  {isCanceling ? "松开 取消" : isRecording ? "松开 发送" : "按住 说话"}
              </span>
            </div>
          ) : (
            <div className="flex-1 h-11 bg-gray-100 rounded-full px-4 flex items-center">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend(inputText)}
                placeholder="描述需求或型号..."
                className="w-full bg-transparent outline-none text-[15px] text-[#333]"
              />
            </div>
          )}

          {!isVoiceMode && inputText.trim() ? (
            <button
              onClick={() => handleSend(inputText)}
              className="w-10 h-10 bg-[#0086E6] rounded-full flex items-center justify-center text-white"
            >
              <Send className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => setIsVoiceMode(!isVoiceMode)}
              className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full text-gray-500"
            >
              {isVoiceMode ? (
                <Keyboard className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
          )}
        </div>
        <AnimatePresence>
          {showUploadMenu && (
            <>
              <motion.button
                type="button"
                aria-label="关闭上传面板"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowUploadMenu(false)}
                className="fixed inset-0 -z-10 bg-transparent"
              />
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 108, opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="mt-2 grid h-[100px] grid-cols-4 gap-2">
                  {[
                    { label: "微信文件", icon: MessageCircle, color: "bg-green-50 text-green-600", message: "已从微信选择 BOM 文件：Project_BOM_List.xlsx BOM匹配" },
                    { label: "本地文件", icon: FolderOpen, color: "bg-orange-50 text-orange-500", message: "local-file" },
                    { label: "拍摄", icon: Camera, color: "bg-blue-50 text-blue-500", message: "photo" },
                    { label: "相册", icon: Images, color: "bg-purple-50 text-purple-500", message: "album" },
                  ].map(({ label, icon: Icon, color, message }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setShowUploadMenu(false);
                        if (label === "微信文件") {
                          navigate("/bom-wechat-upload");
                          return;
                        }
                        if (message === "local-file" || message === "photo" || message === "album") {
                          handleUploadParse(message);
                          return;
                        }
                        handleSend(message);
                      }}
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
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
