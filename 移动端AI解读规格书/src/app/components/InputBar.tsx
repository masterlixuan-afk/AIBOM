import React, { useState, useRef, useEffect } from 'react';
import { Mic, Keyboard, X, ArrowUp, Loader2, ChevronRight, PlusCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageBubble } from './MessageBubble';

interface Message {
  id: string;
  type: 'ai' | 'user';
  content: string;
  recommendations?: any[];
}

interface AISheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (text: string) => void;
  initialMode?: 'text' | 'voice';
  messages?: Message[];
  isLoading?: boolean;
}

const PRESET_QUESTIONS = [
  "这个芯片适合 5V 转 3.3V 吗？",
  "和 TPS563200 有什么区别？",
  "帮我找有库存的替代料",
  "购买前需要重点确认哪些参数？"
];

export const AISheet = ({ isOpen, onClose, onSend, initialMode = 'text', messages = [], isLoading = false }: AISheetProps) => {
  const [isVoiceMode, setIsVoiceMode] = useState(initialMode === 'voice');
  const [isPressing, setIsPressing] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const startY = useRef<number>(0);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setIsVoiceMode(initialMode === 'voice');
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  const safeSend = (text: string) => {
    if (!text.trim() || isLoading) return;
    onSend(text);
  };

  const handleSend = () => {
    if (inputText.trim() && !isLoading) {
      safeSend(inputText);
      setInputText("");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-[100]"
          />
          
          {/* Bottom Sheet */}
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320, mass: 0.8 }}
            className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-[24px] z-[101] max-w-md mx-auto overflow-hidden flex flex-col transition-[height] duration-300 ${messages.length > 1 ? 'h-[85vh]' : 'max-h-[90vh]'}`}
          >
            {/* Header */}
            <div className="flex flex-col p-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-bold text-gray-900">AI解读 TPS563201DDCR</h2>
                  <button 
                    onClick={() => window.location.href = '/chat'}
                    className="ml-2 px-2 py-0.5 bg-gray-100 text-[#0086E6] text-[10px] rounded font-bold border border-blue-100"
                  >
                    全屏
                  </button>
                </div>
                <button onClick={onClose} className="p-1">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Content Area - Always visible */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 no-scrollbar bg-[#F8F9FA]">
              {/* Messages */}
              {messages.length > 0 && (
                <div className="flex flex-col mb-4">
                  {messages.map((msg) => (
                      <div key={msg.id}>
                        <MessageBubble type={msg.type} content={msg.content} />
                        {msg.recommendations && (
                          <div className="mb-6 flex flex-col gap-3">
                            {msg.recommendations.map((item, idx) => (
                              <motion.div 
                                key={idx} 
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 + idx * 0.1 }}
                                className="bg-white rounded-xl p-3 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-gray-100 flex gap-3 active:scale-[0.98] transition-transform"
                              >
                                <img src={item.img} className="w-16 h-16 rounded-lg object-contain bg-gray-50 border border-gray-50 flex-shrink-0" />
                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                  <div>
                                    <h4 className="text-[14px] font-bold text-gray-900 truncate leading-tight">{item.model}</h4>
                                    <p className="text-[11px] text-[#0086E6] font-medium mt-0.5">{item.brand}</p>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[#E60012] text-[15px] font-bold tracking-tight">{item.price}</span>
                                    <span className="text-[11px] text-gray-400">现货 {item.stock}</span>
                                  </div>
                                </div>
                                <div className="flex items-center">
                                  <button className="bg-[#F0F7FF] text-[#0086E6] text-[12px] px-3 py-1.5 rounded-full border border-[#0086E6]/20 font-bold active:bg-blue-100 transition-colors">查看</button>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {isLoading && (
                      <div className="flex justify-start mb-6">
                        <div className="flex items-start">
                          <div className="bg-white px-4 py-3 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 flex items-center gap-2">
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
                            <span className="text-gray-400 text-[13px] ml-1">AI 正在努力加载...</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                )}

                {/* Suggestions (only show if no user messages yet, or always?) Let's show if only 1 message */}
                {messages.length <= 1 && !isLoading && (
                  <div className="flex flex-col gap-2 mt-auto">
                    {PRESET_QUESTIONS.map((q, i) => (
                      <button 
                        key={i} 
                        onClick={() => safeSend(q)}
                        disabled={isLoading}
                        className="flex items-center justify-between p-3.5 bg-white rounded-xl active:bg-gray-50 transition-colors border border-gray-100 shadow-sm"
                      >
                        <span className="text-[14px] text-gray-700 text-left">{q}</span>
                        <ChevronRight className="w-4 h-4 text-gray-300" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100 pb-12 relative z-50">
              <AnimatePresence>
                {showUploadMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.95 }}
                    className="absolute bottom-full left-4 mb-3 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 flex flex-col gap-1 z-[60] min-w-[140px]"
                  >
                    <button 
                      onClick={() => {
                        setShowUploadMenu(false);
                        safeSend("已上传电路图.jpg");
                      }}
                      className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 rounded-xl transition-colors"
                    >
                      <div className="w-8 h-8 bg-blue-50 text-blue-500 rounded-lg flex items-center justify-center">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                      </div>
                      <span className="text-[14px] text-gray-700 font-medium">照片/图片</span>
                    </button>
                    <div className="h-px bg-gray-50 mx-2" />
                    <button 
                      onClick={() => {
                        setShowUploadMenu(false);
                        safeSend("Project_BOM_List.pdf BOM匹配");
                      }}
                      className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 rounded-xl transition-colors"
                    >
                      <div className="w-8 h-8 bg-orange-50 text-orange-500 rounded-lg flex items-center justify-center">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                      </div>
                      <span className="text-[14px] text-gray-700 font-medium">文档/BOM</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowUploadMenu(!showUploadMenu)}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all active:scale-90 ${showUploadMenu ? 'bg-blue-50 text-[#0086E6]' : 'bg-gray-100 text-gray-400 active:bg-gray-200'}`}
                >
                  <PlusCircle className="w-5 h-5" />
                </button>

                {isVoiceMode ? (
                  <div 
                    className="flex-1 h-12 bg-gray-100 rounded-full flex items-center justify-center cursor-pointer select-none relative touch-none transition-all active:scale-[0.97]"
                    onPointerDown={(e) => { 
                      e.stopPropagation(); 
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setIsPressing(true); 
                      setIsCanceling(false);
                      startY.current = e.clientY;
                    }}
                    onPointerMove={(e) => {
                      if (!isPressing) return;
                      const diff = startY.current - e.clientY;
                      if (diff > 80) {
                        setIsCanceling(true);
                      } else {
                        setIsCanceling(false);
                      }
                    }}
                    onPointerUp={(e) => { 
                      e.stopPropagation(); 
                      e.currentTarget.releasePointerCapture(e.pointerId);
                      const sent = isPressing && !isCanceling;
                      setIsPressing(false); 
                      setIsCanceling(false);
                      if (sent) {
                        safeSend("帮我查找立创商城中，满足 5V 输入 3.3V 输出的 3A 降压芯片方案");
                        setIsVoiceMode(false);
                      }
                    }}
                    onPointerCancel={(e) => {
                      e.stopPropagation();
                      setIsPressing(false);
                      setIsCanceling(false);
                    }}
                  >
                    {isPressing && (
                      <motion.div 
                        className={`absolute inset-0 rounded-full pointer-events-none transition-colors duration-300 ${isCanceling ? 'bg-red-500/15' : 'bg-[#0086E6]/15'}`}
                        initial={{ scale: 0.9 }}
                        animate={{ scale: [1, 1.04, 1], opacity: [0.6, 1, 0.6] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                      />
                    )}
                    <div className="flex items-center gap-2 relative z-10">
                      {isPressing && !isCanceling && <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity }} className="w-2 h-2 bg-[#0086E6] rounded-full" />}
                      <span className={`text-[15px] font-bold transition-all duration-200 ${isCanceling ? 'text-red-500 scale-110' : isPressing ? 'text-[#0086E6]' : 'text-gray-700'}`}>
                        {isCanceling ? '松开 取消发送' : isPressing ? '松开 发送' : '按住 说话'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 bg-gray-100 rounded-full h-12 px-4 flex items-center shadow-inner border border-gray-50">
                    <input 
                      type="text" 
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      disabled={isLoading}
                      className="w-full bg-transparent border-none outline-none text-gray-800 text-[15px] placeholder-gray-400"
                      placeholder="咨询替代料、参数、选型建议..."
                    />
                  </div>
                )}
                
                {!isVoiceMode && inputText.trim() ? (
                  <button 
                    onClick={handleSend}
                    disabled={isLoading}
                    className="w-11 h-11 bg-gradient-to-tr from-[#0086E6] to-[#00A3FF] rounded-full flex items-center justify-center text-white shadow-[0_4px_12px_rgba(0,134,230,0.3)] active:scale-90 transition-transform"
                  >
                    <ArrowUp className="w-6 h-6" />
                  </button>
                ) : (
                  <button 
                    onClick={() => setIsVoiceMode(!isVoiceMode)}
                    className="w-11 h-11 rounded-full flex items-center justify-center transition-all bg-gray-100 text-gray-500 active:bg-gray-200 active:scale-90"
                  >
                    {isVoiceMode ? <Keyboard className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                )}
              </div>
              <div className="text-center text-[11px] text-gray-400 mt-4 flex items-center justify-center gap-1.5 opacity-60">
                <div className="w-1 h-1 bg-gray-300 rounded-full" />
                AI 助手已接入立创商城实时数据库
                <div className="w-1 h-1 bg-gray-300 rounded-full" />
              </div>
            </div>

            {/* Voice Particle Effect Overlay - IMMERSIVE VERSION */}
            <AnimatePresence>
              {isPressing && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 pointer-events-none z-[45] overflow-hidden flex items-end justify-center"
                >
                  {/* Cancel Zone Indicator */}
                  <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="absolute top-1/4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4"
                  >
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors duration-300 ${isCanceling ? 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.5)]' : 'bg-white/10 backdrop-blur-md border border-white/20'}`}>
                      <X className={`w-8 h-8 ${isCanceling ? 'text-white' : 'text-white/40'}`} />
                    </div>
                    <span className={`text-[13px] font-medium tracking-wider ${isCanceling ? 'text-red-500' : 'text-white/60'}`}>
                      {isCanceling ? '松开取消' : '上滑取消'}
                    </span>
                  </motion.div>

                  <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
                  
                  {/* Glowing Orbs - Larger and more dynamic */}
                  <motion.div
                    className={`absolute bottom-[-10%] left-[-10%] w-[120vw] h-[60vh] rounded-full filter blur-[100px] opacity-40 mix-blend-screen transition-colors duration-500 ${isCanceling ? 'bg-red-600' : 'bg-[#0086E6]'}`}
                    animate={{ 
                      scale: [1, 1.2, 1],
                      x: [-20, 20, -20],
                      y: [0, -30, 0]
                    }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.div
                    className={`absolute bottom-[-10%] right-[-10%] w-[120vw] h-[60vh] rounded-full filter blur-[100px] opacity-30 mix-blend-screen transition-colors duration-500 ${isCanceling ? 'bg-orange-600' : 'bg-[#8E54E9]'}`}
                    animate={{ 
                      scale: [1.1, 0.9, 1.1],
                      x: [20, -20, 20],
                      y: [-20, 10, -20]
                    }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                  />

                  {/* Rising Large Streamer Particles */}
                  {Array.from({ length: 40 }).map((_, i) => (
                    <motion.div
                      key={`streamer-${i}`}
                      className={`absolute bottom-0 rounded-full transition-colors duration-500 ${isCanceling ? 'bg-white' : 'bg-white'}`}
                      style={{
                        width: Math.random() * 8 + 2 + 'px',
                        height: Math.random() * 20 + 10 + 'px',
                        left: `${Math.random() * 100}%`,
                        opacity: Math.random() * 0.5 + 0.2,
                        filter: 'blur(1px)',
                      }}
                      initial={{ y: 0, opacity: 0 }}
                      animate={{
                        y: [-20, -Math.random() * 500 - 200],
                        opacity: [0, 1, 0],
                        scaleX: [1, 0.5, 1],
                        scaleY: [1, 2, 1]
                      }}
                      transition={{
                        duration: Math.random() * 2 + 1,
                        repeat: Infinity,
                        delay: Math.random() * 2,
                        ease: "easeOut"
                      }}
                    />
                  ))}

                  {/* Center Energy Core */}
                  <motion.div 
                    className={`absolute bottom-[-20%] left-1/2 -translate-x-1/2 w-[60vw] h-[40vh] rounded-full filter blur-[60px] opacity-60 mix-blend-overlay transition-colors duration-500 ${isCanceling ? 'bg-red-400' : 'bg-cyan-400'}`}
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.5, repeat: Infinity, ease: "easeInOut" }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
