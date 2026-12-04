
"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  BrainCircuit,
  Workflow,
  Code2,
  CheckCircle2,
} from "lucide-react";

import styles from "./ContactSection.module.css";

const services = [
  {
    title: "AI Solutions",
    icon: BrainCircuit,
  },
  {
    title: "Automation",
    icon: Workflow,
  },
  {
    title: "Software",
    icon: Code2,
  },
];

export default function ContactSection() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section id="contact" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} />
            BUILD THE FUTURE WITH US
          </p>

          <h2>
            Your vision.
            <span>Our intelligence.</span>
          </h2>

          <p className={styles.description}>
            Explore how intelligent technology could
            transform your business. From AI assistants
            to automation and custom software, we are
            building solutions for a smarter tomorrow.
          </p>

          <div className={styles.services}>
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <div
                  key={service.title}
                  className={styles.service}
                >
                  <Icon size={27} />
                  <h3>{service.title}</h3>
                </div>
              );
            })}
          </div>

          <div className={styles.signature}>
            Stp<span>LYF</span>.
          </div>

          <p className={styles.tagline}>
            SIMPLIFY WORK. AMPLIFY LIFE.
          </p>
        </div>

        <div className={styles.formCard}>
          <p className={styles.formLabel}>
            EARLY ACCESS · DEMO
          </p>

          <h3>Start a conversation.</h3>

          <p className={styles.formDescription}>
            Explore our proposed contact experience.
            Use fictional details for this demonstration.
          </p>

          {submitted ? (
            <div
              className={styles.success}
              role="status"
            >
              <CheckCircle2 size={48} />

              <h3>Request preview complete.</h3>

              <p>
                Your sample request passed validation.
                No information was sent or saved.
              </p>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
              >
                Start another preview
              </button>
            </div>
          ) : (
            <form
              className={styles.form}
              onSubmit={(event) => {
                event.preventDefault();
                setSubmitted(true);
              }}
            >
              <label>
                Your name
                <input
                  type="text"
                  placeholder="Alex (sample)"
                  maxLength={100}
                  autoComplete="off"
                  required
                />
              </label>

              <label>
                Business email
                <input
                  type="email"
                  placeholder="alex@example.com"
                  maxLength={150}
                  autoComplete="off"
                  required
                />
              </label>

              <label>
                Company name
                <input
                  type="text"
                  placeholder="Example company"
                  maxLength={150}
                  autoComplete="off"
                />
              </label>

              <label>
                Interested in

                <select defaultValue="" required>
                  <option value="" disabled>
                    Select a solution
                  </option>

                  <option>
                    Artificial Intelligence
                  </option>

                  <option>
                    Business Automation
                  </option>

                  <option>
                    Custom Software Development
                  </option>

                  <option>
                    Data Analytics
                  </option>

                  <option>
                    Early Access
                  </option>

                  <option>
                    Other
                  </option>
                </select>
              </label>

              <label>
                Project requirements

                <textarea
                  placeholder="Describe a sample business problem..."
                  rows={5}
                  maxLength={1500}
                  required
                />
              </label>

              <label className={styles.consent}>
                <input type="checkbox" required />

                <span>
                  I understand this is a demonstration
                  and no request will be delivered.
                </span>
              </label>

              <button
                type="submit"
                className={styles.submit}
              >
                Preview request
                <ArrowUpRight size={20} />
              </button>

              <p className={styles.privacy}>
                Demonstration only. Do not enter
                personal or confidential information.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
