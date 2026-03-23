import { useState } from "react";
import Header from "./Header";
import Navigation from "./Navigation";
import Footer from "./Footer";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex">
      <Navigation
        isOpen={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />

      <div className="flex flex-col flex-1 overflow-hidden lg:ml-72">

        {/* Header stays fixed */}
        <Header toggleSidebar={() => setSidebarOpen(v => !v)} />

        {/* ✅ Scroll container now holds BOTH content + footer */}
        

          <main className="flex-1 p-4 ">
            <Outlet />
          </main>

          {/* ✅ Footer now scrolls into view naturally */}
          <Footer />

        

      </div>
    </div>
  );
};

export default MainLayout;
