import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Components/Sidebar";
import Header from "./Components/Header";

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("medikto_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });
  const location = useLocation();

  // Auto-close mobile drawer on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleToggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("medikto_sidebar_collapsed", String(next));
      } catch {}
      return next;
    });
  };

  return (
    <div className="bg-[#F5F7FB] min-h-screen flex flex-col md:flex-row">
      {/* SIDEBAR (Responsive drawer on mobile, fixed & collapsible on desktop) */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* MAIN CONTENT AREA */}
      <div
        className={`flex-1 flex flex-col min-h-screen min-w-0 max-w-full overflow-x-hidden transition-[margin] duration-200 ease-in-out ${
          sidebarCollapsed ? "md:ml-[78px]" : "md:ml-[260px]"
        }`}
      >
        {/* HEADER */}
        <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

        {/* PAGE CONTENT */}
        <main className="p-3 sm:p-5 md:p-6 lg:p-8 flex-1 min-w-0 max-w-full">
          {children}
        </main>
      </div>
    </div>
  );
}