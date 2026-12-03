import { useState } from 'react';
import ReserveDialog from './components/ReserveDialog.jsx';
import gsap from 'gsap';
import { ScrollTrigger, SplitText } from "gsap/all";

import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Cocktails from './components/Cocktails.jsx'
import About from './components/About.jsx'
import Art from './components/Art.jsx'
import Menu from './components/Menu.jsx'
import Contact from './components/Contact.jsx'

gsap.registerPlugin(ScrollTrigger, SplitText);

const App = () => {
 const [reserveOpen, setReserveOpen] = useState(false);
 const openReserve = () => setReserveOpen(true);
 return (
	<main>
	 <Navbar onReserve={openReserve} />
	 <Hero />
	 <Cocktails />
	 <About />
	 <Art />
	 <Menu />
	 <Contact onReserve={openReserve} />
   {reserveOpen && <ReserveDialog onClose={() => setReserveOpen(false)} />}
	</main>
 )
}

export default App
