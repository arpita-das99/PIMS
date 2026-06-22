import React, { useState, useEffect } from "react"
import "./Navbar.css"
import { Link } from "react-router-dom"


const Navbar = () => {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home",  "features", "about", "contact"];
      let current = "home";

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 100) {
            current = section;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className="navbar">
      <div className="nav-logo">
        <span className="nav-logo-text">PIMS</span>
      </div>

      <div className="nav-links">
        <a href="#home" className={`nav-link ${activeSection === 'home' ? 'active' : ''}`}>Home</a>
        <a href="#features" className={`nav-link ${activeSection === 'features' ? 'active' : ''}`}>Features</a>
        <a href="#about" className={`nav-link ${activeSection === 'about' ? 'active' : ''}`}>About</a>
        <a href="#contact" className={`nav-link ${activeSection === 'contact' ? 'active' : ''}`}>Contact</a>
      </div>

      <div className="nav-auth">
        <Link to="/login" className="nav-login-btn">Login</Link>
        <Link to="/register" className="nav-register-btn">Start Free Trial</Link>
      </div>
    </nav>
  )
}

export default Navbar
