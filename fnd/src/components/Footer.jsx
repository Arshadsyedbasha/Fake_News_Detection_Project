import React, { useRef } from "react";
import "./Footer.css";
import logo from '../assets/logo3.png';
import emailjs from "emailjs-com";
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn } from "react-icons/fa";

const Footer = () => {
  const form = useRef();

  const sendEmail = (e) => {
    e.preventDefault();

    emailjs.sendForm(
      "service_k65qz6r",         // Replace with your service ID
      "template_a0o1hdn",        // Replace with your template ID
      form.current,
      "K_g1LxxKDQ1DAg0oZ"        // Replace with your public key
    )
    .then((result) => {
        console.log("SUCCESS!", result.text);
        alert("Subscribed successfully!");
        form.current.reset();
    }, (error) => {
        console.error("FAILED...", error.text);
        alert("Something went wrong. Try again later.");
    });
  };

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-logo">
          <img src={logo} alt="Logo" />
        </div>

        <div className="footer-columns">
          <div className="footer-column">
            <h4>Company</h4>
            <a href="#">About</a>
            <a href="#">Contact</a>
            <a href="#">Careers</a>
            <a href="#">Press</a>
          </div>
          <div className="footer-column">
            <h4>Categories</h4>
            <a href="#">Fact Checks</a>
            <a href="#">News</a>
            <a href="#">Entertainment</a>
            <a href="#">Politics</a>
          </div>
          <div className="footer-column">
            <h4>More</h4>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Use</a>
            <a href="#">Ad Choices</a>
            <a href="#">Newsletter</a>
          </div>

          <div className="footer-column subscribe">
            <h4>Subscribe</h4>
            <form ref={form} onSubmit={sendEmail}>
              <input type="email" name="user_email" placeholder="Your email address" required />
              <button type="submit">Subscribe</button>
            </form>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="social-icons">
          <a href="#"><FaFacebookF /></a>
          <a href="#"><FaTwitter /></a>
          <a href="#"><FaInstagram /></a>
          <a href="#"><FaLinkedinIn /></a>
        </div>
        <p>© {new Date().getFullYear()} FND. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
