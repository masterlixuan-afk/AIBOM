import React from "react";
import { 
  ChevronLeft, 
  Mic, 
  Smile,
  PlusCircle,
  User
} from "lucide-react";

export default function AssistantPage() {
  return (
    <div className="flex flex-col h-screen bg-[#F6F6F6] font-sans max-w-[480px] mx-auto overflow-hidden relative shadow-2xl">
      {/* Header / Navigation Bar */}
      <header className="bg-white h-12 flex items-center px-4 shrink-0 relative border-b border-[#EEEEEE]">
        <ChevronLeft className="text-[#333333] cursor-pointer absolute left-4" size={28} strokeWidth={1.5} />
        <h1 className="w-full text-center text-[17px] font-medium text-[#333333]">AI智能助手</h1>
      </header>

      {/* Chat Content */}
      <main className="flex-1 overflow-y-auto p-4 space-y-5 flex flex-col">
        {/* AI Message */}
        <div className="flex items-start mt-2">
          <div className="relative mt-0.5">
            <div className="bg-white p-3.5 rounded-[8px] text-[15px] leading-[1.6] text-[#333333] max-w-[270px] break-words whitespace-pre-wrap">
              HI~{"\n"}当前场景专注于解读规格书，欢迎随时提问
            </div>
            {/* Triangle tail */}
            <div className="absolute top-[14px] left-[-6px] w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[6px] border-r-white"></div>
          </div>
        </div>
      </main>

      {/* Bottom Input Bar */}
      <footer className="bg-[#F6F6F6] px-3 py-2.5 flex items-center gap-3 shrink-0 pb-8">
        <Mic className="text-[#333333] shrink-0" size={28} strokeWidth={1.5} />
        
        <div className="flex-1 bg-white rounded-[6px] h-[40px] flex items-center px-3">
          <input 
            type="text" 
            placeholder="请输入..." 
            className="w-full bg-transparent text-[15px] outline-none placeholder:text-[#999999]"
          />
        </div>
        
        <Smile className="text-[#333333] shrink-0" size={28} strokeWidth={1.5} />
        <PlusCircle className="text-[#333333] shrink-0" size={28} strokeWidth={1.5} />
      </footer>
    </div>
  );
}
