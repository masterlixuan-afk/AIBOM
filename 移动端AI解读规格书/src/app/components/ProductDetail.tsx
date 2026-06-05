import React, { useState, useRef } from "react";
import {
  ShoppingCart,
  Heart,
  ChevronRight,
  Share2,
  FileText,
  Settings,
  Search,
  Keyboard,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const ProductDetail = ({
  onOpenAI,
  onVoiceFinish,
}: {
  onOpenAI: () => void;
  onVoiceFinish: (text: string) => void;
}) => {
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const startY = useRef<number>(0);

  return (
    <div className="flex flex-col h-full bg-[#F5F5F5] relative font-sans text-[13px]">
      {/* Top Header Placeholder */}
      <div className="bg-white h-12 flex items-center px-4 border-b border-gray-100 flex-shrink-0">
        <div className="flex-1 font-medium text-center">
          商品详情
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto pb-48 no-scrollbar">
        {/* Product Basic Info Section */}
        <div className="bg-white p-4">
          <div className="flex gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="bg-[#E60012] text-white text-[10px] px-1 rounded-sm font-bold">
                  自营
                </span>
                <span className="text-[#333] font-bold text-[14px] truncate">
                  TPS563201DDCR
                </span>
              </div>
              <h1 className="text-[13px] text-gray-600 leading-[1.4] line-clamp-2">
                德州仪器 (TI) | 降压型 DC-DC 电源芯片 4.5V~17V
                输入, 3A 输出, 580kHz SOT-23-6
              </h1>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-[#E60012] text-lg font-bold">
                  ¥0.4625
                </span>
                <span className="text-[#999] text-[11px] line-through ml-1">
                  ¥0.6800
                </span>
              </div>
            </div>
            <div className="w-24 h-24 border border-gray-100 p-1 flex-shrink-0 bg-white rounded-md flex items-center justify-center">
              <img
                src="https://images.unsplash.com/photo-1591405351990-4726e33df58d?q=80&w=200&auto=format&fit=crop"
                alt="TPS563201DDCR"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-y-2.5 text-[12px] border-t border-gray-50 pt-4">
            <div className="flex">
              <span className="text-[#999] w-14">品牌</span>
              <span className="text-[#0086E6] flex-1">
                TI(德州仪器)
              </span>
            </div>
            <div className="flex">
              <span className="text-[#999] w-14">封装</span>
              <span className="text-[#333] flex-1">
                SOT-23-6
              </span>
            </div>
            <div className="flex">
              <span className="text-[#999] w-14">库存</span>
              <span className="text-[#E60012] font-bold flex-1">
                327,135
              </span>
            </div>
            <div className="flex">
              <span className="text-[#999] w-14">编号</span>
              <span className="text-[#333] flex-1">
                C116592
              </span>
            </div>
          </div>
        </div>

        {/* Technical Parameters - HIGH DENSITY */}
        <div className="bg-white mt-2 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#333] text-[14px]">
              规格参数
            </h3>
            <span className="text-[#0086E6] text-[12px] flex items-center">
              查看全部规格{" "}
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            {[
              { l: "输入电压(Min)", v: "4.5V" },
              { l: "输入电压(Max)", v: "17V" },
              { l: "输出电流", v: "3A" },
              { l: "输出电压", v: "0.76V~7V" },
              { l: "拓扑结构", v: "Buck" },
              { l: "开关频率", v: "580kHz" },
              { l: "同步整流", v: "是" },
              { l: "工作温度", v: "-40℃~+125℃" },
              { l: "输出通道数", v: "1" },
              { l: "控制特性", v: "Enable" },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center text-[12px] border-b border-gray-50 pb-2"
              >
                <span className="text-[#999]">{item.l}</span>
                <span className="text-[#333] font-medium">
                  {item.v}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Voice Particle Effect */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-[100] overflow-hidden flex items-center justify-center bg-black/40 backdrop-blur-[2px]"
          >
            {/* Cancel Zone */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="absolute top-1/4 flex flex-col items-center gap-4"
            >
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors duration-300 ${isCanceling ? "bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.6)]" : "bg-white/20 backdrop-blur-md border border-white/30"}`}
              >
                <X
                  className={`w-8 h-8 ${isCanceling ? "text-white" : "text-white/60"}`}
                />
              </div>
              <span
                className={`text-[14px] font-bold ${isCanceling ? "text-red-500" : "text-white/80"}`}
              >
                {isCanceling ? "松开 取消" : "上滑 取消"}
              </span>
            </motion.div>

            {/* Immersive Streamer Particles */}
            <div className="absolute inset-0 flex items-end">
              <motion.div
                className={`absolute bottom-[-10%] left-[-20%] w-[140vw] h-[60vh] rounded-full filter blur-[120px] opacity-40 mix-blend-screen transition-colors duration-500 ${isCanceling ? "bg-red-600" : "bg-[#0086E6]"}`}
                animate={{
                  scale: [1, 1.3, 1],
                  x: [-30, 30, -30],
                }}
                transition={{ duration: 8, repeat: Infinity }}
              />
              <motion.div
                className={`absolute bottom-[-10%] right-[-20%] w-[140vw] h-[60vh] rounded-full filter blur-[120px] opacity-30 mix-blend-screen transition-colors duration-500 ${isCanceling ? "bg-orange-600" : "bg-[#8E54E9]"}`}
                animate={{
                  scale: [1.2, 0.8, 1.2],
                  x: [30, -30, 30],
                }}
                transition={{ duration: 10, repeat: Infinity }}
              />

              {Array.from({ length: 45 }).map((_, i) => (
                <motion.div
                  key={`p-${i}`}
                  className="absolute bottom-0 rounded-full bg-white transition-all duration-500"
                  style={{
                    width: Math.random() * 6 + 2 + "px",
                    height: Math.random() * 30 + 10 + "px",
                    left: `${Math.random() * 100}%`,
                    opacity: Math.random() * 0.4 + 0.1,
                  }}
                  animate={{
                    y: [-40, -Math.random() * 800 - 400],
                    opacity: [0, 1, 0],
                    scale: [0.5, 1.5, 0.5],
                  }}
                  transition={{
                    duration: Math.random() * 2.5 + 1,
                    repeat: Infinity,
                    delay: Math.random() * 3,
                    ease: "easeOut",
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Fixed Area */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
        {/* Standard Bottom Bar */}
        <div className="h-14 flex items-center px-4 gap-3">
          <div className="flex items-center gap-5 mr-1">
            <div className="flex flex-col items-center gap-1">
              <Heart className="w-5 h-5 text-gray-500" />
              <span className="text-[10px] text-gray-500 scale-90">
                收藏
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 relative">
              <ShoppingCart className="w-5 h-5 text-gray-500" />
              <span className="text-[10px] text-gray-500 scale-90">
                购物车
              </span>
              <span className="absolute -top-1.5 -right-1.5 bg-[#E60012] text-white text-[9px] min-w-[14px] h-[14px] rounded-full flex items-center justify-center px-0.5">
                3
              </span>
            </div>
          </div>
          <div className="flex-1 flex h-10 rounded-full overflow-hidden text-[14px] font-medium ml-2">
            <button className="flex-1 bg-[#F0F7FF] text-[#0086E6] border border-[#0086E6] border-r-0 rounded-l-full">
              加入购物车
            </button>
            <button className="flex-1 bg-[#0086E6] text-white rounded-r-full">
              立即购买
            </button>
          </div>
        </div>

        {/* AI Assistant Entrance - Integrated below the bottom bar */}
        <div className="px-4 pb-2 bg-gray-50/50">
          <div className="flex flex-col items-center pt-2">
            {isVoiceMode ? (
              <div
                className={`w-full bg-white border ${isRecording ? "border-[#0086E6] bg-blue-50/30" : "border-gray-200/80"} shadow-[0_2px_8px_rgba(0,0,0,0.04)] rounded-2xl h-12 flex items-center px-4 gap-2 transition-all`}
              >
                <div
                  className="flex-1 h-full flex items-center justify-center cursor-pointer select-none relative touch-none"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(
                      e.pointerId,
                    );
                    setIsRecording(true);
                    setIsCanceling(false);
                    startY.current = e.clientY;
                  }}
                  onPointerMove={(e) => {
                    if (!isRecording) return;
                    if (startY.current - e.clientY > 50) {
                      setIsCanceling(true);
                    } else {
                      setIsCanceling(false);
                    }
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    e.currentTarget.releasePointerCapture(
                      e.pointerId,
                    );
                    const sent = isRecording && !isCanceling;
                    setIsRecording(false);
                    setIsCanceling(false);
                    if (sent) {
                      onVoiceFinish(
                        "帮我找找这款芯片的现货替代方案",
                      );
                    }
                  }}
                  onPointerCancel={(e) => {
                    e.stopPropagation();
                    setIsRecording(false);
                    setIsCanceling(false);
                  }}
                >
                  {isRecording && (
                    <motion.div
                      className={`absolute inset-0 rounded-xl pointer-events-none transition-colors duration-300 ${isCanceling ? "bg-red-500/10" : "bg-[#0086E6]/10"}`}
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{
                        scale: [0.98, 1.02, 0.98],
                        opacity: [0.5, 1, 0.5],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  )}
                  <span
                    className={`text-[14px] font-medium transition-colors relative z-50 ${isCanceling ? "text-red-500" : isRecording ? "text-[#0086E6]" : "text-[#333]"}`}
                  >
                    {isCanceling
                      ? "松开 取消"
                      : isRecording
                        ? "松开 发送"
                        : "按住 说话"}
                  </span>
                </div>

                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsVoiceMode(false);
                  }}
                  className="w-9 h-9 bg-gray-50 rounded-full flex items-center justify-center flex-shrink-0 active:bg-gray-100 cursor-pointer transition-colors"
                >
                  <Keyboard className="w-4 h-4 text-gray-500" />
                </div>
              </div>
            ) : (
              <div
                onClick={onOpenAI}
                className="w-full bg-white border border-gray-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.04)] rounded-2xl h-12 flex items-center px-4 gap-2 cursor-pointer active:scale-[0.98] transition-all"
              >
                <span className="text-gray-400 text-[13px] flex-1 truncate">
                  问问Ai这个元器件适用于哪些应用场景
                </span>
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsVoiceMode(true);
                  }}
                  className="w-9 h-9 bg-blue-50/50 rounded-full flex items-center justify-center flex-shrink-0 active:bg-blue-100/50 cursor-pointer transition-colors"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"
                      fill="#0086E6"
                    />
                    <path
                      d="M19 10v2a7 7 0 0 1-14 0v-2"
                      stroke="#0086E6"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="12"
                      y1="19"
                      x2="12"
                      y2="23"
                      stroke="#0086E6"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};