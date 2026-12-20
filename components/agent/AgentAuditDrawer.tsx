"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, isToolUIPart, getToolName } from "ai";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  ChevronDown,
  FileKey2,
  Loader2,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import type {
  CalculateEscrowPayoutResult,
  RunRiskAuditResult,
  VerifyEvidenceChainResult,
} from "@/lib/agent-tools";
import {
  EscrowPayoutToolCard,
  EvidenceChainToolCard,
  RiskAuditToolCard,
} from "@/components/agent/GenerativeToolCards";
import { CustomDropdown, SNAPPY_EASE } from "@/components/ui/interactive-primitives";

export default function AgentAuditDrawer() {
  const {
    closeAgentDrawer,
    agentDrawerRole,
    agentDrawerPacketId,
    setAgentDrawerPacketId,
    agentDrawerSeedPrompt,
    clearAgentSeedPrompt,
    samples,
    escrow,
    projects,
  } = useClarifield();

  const [inputValue, setInputValue] = useState("");
  const [expandedReasoning, setExpandedReasoning] = useState<Record<string, boolean>>({});
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const autoPromptSentRef = useRef<string | null>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/agent",
        body: () => ({
          activeRole: agentDrawerRole,
          selectedPacketId: agentDrawerPacketId,
          customSamples: samples,
          customEscrow: escrow,
          customProjects: projects,
        }),
      }),
    [agentDrawerPacketId, agentDrawerRole, escrow, projects, samples]
  );

  const { messages, sendMessage, status } = useChat({
    id: `clarifield-agent-${agentDrawerRole}`,
    transport,
  });

  const isStreaming = status === "submitted" || status === "streaming";

  // Auto-run seed prompt when triggered from a card or Forensic Modal
  useEffect(() => {
    if (
      agentDrawerSeedPrompt &&
      autoPromptSentRef.current !== agentDrawerSeedPrompt
    ) {
      autoPromptSentRef.current = agentDrawerSeedPrompt;
      const toSend = agentDrawerSeedPrompt;
      clearAgentSeedPrompt();
      void sendMessage({ text: toSend });
    }
  }, [agentDrawerSeedPrompt, clearAgentSeedPrompt, sendMessage]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, status]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAgentDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeAgentDrawer]);

  const starterPrompts =
    samples.length > 0
      ? [
          `Full audit for ${agentDrawerPacketId || samples[0].id}: SHA-256, risk & escrow`,
          `Check Anti-Collusion & Honeypot status on ${samples[0].id}`,
          `Calculate & release local escrow payout for ${agentDrawerPacketId || samples[0].id}`,
        ]
      : [
          "Explain Clarifield's 5-point verifier rubric and honeypot QA funnel",
          "How should I structure a stratified quota & FPIC consent script for Nam Trà My?",
          "Walk through escrow unit economics (Scout VND + Verifier stipend + 3.5% fee)",
        ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isStreaming) return;
    setInputValue("");
    void sendMessage({ text: trimmed });
  };

  const packetOptions = samples.slice(0, 8).map((s) => ({
    id: s.id,
    label: s.id,
    meta: `${s.riskTriage.riskLevel} Risk (${s.riskTriage.riskScore}/100) · ${s.stage}`,
    icon: <FileKey2 className="h-3.5 w-3.5" aria-hidden="true" />,
    onSelect: () => setAgentDrawerPacketId(s.id),
  }));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeAgentDrawer}
        className="fixed inset-0 z-[92] flex justify-end bg-[#070B0C]/45 backdrop-blur-[2px]"
      >
        <motion.aside
          role="dialog"
          aria-modal="true"
          aria-label="Clarifield AI Co-Auditor Drawer"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.3, ease: SNAPPY_EASE }}
          onClick={(e) => e.stopPropagation()}
          className="flex h-full w-full flex-col border-l border-[#0C261C]/15 bg-[#FAF9F6] text-[#0C261C] shadow-2xl sm:w-[460px] lg:w-[500px]"
        >
          {/* Drawer Header */}
          <header className="flex items-start justify-between gap-3 border-b border-[#0C261C]/10 bg-[#0C261C] p-5 text-[#FAF7F0]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#D4F257] text-[#0C261C]">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-display text-base font-extrabold tracking-tight">
                  AI Co-Auditor
                </span>
                <span className="rounded-full border border-[#5CE1E6]/40 bg-[#5CE1E6]/15 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#5CE1E6]">
                  MULTI-TOOL · {agentDrawerRole.toUpperCase()}
                </span>
              </div>
              <p className="mt-1.5 font-mono text-[10px] text-[#FAF7F0]/70">
                Chains SHA-256 verify → Anti-Collusion → FX Escrow payout
              </p>
            </div>
            <button
              type="button"
              aria-label="Close AI Co-Auditor drawer"
              onClick={closeAgentDrawer}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          {/* Active Packet Selector Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-[#0C261C]/10 bg-[#F3EDE1] px-5 py-2.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0C261C]/70">
              Active Packet
            </span>
            <CustomDropdown
              triggerLabel={agentDrawerPacketId || "No live packets yet"}
              options={packetOptions}
              selectedId={agentDrawerPacketId}
              triggerClassName="min-h-[36px] border border-[#0C261C]/15 bg-white px-3 py-1 font-mono text-[11px] font-bold text-[#0C261C]"
            />
          </div>

          {/* Stream Thread */}
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#0C261C]/12 bg-white p-4">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-700">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Ready to audit
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    Inspect any evidence packet with live cryptographic checks,
                    honeypot detection, and one-click escrow settlement.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Quick Audit Prompts
                  </div>
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage({ text: prompt })}
                      className="flex min-h-[46px] w-full items-center justify-between rounded-2xl border border-[#0C261C]/12 bg-white px-4 py-2.5 text-left text-xs font-semibold text-[#0C261C] transition-all hover:-translate-y-0.5 hover:border-emerald-600 hover:bg-emerald-50/40 cursor-pointer"
                    >
                      <span>{prompt}</span>
                      <Send
                        className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((message) => {
              const isUser = message.role === "user";
              if (isUser) {
                const text = message.parts
                  .filter((p) => p.type === "text")
                  .map((p) => ("text" in p ? p.text : ""))
                  .join("");
                return (
                  <div key={message.id} className="flex justify-end">
                    <div className="max-w-[88%] rounded-2xl rounded-br-sm bg-[#0C261C] px-4 py-2.5 text-xs font-medium leading-relaxed text-[#FAF7F0]">
                      {text}
                    </div>
                  </div>
                );
              }

              return (
                <div key={message.id} className="space-y-2.5">
                  {message.parts.map((part, idx) => {
                    if (part.type === "reasoning") {
                      const key = `${message.id}-reason-${idx}`;
                      const isOpen = expandedReasoning[key] ?? true;
                      return (
                        <div
                          key={key}
                          className="rounded-xl border border-slate-200 bg-slate-900/95 p-3 text-slate-100"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedReasoning((prev) => ({
                                ...prev,
                                [key]: !isOpen,
                              }))
                            }
                            className="flex w-full items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-[#5CE1E6] cursor-pointer"
                          >
                            <span>Agent Reasoning Trace</span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform ${
                                isOpen ? "rotate-180" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          {isOpen ? (
                            <pre className="mt-2 whitespace-pre-wrap font-mono text-[10px] leading-relaxed text-slate-300">
                              {part.text}
                            </pre>
                          ) : null}
                        </div>
                      );
                    }

                    if (isToolUIPart(part)) {
                      const name = getToolName(part);
                      if (
                        part.state === "output-available" &&
                        part.output != null
                      ) {
                        if (name === "verifyEvidenceChain") {
                          return (
                            <EvidenceChainToolCard
                              key={`${message.id}-tool-${idx}`}
                              data={part.output as VerifyEvidenceChainResult}
                            />
                          );
                        }
                        if (name === "runRiskAudit") {
                          return (
                            <RiskAuditToolCard
                              key={`${message.id}-tool-${idx}`}
                              data={part.output as RunRiskAuditResult}
                            />
                          );
                        }
                        if (name === "calculateEscrowPayout") {
                          return (
                            <EscrowPayoutToolCard
                              key={`${message.id}-tool-${idx}`}
                              data={part.output as CalculateEscrowPayoutResult}
                            />
                          );
                        }
                      }

                      return (
                        <div
                          key={`${message.id}-tool-load-${idx}`}
                          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 font-mono text-[11px] text-emerald-900"
                        >
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin text-emerald-700"
                            aria-hidden="true"
                          />
                          <span>Running {name}...</span>
                        </div>
                      );
                    }

                    if (part.type === "text" && part.text.trim()) {
                      return (
                        <div
                          key={`${message.id}-text-${idx}`}
                          className="rounded-2xl rounded-bl-sm border border-[#0C261C]/12 bg-white px-4 py-3 text-xs leading-relaxed text-slate-800 sm:text-sm"
                        >
                          {part.text}
                        </div>
                      );
                    }

                    return null;
                  })}
                </div>
              );
            })}

            {isStreaming ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0C261C]/8 px-3 py-1.5 font-mono text-[10px] font-semibold text-[#0C261C]">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                <span>Streaming forensic telemetry...</span>
              </div>
            ) : null}
            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#0C261C]/10 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center gap-2 rounded-full border border-[#0C261C]/18 bg-[#FAF9F6] p-1.5 pl-4">
              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={`Ask to audit ${agentDrawerPacketId}...`}
                className="flex-1 bg-transparent text-xs font-medium outline-none sm:text-sm"
              />
              <button
                type="submit"
                disabled={isStreaming || !inputValue.trim()}
                aria-label="Send audit prompt"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0C261C] text-[#D4F257] transition-transform hover:scale-105 disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </motion.aside>
      </motion.div>
    </AnimatePresence>
  );
}
