
"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Sparkles,
  Workflow,
  BarChart3,
  Headphones,
  RotateCcw,
} from "lucide-react";

import styles from "./AIAssistant.module.css";

type Message = {
  id: number;
  role: "assistant" | "user";
  text: string;
};

const welcome: Message = {
  id: 0,
  role: "assistant",
  text: "Welcome to StpLYF Intelligence.\n\nExplore how AI could simplify your business operations. What would you like to discover today?",
};

const prompts = [
  {
    text: "Automate my business",
    icon: Workflow,
  },
  {
    text: "Analyze sales data",
    icon: BarChart3,
  },
  {
    text: "Customer support",
    icon: Headphones,
  },
];

function getResponse(message: string): string {
  const query = message.toLowerCase();

  if (query.includes("automat")) {
    return (
      "Business automation plan:\n\n" +
      "01 — Identify repetitive tasks.\n" +
      "02 — Connect approved business tools.\n" +
      "03 — Prepare automated workflows.\n" +
      "04 — Review results before execution.\n\n" +
      "The goal is to reduce manual work and improve productivity."
    );
  }

  if (
    query.includes("sales") ||
    query.includes("data") ||
    query.includes("analytics")
  ) {
    return (
      "Sample analytics capabilities:\n\n" +
      "• Interactive sales dashboards\n" +
      "• Revenue trend analysis\n" +
      "• Product performance reports\n" +
      "• Demand forecasting\n\n" +
      "A future implementation could analyze your approved business datasets."
    );
  }

  if (
    query.includes("customer") ||
    query.includes("support")
  ) {
    return (
      "A customer support assistant could:\n\n" +
      "• Answer common customer questions\n" +
      "• Retrieve approved business information\n" +
      "• Organize support requests\n" +
      "• Escalate complex issues to your team"
    );
  }

  if (
    query.includes("hello") ||
    query.includes("hi")
  ) {
    return (
      "Hello! Welcome to StpLYF Intelligence.\n\n" +
      "Explore our proposed automation, analytics and customer support capabilities."
    );
  }

  return (
    "StpLYF is exploring intelligent solutions across AI, automation, software and innovation.\n\n" +
    "Try asking about business automation, sales analytics or customer support.\n\n" +
    "This is a scripted demonstration, not a live AI model."
  );
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    welcome,
  ]);

  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  const nextId = useRef(1);
  const busy = useRef(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const chat = chatRef.current;

    if (chat) {
      chat.scrollTop = chat.scrollHeight;
    }
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function sendMessage(text: string) {
    const message = text.trim().slice(0, 300);

    if (!message || busy.current) return;

    busy.current = true;

    const userMessage: Message = {
      id: nextId.current++,
      role: "user",
      text: message,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setInput("");
    setTyping(true);

    timerRef.current = window.setTimeout(() => {
      const reply: Message = {
        id: nextId.current++,
        role: "assistant",
        text: getResponse(message),
      };

      setMessages((previous) => [
        ...previous,
        reply,
      ]);

      setTyping(false);
      busy.current = false;
      timerRef.current = null;
    }, 1100);
  }

  function resetChat() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    busy.current = false;
    setMessages([welcome]);
    setTyping(false);
    setInput("");
  }

  return (
    <section
      id="ai-assistant"
      className={styles.section}
    >
      <div className={styles.heading}>
        <p className={styles.eyebrow}>
          EXPERIENCE INTELLIGENCE
        </p>

        <h2>
          Meet your
          <span>AI workforce.</span>
        </h2>

        <p className={styles.subtitle}>
          Discover what intelligent business
          assistance could look like.
        </p>
      </div>

      <div className={styles.chat}>
        <header className={styles.header}>
          <div className={styles.logo}>
            <Sparkles size={25} />
          </div>

          <div className={styles.identity}>
            <h3>StpLYF Intelligence</h3>

            <p>
              <span className={styles.statusDot} />
              Demo available
            </p>
          </div>

          <span className={styles.badge}>
            DEMO
          </span>

          <button
            type="button"
            className={styles.reset}
            onClick={resetChat}
            aria-label="Reset conversation"
            title="Reset conversation"
          >
            <RotateCcw size={17} />
          </button>
        </header>

        <div
          ref={chatRef}
          className={styles.messages}
          role="log"
          aria-label="Assistant conversation"
          aria-live="polite"
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={`${styles.message} ${
                message.role === "user"
                  ? styles.userMessage
                  : styles.assistantMessage
              }`}
            >
              {message.role === "assistant" && (
                <div className={styles.messageLabel}>
                  <Sparkles size={13} />
                  STPLYF INTELLIGENCE
                </div>
              )}

              {message.text}
            </div>
          ))}

          {typing && (
            <div
              className={styles.typing}
              aria-label="Preparing sample response"
            >
              <span />
              <span />
              <span />
            </div>
          )}
        </div>

        <div className={styles.prompts}>
          {prompts.map((prompt) => {
            const Icon = prompt.icon;

            return (
              <button
                key={prompt.text}
                type="button"
                disabled={typing}
                onClick={() =>
                  sendMessage(prompt.text)
                }
              >
                <Icon size={15} />
                {prompt.text}
              </button>
            );
          })}
        </div>

        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage(input);
          }}
        >
          <input
            type="text"
            value={input}
            maxLength={300}
            onChange={(event) =>
              setInput(event.target.value)
            }
            placeholder="Ask StpLYF Intelligence..."
            aria-label="Your sample message"
            autoComplete="off"
          />

          <button
            type="submit"
            disabled={typing || !input.trim()}
            aria-label="Send message"
          >
            <ArrowUp size={23} />
          </button>
        </form>

        <footer className={styles.chatFooter}>
          Please do not enter personal or confidential
          information.
        </footer>
      </div>

      <p className={styles.disclaimer}>
        SIMULATED AI EXPERIENCE · NO LIVE AI CONNECTION
      </p>
    </section>
  );
}
