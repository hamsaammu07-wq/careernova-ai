import { Link, useLocation, useNavigate } from 'react-router-dom';
import { scrollToHomeSection } from '../../utils/scrollNavigation';

export default function Footer() {
  const year = new Date().getFullYear();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <div className="footer__brand-name">CareerNova AI</div>
            <div className="footer__tagline">Your Skills. Your Future. Your Career.</div>
            <p className="footer__about">
              An AI-powered job portal engineered to align verified talent with modern
              technology, data, cloud, and enterprise opportunities.
            </p>
          </div>

          <div>
            <h3 className="footer__heading">Explore</h3>
            <ul className="footer__list">
              <li>
                <Link to="/" className="footer__link">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/jobs" className="footer__link">
                  Find Jobs
                </Link>
              </li>
              <li>
                <Link to="/companies" className="footer__link">
                  Companies
                </Link>
              </li>
              <li>
                <Link to="/resources" className="footer__link">
                  Career Resources
                </Link>
              </li>
              <li>
                <Link to="/about" className="footer__link">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Popular Tracks</h3>
            <ul className="footer__list">
              <li>
                <Link to="/jobs?category=java-developer" className="footer__link">
                  Java Developer
                </Link>
              </li>
              <li>
                <Link to="/jobs?category=full-stack-development" className="footer__link">
                  Full Stack Development
                </Link>
              </li>
              <li>
                <Link to="/jobs?category=ai-machine-learning" className="footer__link">
                  AI and Machine Learning
                </Link>
              </li>
              <li>
                <Link to="/jobs?category=cloud-computing" className="footer__link">
                  Cloud Computing
                </Link>
              </li>
              <li>
                <Link to="/jobs?category=cybersecurity" className="footer__link">
                  Cybersecurity
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Account</h3>
            <ul className="footer__list">
              <li>
                <Link to="/login" className="footer__link">
                  Candidate & Employer Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="footer__link">
                  Create Account
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  className="footer__link"
                  style={{ background: 'none', border: 0, padding: 0, font: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                  onClick={() => scrollToHomeSection('how-it-works', navigate, location.pathname)}
                >
                  How CareerNova AI Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer__link"
                  style={{ background: 'none', border: 0, padding: 0, font: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                  onClick={() => scrollToHomeSection('ai-features', navigate, location.pathname)}
                >
                  AI Career Features
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {year} CareerNova AI. All rights reserved.</span>
          <span>Sample visual preview data is separated from live backend API services.</span>
        </div>
      </div>
    </footer>
  );
}
