import { Outlet, useLocation } from "react-router";

export function PhoneFrame() {
  const location = useLocation();
  const isLandscape = location.pathname === "/bom-landscape";
  const isBomResults = location.pathname === "/bom-results" || location.pathname === "/bom-replace";

  return (
    <main className="prototype-stage">
      <div className={`iphone-shell ${isLandscape ? "iphone-shell-landscape" : ""} ${isBomResults ? "iphone-shell-results" : ""}`}>
        <div className="iphone-side-button iphone-side-button-left" />
        <div className="iphone-side-button iphone-side-button-right-top" />
        <div className="iphone-side-button iphone-side-button-right-bottom" />

        <div className="iphone-glass">
          <div className="prototype-phone-screen">
            <Outlet />
          </div>
        </div>
      </div>
    </main>
  );
}
