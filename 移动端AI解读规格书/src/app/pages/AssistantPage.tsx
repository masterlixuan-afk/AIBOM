import React, { useState, useEffect, useRef } from 'react';
import { Header } from '../components/Header';
import { MessageBubble } from '../components/MessageBubble';
import { AISheet } from '../components/InputBar';
import { ProductDetail } from '../components/ProductDetail';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Mic } from 'lucide-react';

interface Message {
  id: string;
  type: 'ai' | 'user';
  content: string;
  recommendations?: any[];
}

export const AssistantPage = () => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<'text' | 'voice'>('text');
  const [isFullChat, setIsFullChat] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', type: 'ai', content: 'HI~ 我是您的AI采购助手。您可以问我关于这款STM32核心板的参数、兼容性或寻找替换方案。' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const pendingResponseRef = useRef<number | null>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSendMessage = (text: string) => {
    if (!text.trim() || pendingResponseRef.current !== null) return;
    const newUserMsg: Message = { id: Date.now().toString(), type: 'user', content: text };
    setMessages(prev => [...prev, newUserMsg]);
    setIsLoading(true);

    // Simulate AI Response
    pendingResponseRef.current = window.setTimeout(() => {
      let aiContent = "";
      let recommendations = undefined;

      if (text.includes("5V") || text.includes("3.3V")) {
        aiContent = "适合。TPS563201DDCR 是降压型 DC-DC 芯片，输入电压范围 4.5V~17V，支持从 5V 降到 3.3V。选型时还需要确认输出电流、外围电感电容、封装焊盘和散热条件。";
      } else if (text.includes("替代") || text.includes("型号") || text.includes("TPS563200")) {
        aiContent = "以下替代料需要重点比较输入电压、输出电流、封装、引脚定义和外围参数，确认后再替换：";
        recommendations = [
          {
            model: "TPS563200DDCR",
            brand: "TI (德州仪器)",
            specs: "降压型 3A / 现货充足",
            price: "¥0.4850",
            stock: "120,000+",
            img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=200&auto=format&fit=crop"
          },
          {
            model: "SY8089AAC",
            brand: "Silergy (矽力杰)",
            specs: "降压型 3A / 性价比替代",
            price: "¥0.3200",
            stock: "85,000+",
            img: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=200&auto=format&fit=crop"
          },
          {
            model: "MP2315GJ",
            brand: "MPS (芯源系统)",
            specs: "降压型 3A / 需确认封装",
            price: "¥1.1200",
            stock: "4,200+",
            img: "https://images.unsplash.com/photo-1591405351990-4726e33df58d?q=80&w=200&auto=format&fit=crop"
          }
        ];
      } else {
        aiContent = "购买前建议重点确认：\n1. 封装规格 (SOT-23-THIN-6)\n2. 输入电压范围 (4.5V~17V)\n3. 最大输出电流 (3A)\n4. 当前现货库存及交期状态。";
      }

      const newAiMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        type: 'ai', 
        content: aiContent,
        recommendations
      };
      
      setMessages(prev => [...prev, newAiMsg]);
      setIsLoading(false);
      pendingResponseRef.current = null;
    }, 1500);
  };

  useEffect(() => {
    return () => {
      if (pendingResponseRef.current !== null) {
        window.clearTimeout(pendingResponseRef.current);
      }
    };
  }, []);

  return (
    <div className="flex justify-center bg-gray-200 min-h-screen">
      <div className="flex flex-col h-screen w-full max-w-md bg-white shadow-xl relative overflow-hidden">
        <div className="h-full">
          <Header title="商品详情" onBack={() => {}} />
          <ProductDetail 
            onOpenAI={() => {
              setSheetMode('text');
              setIsSheetOpen(true);
            }}
            onVoiceFinish={(text) => {
              handleSendMessage(text);
              setSheetMode('text'); // Switch back to text for the sheet
              setIsSheetOpen(true);
            }}
          />
        </div>

        <AISheet 
          isOpen={isSheetOpen} 
          onClose={() => setIsSheetOpen(false)}
          onSend={(text) => {
            handleSendMessage(text);
          }}
          initialMode={sheetMode}
          messages={messages}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};
