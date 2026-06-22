import React from "react"
import "./Footer.css"
import { Link } from "react-router-dom"
import { Shield, Clock, Phone, Mail, MapPin } from "lucide-react"

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <p className="footer-logo">PIMS</p>
          <p className="footer-tagline">The intelligent operating system for modern pharmacies. Unifying stock, staff, and supply chain.</p>
          <div className="footer-trust-badges">
            <span className="trust-badge"><Shield size={14} /> HIPAA Compliant</span>
            <span className="trust-badge"><Clock size={14} /> 24/7 Support</span>
          </div>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-title">Product</h4>
          <a href="#features" className="footer-link">Features</a>
          <a href="#workflow" className="footer-link">Workflow</a>
          <a href="#portals" className="footer-link">Portals</a>
          <Link to="/register" className="footer-link">Start Free Trial</Link>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-title">Company</h4>
          <a href="#about" className="footer-link">About Us</a>
          <a href="#careers" className="footer-link">Careers</a>
          <a href="#blog" className="footer-link">Blog</a>
          <a href="#contact" className="footer-link">Contact</a>
        </div>

        <div className="footer-contact">
          <h4 className="footer-title">Get in touch</h4>
          <div className="footer-contact-item">
            <Mail size={16} />
            <span>hello@pims.io</span>
          </div>
          <div className="footer-contact-item">
            <Phone size={16} />
            <span>+91-5559900199</span>
          </div>
          <div className="footer-contact-item">
            <MapPin size={16} />
            <span>123 Innovation Drive, Tech Hub, IN</span>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>© 2026 PIMS. All rights reserved.</p>
        <div className="footer-legal">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
