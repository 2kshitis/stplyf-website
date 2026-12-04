
"use client";
import AIWorkflow from "@/components/AIWorkflow";
import AIAssistant from "@/components/AIAssistant";
import ContactSection from "@/components/ContactSection";
import { useState } from "react";
import dynamic from "next/dynamic";
import CinematicStatement from "@/components/CinematicStatement";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDown,
  BrainCircuit,
  Workflow,
  Code2,
  Orbit,
  Menu,
  X,
  ChevronRight,
  BarChart3,
  Headphones,
  FileSearch,
  GraduationCap,
  Building2,
  ShoppingBag,
  Factory,
} from "lucide-react";

const NeuralScene = dynamic(
  () => import("@/components/NeuralScene"),
  {
    ssr: false,
    loading: () => <div className="neural-placeholder" />,
  }
);

const services = [
  {
    number: "01",
    title: "Artificial Intelligence",
    description:
      "Intelligent agents, generative AI and knowledge systems designed to solve real business problems.",
    icon: BrainCircuit,
  },
  {
    number: "02",
    title: "Automation",
    description:
      "Reduce repetitive work with intelligent workflows and connected business systems.",
    icon: Workflow,
  },
  {
    number: "03",
    title: "Software",
    description:
      "Modern web applications, scalable backend systems and purpose-built digital solutions.",
    icon: Code2,
  },
  {
    number: "04",
    title: "Innovation",
    description:
      "Exploring emerging technologies to create smarter and more useful digital experiences.",
    icon: Orbit,
  },
];

const products = [
  {
    name: "StpLYF AI",
    description:
      "A guided assistant that helps you explore business workflows; live AI is coming later.",
    icon: Headphones,
    status: "Guided browser beta",
  },
  {
    name: "StpLYF Flow",
    description:
      "Connect your business processes and automate repetitive tasks.",
    icon: Workflow,
    status: "Browser beta",
  },
  {
    name: "StpLYF Data",
    description:
      "Transform business data into meaningful insights and actionable reports.",
    icon: BarChart3,
    status: "Browser beta",
  },
  {
    name: "StpLYF Knowledge",
    description:
      "Find useful answers across your organization's documents and knowledge.",
    icon: FileSearch,
    status: "Browser beta",
  },
];

const industries = [
  {
    name: "Education",
    description: "Student enquiries and admission assistance.",
    icon: GraduationCap,
  },
  {
    name: "Real Estate",
    description: "Lead management and customer communication.",
    icon: Building2,
  },
  {
    name: "Retail & E-commerce",
    description: "Customer support and sales intelligence.",
    icon: ShoppingBag,
  },
  {
    name: "Manufacturing",
    description: "Reporting and operational automation.",
    icon: Factory,
  },
];

const links = [
  { name: "Home", href: "#home" },
  { name: "Services", href: "#services" },
  { name: "Products", href: "#products" },
  { name: "Workspace", href: "/workspace" },
  { name: "Pricing", href: "/pricing" },
  { name: "Account", href: "/account" },
  { name: "Solutions", href: "#solutions" },
  { name: "About", href: "#about" },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduced = useReducedMotion();

  const reveal = {
    initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: reduced ? 0 : 0.7 },
  };

  return (
    <main>
      <header className="navbar">
        <a href="#home" className="brand" aria-label="StpLYF home">
          Stp<span>LYF</span><sup>.</sup>
        </a>

        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <a key={link.name} href={link.href}>
              {link.name}
            </a>
          ))}
        </nav>

        <a href="#contact" className="nav-cta">
          Get in touch <ArrowUpRight size={15} />
        </a>

        <button
          className="menu-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        {menuOpen && (
          <nav id="mobile-navigation" className="mobile-nav">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
            <a href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
          </nav>
        )}
      </header>

      <section id="home" className="hero">
        <div className="hero-grid" />

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: reduced ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.9 }}
        >
          <div className="eyebrow">
            <span className="status-dot" />
            ENGINEERING A SMARTER TOMORROW
          </div>

          <h1>
            Simplify work.
            <br />
            <span>Amplify life.</span>
          </h1>

          <p>
            We are building intelligent technology that simplifies
            business operations, unlocks new possibilities and
            creates more time for what matters.
          </p>

          <div className="hero-actions">
            <a href="#products" className="primary-button">
              Explore our products <ArrowUpRight size={18} />
            </a>

            <a href="#about" className="secondary-button">
              Discover StpLYF <ChevronRight size={17} />
            </a>
          </div>
        </motion.div>

        <NeuralScene />

        <div className="hero-bottom">
          <span>INTELLIGENCE WITH PURPOSE</span>
          <a href="#services" aria-label="Scroll to services">
            <ArrowDown size={20} />
          </a>
          <span>01 — 04</span>
        </div>
      </section>

      <div className="technology-strip">
        <span>ARTIFICIAL INTELLIGENCE</span>
        <i />
        <span>AUTOMATION</span>
        <i />
        <span>SOFTWARE</span>
        <i />
        <span>INNOVATION</span>
      </div>

      <section id="services" className="section">
        <motion.div {...reveal} className="section-heading">
          <div className="eyebrow">01 / WHAT WE DO</div>
          <h2>
            Complex problems.
            <br />
            <span>Intelligent solutions.</span>
          </h2>
          <p>
            Four core disciplines. One purpose:
            making technology work better for people.
          </p>
        </motion.div>

        
