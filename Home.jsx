import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Modal,
  Button,
  Container,
  Row,
  Col,
  Card,
  Form,
  InputGroup,
  Alert,
  Nav,
} from "react-bootstrap";
import { motion, AnimatePresence } from "framer-motion";

// Sample testimonials data
const testimonials = [
  { name: "Dr. Sarah Lee", role: "Cardiologist", quote: "EncryptedMed has revolutionized how I manage prescriptions — secure, fast, and reliable!" },
  { name: "James Parker", role: "Patient", quote: "I love being able to access my prescriptions on my phone anytime. The privacy matters to me." },
  { name: "Dr. Ahmed Khan", role: "Neurologist", quote: "The ease of use and encryption standards make this system the best choice for my practice." },
  { name: "Lisa Chen", role: "Pharmacist", quote: "Verifying prescriptions has never been easier. The digital signatures ensure authenticity and security." },
];

// Stats for animated count up
const stats = [
  { label: "Prescriptions Processed", count: 12500, icon: "📝" },
  { label: "Doctors Registered", count: 850, icon: "👨‍⚕️" },
  { label: "Patients Served", count: 23400, icon: "🧑‍🤝‍🧑" },
  { label: "Pharmacists Verified", count: 420, icon: "💊" },
];

// FAQ for live search
const faq = [
  { question: "Is my medical data safe?", answer: "Absolutely! We use end-to-end encryption to protect your information." },
  { question: "Can I access prescriptions offline?", answer: "Prescriptions require internet access for security, but once downloaded, you can view them offline." },
  { question: "How do I reset my password?", answer: "Use the 'Forgot Password' link on the login page to reset your password securely." },
  { question: "Can doctors and patients communicate directly?", answer: "Yes, our platform allows secure messaging between doctors and patients." },
  { question: "How do pharmacists verify prescriptions?", answer: "Pharmacists can scan QR codes or use prescription IDs to verify authenticity in real-time." },
];

// CountUp hook
function useCountUp(end, duration = 2000) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    let increment = end / (duration / 30);
    const interval = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(interval);
      } else {
        setCount(Math.floor(start));
      }
    }, 30);
    return () => clearInterval(interval);
  }, [end, duration]);
  return count;
}

