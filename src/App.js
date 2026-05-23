// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar"; 
import Home from "./pages/Home";           
import Cakes from "./pages/Cakes";         

function App() {
  return (
    <Router>
      <Navbar /> {/* හැම පේජ් එකකටම උඩින් Navbar එක එකම විදිහට පෙනේවි */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cakes" element={<Cakes />} />
      </Routes>
    </Router>
  );
}

export default App;