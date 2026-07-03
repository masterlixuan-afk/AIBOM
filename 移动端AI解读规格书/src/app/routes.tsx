import { createBrowserRouter } from "react-router";
import { Navigate, Outlet } from "react-router";
import { FullAIChatPage } from "./pages/FullAIChatPage";
import { FullAIChatPageV2 } from "./pages/FullAIChatPageV2";
import FullBOMResultsPage from "./pages/FullBOMResultsPage";
import LandscapeBOMPage from "./pages/LandscapeBOMPage";
import BOMReplacementPage from "./pages/BOMReplacementPage";
import BOMHomePage from "./pages/BOMHomePage";
import BOMUploadPage from "./pages/BOMUploadPage";
import WechatBOMUploadPage from "./pages/WechatBOMUploadPage";
import { PageSwitcher } from "./components/PageSwitcher";
import { PhoneFrame } from "./components/PhoneFrame";

function PrototypeShell() {
  return (
    <>
      <PageSwitcher />
      <Outlet />
    </>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: PrototypeShell,
    children: [
      {
        Component: PhoneFrame,
        children: [
          {
            index: true,
            element: <Navigate to="/chat" replace />,
          },
          {
            path: "chat",
            Component: FullAIChatPage,
          },
          {
            path: "chat-v2",
            Component: FullAIChatPageV2,
          },
          {
            path: "bom-landscape",
            Component: LandscapeBOMPage,
          },
          {
            path: "bom-results",
            Component: FullBOMResultsPage,
          },
          {
            path: "bom",
            Component: BOMHomePage,
          },
          {
            path: "bom-upload",
            Component: BOMUploadPage,
          },
          {
            path: "bom-wechat-upload",
            Component: WechatBOMUploadPage,
          },
          {
            path: "bom-replace",
            Component: BOMReplacementPage,
          },
        ],
      },
    ],
  },
]);
