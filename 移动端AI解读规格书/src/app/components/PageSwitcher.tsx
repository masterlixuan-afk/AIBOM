import { Copy, RotateCw } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

const pages = [
  { path: "/chat", label: "Chat", display: "/chat" },
  { path: "/bom", label: "BOM 配单主页", display: "/bom" },
  { path: "/bom-wechat-upload", label: "微信文件上传", display: "/bom-wechat-upload" },
  { path: "/bom-results", label: "BOM 匹配清单", display: "/bom-results" },
  { path: "/bom-replace", label: "更换匹配商品", display: "/bom-replace" },
  { path: "/bom-landscape", label: "BOM 横屏", display: "/bom-landscape" },
];

export function PageSwitcher() {
  const location = useLocation();
  const navigate = useNavigate();
  const activePage = pages.find((page) => page.path === location.pathname) ?? pages[0];

  const copyCurrentUrl = async () => {
    await navigator.clipboard?.writeText(window.location.href);
  };

  return (
    <div className="fixed left-0 right-0 top-0 z-[10000] h-12 bg-white/95 border-b border-gray-100 flex items-center justify-center px-3 backdrop-blur">
      <div className="h-9 w-full max-w-[480px] rounded-full bg-[#F5F5F5] border border-gray-200 flex items-center gap-2 px-3 shadow-sm">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="w-6 h-6 flex items-center justify-center rounded-full text-gray-500 active:bg-gray-200"
          aria-label="Reload"
          title="Reload"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1 min-w-0 flex items-center gap-1">
          <span className="text-[12px] text-gray-400">/</span>
          <select
            value={activePage.path}
            onChange={(event) => navigate(event.target.value)}
            className="w-full bg-transparent text-[13px] text-gray-900 font-medium outline-none appearance-none truncate cursor-pointer"
            aria-label="Switch page"
            title="Switch page"
          >
            {pages.map((page) => (
              <option key={page.path} value={page.path}>
                {page.display.replace("/", "")} - {page.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={copyCurrentUrl}
          className="w-6 h-6 flex items-center justify-center rounded-full text-gray-500 active:bg-gray-200"
          aria-label="Copy URL"
          title="Copy URL"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
