import "./Footer.css";

export const Footer = () => (
  <footer className="footer">
    <div className="container footer__inner">
      <p>Built with React, Three.js & GSAP</p>
      <p className="footer__copy">© {new Date().getFullYear()} Portfolio. All rights reserved.</p>
    </div>
  </footer>
);
