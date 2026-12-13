import { HashRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import People from "./pages/People";
import PersonProfile from "./pages/PersonProfile";
import Places from "./pages/Places";
import About from "./pages/About";
import Footer from "./components/Footer";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/people" element={<People />} />
        <Route path="/people/:personId" element={<PersonProfile />} />
        <Route path="/places" element={<Places />} />
        <Route path="/about" element={<About />} />
      </Routes>
      <Footer />
    </HashRouter>
  );
}
