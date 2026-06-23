import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LAYER_ORDER, type Layer, type PacketState } from "../types";
import "./EncapsulationVisual.css";

const LAYER_LABEL: Record<Layer, string> = {
  http: "HTTP message",
  tls: "TLS record",
  tcp: "TCP segment",
  ip: "IP packet",
  ethernet: "Ethernet frame",
};

interface EncapsulationVisualProps {
  packetState: PacketState;
}

export function EncapsulationVisual({ packetState }: EncapsulationVisualProps) {
  const { layers, direction } = packetState;
  // Render outermost-first so nesting reads correctly in the DOM (outer wraps inner).
  const outerToInner = [...LAYER_ORDER].reverse().filter((l) => layers.includes(l));

  return (
    <div className="encap-visual">
      <div className="encap-direction">
        {direction === "request" && "→ request (client to server)"}
        {direction === "response" && "← response (server to client)"}
        {direction === "none" && "—"}
      </div>
      <div className="encap-stack">
        <AnimatePresence>
          {outerToInner.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="encap-empty"
            >
              no payload on the wire at this step
            </motion.div>
          ) : (
            renderNested(outerToInner)
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function renderNested(layers: Layer[]): ReactNode {
  const [head, ...rest] = layers;
  if (!head) return null;

  return (
    <motion.div
      key={head}
      layout
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.35 }}
      className={`encap-layer encap-layer--${head}`}
    >
      <span className="encap-layer-label">{LAYER_LABEL[head]}</span>
      {rest.length > 0 ? renderNested(rest) : <span className="encap-payload">data</span>}
    </motion.div>
  );
}
