
"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Play, ArrowUpRight } from "lucide-react";

const nodes = [
  {
    title: "Business Input",
    description:
      "Receives customer enquiries and business requests.",
    x: 340,
    y: 65,
    path: "M340 95 L340 225",
  },
  {
    title: "Knowledge Engine",
    description:
      "Retrieves relevant information from approved business documents.",
    x: 105,
    y: 175,
    path: "M170 175 L280 255",
  },
  {
    title: "Data Analytics",
    description:
      "Transforms business information into meaningful insights.",
    x: 575,
    y: 175,
    path: "M510 175 L400 255",
  },
  {
    title: "Automation",
    description:
      "Prepares intelligent workflows to reduce repetitive work.",
    x: 105,
    y: 425,
    path: "M280 345 L170 425",
  },
  {
    title: "AI Assistants",
    description:
      "Supports customer service and everyday business operations.",
    x: 575,
    y: 425,
    path: "M400 345 L510 425",
  },
  {
    title: "Business Results",
    description:
      "Presents suggested actions and insights for human review.",
    x: 340,
    y: 535,
    path: "M340 375 L340 505",
  },
];

export default function AIWorkflow() {
  const [active, setActive] = useState(-1);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  const reducedMotion = useReducedMotion();
const [mounted, setMounted] = useState(false);

useEffect(() => {
  const frame = requestAnimationFrame(() => {
    setMounted(true);
  });

  return () => cancelAnimationFrame(frame);
}, []);

  useEffect(() => {
    if (!running) return;

    const timer = window.setTimeout(() => {
      if (active < nodes.length - 1) {
        setActive(active + 1);
      } else {
        setRunning(false);
        setCompleted(true);
      }
    }, 1100);

    return () => window.clearTimeout(timer);
  }, [active, running]);

  function activateEngine() {
    setCompleted(false);
    setActive(0);
    setRunning(true);
  }

  function selectNode(index: number) {
    if (running) return;

    setCompleted(false);
    setActive(index);
  }

  return (
    <section
      id="ai-workflow"
      className="neural-workflow"
    >
      <div className="neural-workflow-heading">
        <p className="neural-eyebrow">
          <span className="neural-status-dot" />
          THE INTELLIGENCE ENGINE
        </p>

        <h2>
          Everything connected.
          <span>Everything intelligent.</span>
        </h2>

        <p className="neural-subtitle">
          Explore the proposed StpLYF AI ecosystem.
          One intelligent core. Endless possibilities.
        </p>
      </div>

      <div className="neural-diagram">
        <svg
          viewBox="0 0 680 600"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Interactive StpLYF AI network"
        >
          <defs>
            <radialGradient id="neuralCoreGlow">
              <stop
                offset="0%"
                stopColor="#b5f542"
                stopOpacity="0.18"
              />
              <stop
                offset="100%"
                stopColor="#b5f542"
                stopOpacity="0"
              />
            </radialGradient>

            <filter id="neuralParticleGlow">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>

          {/* Ambient central glow */}

          <circle
            cx="340"
            cy="300"
            r="260"
            fill="url(#neuralCoreGlow)"
          />

          {/* Animated orbital rings */}

          <g className="neural-orbit-rings">
            <circle
              cx="340"
              cy="300"
              r="105"
              className="neural-ring"
            />

            <circle
              cx="340"
              cy="300"
              r="130"
              className="neural-ring neural-ring-dashed"
            />

            <circle
              cx="340"
              cy="300"
              r="155"
              className="neural-ring"
            />

            <circle
              cx="340"
              cy="300"
              r="180"
              className="neural-ring neural-ring-dashed"
            />
          </g>

          {/* Connection lines and moving particles */}

          {nodes.map((node, index) => (
            <g key={node.title}>
              <path
                d={node.path}
                className={`neural-connection ${
                  active === index
                    ? "neural-connection-active"
                    : ""
                }`}
              />

             {mounted && reducedMotion === false && (
                <>
                  <circle
                    r="6"
                    fill="#b5f542"
                    opacity="0.5"
                    filter="url(#neuralParticleGlow)"
                  >
                    <animateMotion
                      dur={`${2 + index * 0.25}s`}
                      repeatCount="indefinite"
                      path={node.path}
                    />
                  </circle>

                  <circle r="3" fill="#dfff9c">
                    <animateMotion
                      dur={`${2 + index * 0.25}s`}
                      repeatCount="indefinite"
                      path={node.path}
                    />
                  </circle>
                </>
              )}
            </g>
          ))}

          {/* Central AI engine */}

          <circle
            cx="340"
            cy="300"
            r="88"
            className="neural-core-halo"
          />

          <circle
            cx="340"
            cy="300"
            r="75"
            className={`neural-core ${
              running ? "neural-core-running" : ""
            }`}
          />

          <text
            x="340"
            y="295"
            textAnchor="middle"
            className="neural-core-brand"
          >
            Stp<tspan fill="#b5f542">LYF</tspan>
          </text>

          <text
            x="340"
            y="322"
            textAnchor="middle"
            className="neural-core-label"
          >
            AI CORE
          </text>

          {/* Interactive outer nodes */}

          {nodes.map((node, index) => (
            <g
              key={node.title}
              className={`neural-node ${
                active === index
                  ? "neural-node-active"
                  : ""
              }`}
              role="button"
              tabIndex={0}
              aria-label={node.title}
              aria-pressed={active === index}
              aria-disabled={running}
              onClick={() => selectNode(index)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();
                  selectNode(index);
                }
              }}
            >
              <rect
                x={node.x - 85}
                y={node.y - 30}
                width="170"
                height="60"
                rx="12"
                className="neural-node-box"
              />

              <circle
                cx={node.x}
                cy={node.y - 11}
                r="3"
                className="neural-node-indicator"
              />

              <text
                x={node.x}
                y={node.y + 13}
                textAnchor="middle"
                className="neural-node-text"
              >
                {node.title}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Interactive information panel */}

      <div
        className="neural-information"
        role="status"
        aria-live="polite"
      >
        <div className="neural-information-label">
          <span className="neural-status-dot" />

          {running
            ? "PROCESSING SIMULATION"
            : completed
              ? "SIMULATION COMPLETE"
              : "SYSTEM ONLINE"}
        </div>

        <h3>
          {completed
            ? "Intelligent workflow completed"
            : active >= 0
              ? nodes[active].title
              : "Neural Intelligence System"}
        </h3>

        <p>
          {completed
            ? "All six stages have been demonstrated. Suggested actions are ready for human review."
            : active >= 0
              ? nodes[active].description
              : "Select any connected node to explore its purpose within the StpLYF ecosystem."}
        </p>
      </div>

      {/* Activation button */}

      <div className="neural-actions">
        <button
          type="button"
          className="neural-activate"
          onClick={activateEngine}
          disabled={running}
        >
          <Play size={17} />

          {running
            ? "Processing simulation..."
            : "Activate AI engine"}

          <ArrowUpRight size={17} />
        </button>

        <p className="neural-disclaimer">
          INTERACTIVE CONCEPT DEMONSTRATION
        </p>

        <p className="neural-demo-note">
          No live AI processing or external actions.
        </p>
      </div>
    </section>
  );
}
