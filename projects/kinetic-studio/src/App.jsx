import { useState } from "react";
import StudioDialog from "./components/StudioDialog";
import About from "./components/About";
import Hero from "./components/Hero";
import NavBar from "./components/Navbar";
import Features from "./components/Features";
import Story from "./components/Story";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

function App() {
  const [dialog, setDialog] = useState(null);
  const openBooking = (service = "品牌广告片") => setDialog({ type: "booking", service });
  const openReel = () => setDialog({ type: "reel" });
  return (
    <main className="relative min-h-screen w-screen overflow-x-hidden">
      <NavBar onBook={() => openBooking()} />
      <Hero onWatch={openReel} />
      <About />
      <Features onBook={openBooking} onWatch={openReel} />
      <Story onBook={() => openBooking()} />
      <Contact onBook={() => openBooking()} />
      <Footer onBook={() => openBooking()} />
      {dialog && <StudioDialog dialog={dialog} onClose={() => setDialog(null)} />}
    </main>
  );
}

export default App;
