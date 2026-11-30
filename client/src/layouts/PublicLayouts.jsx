import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const PublicLayouts = () => {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-white">
      {/* NAVBAR */}
      <Navbar />

      {/* PUBLIC PAGE CONTENT */}
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>

      {/* PREMIUM FOOTER */}
      <Footer />
    </div>
  );
};

export default PublicLayouts;
