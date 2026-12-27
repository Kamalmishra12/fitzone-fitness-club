import { Link } from 'react-router-dom';
import { Dumbbell, Instagram, Youtube, Facebook, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <Link to="/" className="brand" style={{ marginBottom: 16 }}>
              <span className="brand-mark">
                <Dumbbell size={19} strokeWidth={2.5} />
              </span>
              <span>
                FITZONE <span className="brand-sub">CLUB</span>
              </span>
            </Link>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 320 }}>
              Performance-driven strength, conditioning, and recovery club engineered for lasting physical transformation.
            </p>
            <div className="social-row">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Instagram">
                <Instagram size={17} />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="YouTube">
                <Youtube size={17} />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Facebook">
                <Facebook size={17} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul className="footer-links">
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/programs">Workout Programs</Link></li>
              <li><Link to="/trainers">Expert Trainers</Link></li>
              <li><Link to="/plans">Membership Plans</Link></li>
              <li><Link to="/bmi">BMI Calculator</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Club Hours</h4>
            <ul className="footer-links">
              <li>Mon – Fri: 5:30 AM – 10:30 PM</li>
              <li>Saturday: 6:00 AM – 9:30 PM</li>
              <li>Sunday: 7:00 AM – 7:00 PM</li>
              <li style={{ marginTop: 8 }}>
                <Link to="/login">Member Portal</Link>
              </li>
              <li>
                <Link to="/contact">Book a Facility Tour</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Visit Us</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
                <MapPin size={16} color="#a3ff12" style={{ flexShrink: 0, marginTop: 4 }} />
                <span>42, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038</span>
              </li>
              <li style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
                <Phone size={16} color="#a3ff12" style={{ flexShrink: 0 }} />
                <a href="tel:+918045678900">+91 80 4567 8900</a>
              </li>
              <li style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
                <Mail size={16} color="#a3ff12" style={{ flexShrink: 0 }} />
                <a href="mailto:hello@fitzoneclub.in">hello@fitzoneclub.in</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} FITZONE FITNESS CLUB. All rights reserved.</span>
          <span>Strength · Discipline · Transformation</span>
        </div>
      </div>
    </footer>
  );
}