export default function Home() {
  const prefersDark = window.matchMedia("(prefers-color-scheme: light)").matches;
  const [darkMode, setDarkMode] = useState(prefersDark);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const [newsletterError, setNewsletterError] = useState("");
  const [showContact, setShowContact] = useState(false);
  const [contactStep, setContactStep] = useState(1);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactErrors, setContactErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredFaq, setFilteredFaq] = useState(faq);

  const contactModalRef = useRef(null);

  // Rotate testimonials every 7s
  useEffect(() => {
    const interval = setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  // Filter FAQ based on search term
  useEffect(() => {
    if (!searchTerm.trim()) setFilteredFaq(faq);
    else {
      const lower = searchTerm.toLowerCase();
      setFilteredFaq(faq.filter(item =>
        item.question.toLowerCase().includes(lower) ||
        item.answer.toLowerCase().includes(lower)
      ));
    }
  }, [searchTerm]);

  // Newsletter form submit
  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    setNewsletterError("");
    if (!newsletterEmail.match(/^\S+@\S+\.\S+$/)) {
      setNewsletterError("Please enter a valid email address.");
      return;
    }
    setNewsletterSuccess(true);
    setNewsletterEmail("");
    setTimeout(() => setNewsletterSuccess(false), 4000);
  };

  // Contact modal validation
  const validateContactStep = () => {
    let errors = {};
    if (contactStep === 1 && !contactForm.name.trim()) errors.name = "Please enter your name";
    if (contactStep === 2 && !contactForm.email.match(/^\S+@\S+\.\S+$/)) errors.email = "Please enter a valid email address";
    if (contactStep === 3 && !contactForm.message.trim()) errors.message = "Please enter a message";
    setContactErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const nextContactStep = () => {
    if (validateContactStep()) {
      if (contactStep < 3) setContactStep(contactStep + 1);
      else {
        alert(`Thanks, ${contactForm.name}! Your message has been received.`);
        setContactForm({ name: "", email: "", message: "" });
        setContactStep(1);
        setShowContact(false);
      }
    }
  };

  const prevContactStep = () => { if (contactStep > 1) setContactStep(contactStep - 1); };

  const counts = stats.map(stat => useCountUp(stat.count, 2500));

  const bgStyle = {
    background: darkMode ? "linear-gradient(135deg, #121b38 0%, #1c2a65 100%)" : "linear-gradient(135deg, #e3f2fd 0%, #e0f7fa 100%)",
    minHeight: "100vh",
    color: darkMode ? "#eee" : "#222",
    paddingTop: "3rem",
    paddingBottom: "3rem",
    transition: "background 0.5s, color 0.5s",
  };

  return (
    <div style={bgStyle} role="main" aria-label="Encrypted Medical Prescription And Data Management System homepage">
      <Container className={`shadow-lg p-5 rounded-4 ${darkMode ? "bg-dark text-light" : "bg-white text-dark"}`} style={{ maxWidth: 960, border: darkMode ? "1px solid #3949ab" : "1px solid #e0e0e0" }}>
        
        {/* Navigation */}
        <Nav fill variant="tabs" activeKey="#" className="mb-4 justify-content-center" role="navigation">
          {["home", "features", "testimonials", "stats", "faq", "newsletter"].map(section => (
            <Nav.Item key={section}>
              <Nav.Link
                href={`#${section}`}
                onClick={(e) => { e.preventDefault(); document.getElementById(section)?.scrollIntoView({ behavior: "smooth" }); }}
                aria-label={`Go to ${section} section`}
              >
                {section.charAt(0).toUpperCase() + section.slice(1)}
              </Nav.Link>
            </Nav.Item>
          ))}
        </Nav>

        {/* Dark Mode Toggle */}
        <div className="d-flex justify-content-end mb-3">
          <Button variant={darkMode ? "outline-light" : "outline-primary"} size="sm" onClick={() => setDarkMode(d => !d)}>
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </Button>
        </div>

        {/* Home / Portal Buttons */}
        <motion.section id="home" initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="mb-5 text-center">
          <h1 style={{ fontWeight: 700, fontSize: "2.8rem" }}>🏥 Encrypted Medical Prescription And Data Management System</h1>
          <p className="lead mt-3" style={{ fontSize: "1.2rem", maxWidth: 700, margin: "0 auto" }}>
            Empowering doctors, patients, and pharmacists with secure, encrypted digital prescriptions — accessible anytime, anywhere.
          </p>

          <div className="d-flex justify-content-center gap-3 flex-wrap mt-4">
            <Link to="/doctor/login" className="btn btn-lg btn-primary">👨‍⚕️ Doctor Login</Link>
            <Link to="/patient/login" className="btn btn-lg btn-success">🧑‍🤝‍🧑 Patient Login</Link>
            <Link to="/pharmacist-login" className="btn btn-lg btn-info">💊 Pharmacist Login</Link>
            <Link to="/admin/login" className="btn btn-lg btn-warning">🏢 Admin Login</Link>
          </div>
        </motion.section>

        {/* Features */}
        <motion.section id="features" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="mb-5">
          <h2 className="fw-bold mb-4 text-center text-primary">Why Choose EncryptedMed?</h2>
          <Row xs={1} md={2} className="g-4">
            {[
              { title: "🔐 Data Security", desc: "End-to-end encryption ensuring your medical data stays private and secure." },
              { title: "📲 Anywhere Access", desc: "Access prescriptions from any device with 24/7 availability." },
              { title: "⚡ Fast & Reliable", desc: "Optimized for speed and reliability with real-time data syncing." },
              { title: "🩺 User Friendly", desc: "Clean and intuitive interface designed for doctors, patients, and pharmacists." },
              { title: "💊 Pharmacy Integration", desc: "Seamless prescription verification for pharmacists with QR code scanning." },
              { title: "🔒 Digital Signatures", desc: "Secure digital signatures prevent prescription forgery and ensure authenticity." },
            ].map(({ title, desc }, i) => (
              <Col key={i}>
                <Card className={`h-100 shadow-sm ${darkMode ? "bg-secondary text-light" : ""}`} style={{ borderRadius: "12px" }}>
                  <Card.Body>
                    <Card.Title className="fw-bold">{title}</Card.Title>
                    <Card.Text>{desc}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </motion.section>

        {/* Stats */}
        <motion.section id="stats" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="mb-5">
          <h2 className="fw-bold mb-4 text-center text-primary">Our Impact So Far</h2>
          <Row xs={2} md={4} className="text-center">
            {stats.map(({ label, icon }, i) => (
              <Col key={i} className="mb-3">
                <div className={`display-4 fw-bold ${darkMode ? "text-light" : "text-primary"}`} aria-live="polite" aria-atomic="true">
                  {icon} {counts[i].toLocaleString()}
                </div>
                <div className="text-muted">{label}</div>
              </Col>
            ))}
          </Row>
        </motion.section>

        {/* Testimonials */}
        <motion.section id="testimonials" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="mb-5">
          <h2 className="fw-bold mb-4 text-center text-primary">What Our Users Say</h2>
          <AnimatePresence mode="wait">
            <motion.div key={testimonialIndex} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.7 }} className={`p-4 rounded-4 shadow ${darkMode ? "bg-secondary text-light" : "bg-light text-dark"}`} style={{ maxWidth: 700, margin: "0 auto" }}>
              <blockquote style={{ fontStyle: "italic", fontSize: "1.15rem" }}>
                “{testimonials[testimonialIndex].quote}”
              </blockquote>
              <footer className="fw-bold mt-3">— {testimonials[testimonialIndex].name}, <span className="text-muted" style={{ fontWeight: 400 }}>{testimonials[testimonialIndex].role}</span></footer>
            </motion.div>
          </AnimatePresence>
        </motion.section>

        {/* FAQ */}
        <motion.section id="faq" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="mb-5">
          <h2 className="fw-bold mb-4 text-center text-primary">Frequently Asked Questions</h2>
          <Form.Group controlId="faqSearch" className="mb-3">
            <Form.Control type="search" placeholder="Search FAQs..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </Form.Group>
          {filteredFaq.length === 0 ? (
            <p className="text-center fst-italic">No matching questions found.</p>
          ) : (
            <div>
              {filteredFaq.map(({ question, answer }, i) => (
                <Card key={i} className={`mb-2 shadow-sm ${darkMode ? "bg-secondary text-light" : ""}`}>
                  <Card.Header as="h3" style={{ fontSize: "1.1rem" }}>{question}</Card.Header>
                  <Card.Body>{answer}</Card.Body>
                </Card>
              ))}
            </div>
          )}
        </motion.section>

        {/* Newsletter */}
        <motion.section id="newsletter" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          <h2 className="fw-bold mb-4 text-center text-primary">Stay Updated — Subscribe to Our Newsletter</h2>
          <Form className="d-flex flex-column flex-sm-row justify-content-center gap-3" onSubmit={handleNewsletterSubmit}>
            <InputGroup style={{ maxWidth: 400 }} className={newsletterError ? "is-invalid" : ""}>
              <Form.Control type="email" placeholder="Enter your email" value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)} required />
              <Button type="submit" variant="primary">Subscribe</Button>
            </InputGroup>
          </Form>
          {newsletterError && <Alert variant="danger" className="mt-3">{newsletterError}</Alert>}
          {newsletterSuccess && <Alert variant="success" className="mt-3">Thank you for subscribing!</Alert>}
        </motion.section>

        {/* Contact Button */}
        <div className="text-center mt-5">
          <Button variant={darkMode ? "outline-light" : "outline-primary"} size="lg" onClick={() => setShowContact(true)}>📞 Contact Support</Button>
        </div>

        {/* Contact Modal */}
        <Modal show={showContact} onHide={() => { setShowContact(false); setContactStep(1); setContactForm({ name: "", email: "", message: "" }); setContactErrors({}); }} centered ref={contactModalRef}>
          <Modal.Header closeButton><Modal.Title>Contact Support</Modal.Title></Modal.Header>
          <Modal.Body>
            <Form>
              {contactStep === 1 && (
                <Form.Group controlId="contactName" className="mb-3">
                  <Form.Label>Your Name</Form.Label>
                  <Form.Control type="text" placeholder="Enter your full name" value={contactForm.name} onChange={(e) => setContactForm(f => ({ ...f, name: e.target.value }))} isInvalid={!!contactErrors.name} />
                  <Form.Control.Feedback type="invalid">{contactErrors.name}</Form.Control.Feedback>
                </Form.Group>
              )}
              {contactStep === 2 && (
                <Form.Group controlId="contactEmail" className="mb-3">
                  <Form.Label>Email Address</Form.Label>
                  <Form.Control type="email" placeholder="Enter your email" value={contactForm.email} onChange={(e) => setContactForm(f => ({ ...f, email: e.target.value }))} isInvalid={!!contactErrors.email} />
                  <Form.Control.Feedback type="invalid">{contactErrors.email}</Form.Control.Feedback>
                </Form.Group>
              )}
              {contactStep === 3 && (
                <Form.Group controlId="contactMessage" className="mb-3">
                  <Form.Label>Your Message</Form.Label>
                  <Form.Control as="textarea" rows={4} placeholder="Write your message here" value={contactForm.message} onChange={(e) => setContactForm(f => ({ ...f, message: e.target.value }))} isInvalid={!!contactErrors.message} />
                  <Form.Control.Feedback type="invalid">{contactErrors.message}</Form.Control.Feedback>
                </Form.Group>
              )}
            </Form>
          </Modal.Body>
          <Modal.Footer>
            {contactStep > 1 && <Button variant="secondary" onClick={prevContactStep}>← Back</Button>}
            <Button variant="primary" onClick={nextContactStep}>{contactStep < 3 ? "Next →" : "Submit"}</Button>
          </Modal.Footer>
        </Modal>

        {/* Footer */}
        <footer className="mt-5 pt-4 text-center border-top" style={{ fontSize: "0.9rem", color: darkMode ? "#aaa" : "#666" }}>
          © {new Date().getFullYear()} EncryptedMed. All rights reserved.
        </footer>
      </Container>
    </div>
  );
}