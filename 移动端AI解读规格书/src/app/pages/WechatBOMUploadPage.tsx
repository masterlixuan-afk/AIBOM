import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router";

export default function WechatBOMUploadPage() {
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col bg-white font-sans text-[#1C1C1E]">
      <header className="shrink-0 bg-white px-4 pb-3 pt-2">
        <div className="flex h-9 items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-[12px] font-semibold text-[#1C1C1E]"
          >
            <ChevronLeft className="h-4 w-4" />
            AI BOM 配单
          </button>
          <div className="flex items-center gap-1.5">
            <span className="h-3.5 w-1.5 rounded-sm bg-[#1C1C1E]" />
            <span className="h-5 w-2 rounded-sm bg-[#1C1C1E]" />
            <span className="text-[14px] font-semibold">5G</span>
            <span className="rounded-md bg-[#1C1C1E] px-1.5 py-0.5 text-[10px] font-bold text-white">53</span>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center px-8 pt-[150px]">
        <section className="w-full">
          <h1 className="text-[28px] font-bold leading-tight text-[#1C1C1E]">微信上传文件</h1>
          <p className="mt-4 text-[14px] leading-6 text-[#636366]">
            在本页面点击上传按钮，选择发送文件的聊天对象，选择文件并确认即可上传成功。注：已过期的文件无法上传
          </p>
        </section>

        <div className="relative flex h-[86px] w-[104px] items-end justify-center">
          <div className="absolute left-2 top-0 h-9 w-16 rounded-t-lg bg-[#CFE1FF]" />
          <div className="relative h-[66px] w-[86px] rounded-xl bg-[#1677FF] shadow-[0_8px_18px_rgba(22,119,255,0.18)]">
            <div className="absolute right-5 top-0 h-12 w-7 bg-[#DDEAFF]" />
            <div className="absolute right-5 top-9 h-0 w-0 border-l-[14px] border-r-[14px] border-t-[15px] border-l-transparent border-r-transparent border-t-[#1677FF]" />
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate("/chat", {
              state: {
                bomUploadMessage: "已从微信选择 BOM 文件：Project_BOM_List.xlsx BOM匹配",
              },
            })
          }
          className="mt-28 h-14 w-[230px] rounded-full bg-[#1677FF] text-[18px] font-semibold text-white shadow-[0_8px_18px_rgba(22,119,255,0.22)] active:scale-[0.98]"
        >
          选择聊天中的文件
        </button>

      </main>
    </div>
  );
}