<div className="service-grid">
  {services.map((service) => {
    const Icon = service.icon;

    return (
      <motion.article
        key={service.number}
        {...reveal}
        className="service-card"
      >
        <div key="header" className="card-top">
          <Icon size={32} strokeWidth={1.4} />
          <span>{service.number}</span>
        </div>

        <h3 key="title">{service.title}</h3>

        <p key="description">{service.description}</p>
      </motion.article>
    );
  })}
</div>

      </section>
      <CinematicStatement />
      <section id="products" className="section products-section">
        <motion.div {...reveal} className="section-heading">
          <div className="eyebrow">02 / OUR ECOSYSTEM</div>
          <h2>
            Meet the future
            <br />
            <span>of intelligent work.</span>
          </h2>
          <p>
            A growing ecosystem of browser-based tools and AI concepts,
            with cloud-powered features still in development.
          </p>
        </motion.div>

        
<div className="product-grid">
  {products.map((product) => {
    const Icon = product.icon;

    return (
      <motion.article
        key={product.name}
        {...reveal}
        className="product-card"
      >
        <div key="icon" className="product-icon">
          <Icon size={38} strokeWidth={1.3} />
        </div>

        <div key="status" className="product-status">
          {product.status}
        </div>

        <h3 key="title">{product.name}</h3>

        <p key="description">{product.description}</p>
        <a href="/workspace" className="workspace-link">Open browser workspace <ArrowUpRight size={16} /></a>
      </motion.article>
    );
  })}
</div>

      </section>
      <AIWorkflow />
      <AIAssistant />
      <section id="solutions" className="section">
        <motion.div {...reveal} className="section-heading">
          <div className="eyebrow">03 / INDUSTRIES</div>
          <h2>
            Built around
            <br />
            <span>real business needs.</span>
          </h2>
        </motion.div>

        
<div className="industry-grid">
  {industries.map((industry) => {
    const Icon = industry.icon;

    return (
      <motion.article
        key={industry.name}
        {...reveal}
        className="industry-card"
      >
        <Icon key="icon" size={26} strokeWidth={1.5} />

        <div key="content">
          <h3>{industry.name}</h3>
          <p>{industry.description}</p>
        </div>
      </motion.article>
    );
  })}
</div>

      </section>

      <section id="about" className="section about-section">
        <motion.div {...reveal}>
          <div className="eyebrow">04 / OUR PURPOSE</div>

          <h2>
            Technology should
            <br />
            <span>simplify life.</span>
          </h2>

          <p>
            StpLYF is an emerging technology venture focused on
            artificial intelligence, automation, software and
            innovation. Our mission is to make intelligent
            technology accessible, practical and meaningful
            for businesses.
          </p>

          <div className="about-signature">
            Stp<span>LYF</span>.
          </div>
        </motion.div>
      </section>

      <ContactSection />

      <footer className="footer">
        <div>
          <a href="#home" className="brand">
            Stp<span>LYF</span>.
          </a>
          <p>SIMPLIFY WORK. AMPLIFY LIFE.</p>
        </div>

        <div className="footer-links">
          <a href="#services">Services</a>
          <a href="#products">Products</a>
          <a href="#about">About</a>
        </div>

        <div className="copyright">
  © 2026 StpLYF. All rights reserved.
</div>
      </footer>
    </main>
  );
}
