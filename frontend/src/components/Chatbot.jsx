import { useEffect, useRef, useState } from "react";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
  RotateCcw,
  ChevronRight,
  Phone,
  Mail,
  Building2,
} from "lucide-react";
import api from "../services/api";
import {
  isValidPhone,
  PHONE_ERROR_MESSAGE,
  ENQUIRER_TYPES,
} from "../utils/validation";
import { useLanguage } from "../context/LanguageContext";

const ENQUIRER_LABEL_KEYS = {
  Student: "enquirerStudent",
  "Working Professional": "enquirerWorkingProfessional",
  "Business / Office": "enquirerBusinessOffice",
  Other: "enquirerOther",
};

const emptyLead = {
  name: "",
  phone: "",
  email: "",
  enquirerType: "",
  purpose: "",
  message: "",
};

export default function Chatbot() {
  const { t } = useLanguage();

  // Quick-reply prompts are sent to the AI backend, so they're kept in
  // English for reliability — only their visible labels are translated.
  const QUICK_ACTIONS = [
    { label: t("chatbot.quickFindSpace"), prompt: "Help me choose the right Zavion space." },
    { label: t("chatbot.quickViewSpaces"), prompt: "What spaces do you have?" },
    { label: t("chatbot.quickPricing"), prompt: "What is the pricing?" },
    { label: t("chatbot.quickAvailability"), prompt: "What is currently available?" },
    { label: t("chatbot.quickVisit"), prompt: "How can I book a visit?" },
  ];

  const FOLLOW_UPS = [
    { label: t("chatbot.getQuote"), action: "enquire" },
    { label: t("chatbot.followFindSpace"), prompt: "Help me choose the right Zavion space." },
    { label: t("chatbot.followSeePricing"), prompt: "What is the pricing?" },
  ];

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", text: t("chatbot.welcomeText") },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showLead, setShowLead] = useState(false);
  const [lead, setLead] = useState(emptyLead);
  const [leadState, setLeadState] = useState("idle"); // idle | sending | success | error
  const [leadError, setLeadError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [showActions, setShowActions] = useState(true);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, showLead]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 120);
  }, [open]);

  // Keep the welcome bubble in sync with the chosen language, but only
  // while the conversation hasn't started yet.
  useEffect(() => {
    setMessages((m) =>
      m.length === 1 && m[0].role === "bot"
        ? [{ role: "bot", text: t("chatbot.welcomeText") }]
        : m,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  const openEnquiry = () => {
    setShowLead(true);
    setLeadState("idle");
    setLeadError("");
    setPhoneError("");
    setShowActions(false);
  };

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((m) => [...m, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);
    setShowActions(false);

    try {
      const { data } = await api.post("/chatbot/message", {
        message: trimmed,
        history,
      });
      setMessages((m) => [...m, { role: "bot", text: data.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "bot",
          text: t("chatbot.enquiryFailedGeneric"),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const resetChat = () => {
    setMessages([{ role: "bot", text: t("chatbot.welcomeText") }]);
    setInput("");
    setShowLead(false);
    setLead(emptyLead);
    setLeadState("idle");
    setLeadError("");
    setPhoneError("");
    setShowActions(true);
    setTimeout(() => inputRef.current?.focus(), 120);
  };

  const onSubmitText = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const changeLead = (e) => {
    const { name, value } = e.target;
    setLead((l) => ({ ...l, [name]: value }));
    if (name === "phone" && phoneError) setPhoneError("");
    if (leadError) setLeadError("");
  };

  const submitLead = async (e) => {
    e.preventDefault();

    if (!lead.name.trim()) return setLeadError(t("chatbot.leadFormText"));
    if (!isValidPhone(lead.phone)) {
      setPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }
    if (!lead.enquirerType) return setLeadError(t("chatbot.leadTypePlaceholder"));

    setLeadState("sending");
    setLeadError("");

    try {
      await api.post("/chatbot/enquiry", {
        ...lead,
        name: lead.name.trim(),
        phone: lead.phone.trim(),
        email: lead.email.trim(),
        purpose: lead.purpose.trim(),
        message: lead.message.trim(),
        transcript: messages,
      });

      setLeadState("success");
      setMessages((m) => [
        ...m,
        {
          role: "bot",
          text: `${t("chatbot.enquirySentTitle")} — ${t("chatbot.enquirySentText")}`,
        },
      ]);
      setLead(emptyLead);
      setTimeout(() => {
        setShowLead(false);
        setLeadState("idle");
        setShowActions(true);
      }, 2200);
    } catch (err) {
      setLeadState("error");
      setLeadError(err.response?.data?.message || t("chatbot.enquiryFailedGeneric"));
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end sm:bottom-7 sm:right-7">
      {open && (
        <div
          role="dialog"
          aria-label={t("chatbot.headerTitle")}
          className="mb-4 flex h-[min(650px,78vh)] w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0E0A15] shadow-[0_25px_80px_rgba(0,0,0,0.6)]"
        >
          {/* Header */}
          <div className="shrink-0 border-b border-white/10 bg-gradient-to-r from-[#1a0b2e] via-[#2a1140] to-[#1a0b2e] px-4 py-3.5 sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C89B3C] to-[#E6C77A] text-[#0B0910] shadow-[0_4px_20px_rgba(200,155,60,0.2)]">
                  <Sparkles size={18} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {t("chatbot.headerTitle")}
                  </p>
                  <p className="text-[11px] text-white/45">
                    {t("chatbot.headerSubtitle")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetChat}
                  aria-label={t("chatbot.newChat")}
                  title={t("chatbot.newChat")}
                  className="rounded-full p-2 text-white/45 transition hover:bg-white/5 hover:text-white"
                >
                  <RotateCcw size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t("chatbot.closeChat")}
                  className="rounded-full p-2 text-white/45 transition hover:bg-white/5 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Quick action strip */}
            {!showLead && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={openEnquiry}
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] px-3 py-1.5 text-[11px] font-semibold text-[#08070A]"
                >
                  {t("chatbot.getQuote")} <ArrowUpRight size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowActions((v) => !v)}
                  className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-white/65"
                >
                  {showActions ? t("chatbot.hideOptions") : t("chatbot.moreQuestions")}{" "}
                  <ChevronRight size={12} />
                </button>
              </div>
            )}
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3.5 py-4 sm:px-4"
          >
            <div className="space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={
                      m.role === "user"
                        ? "max-w-[88%] rounded-2xl rounded-br-sm bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-4 py-2.5 text-sm leading-relaxed text-[#08070A]"
                        : "max-w-[90%] whitespace-pre-line rounded-2xl rounded-bl-sm border border-white/10 bg-white/5 px-4 py-2.5 text-sm leading-relaxed text-white/85"
                    }
                  >
                    {m.text}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/50">
                    <Loader2 size={14} className="animate-spin" />
                    {t("chatbot.checkingDetails")}
                  </div>
                </div>
              )}

              {!showLead && showActions && messages.length <= 1 && !sending && (
                <div className="pt-1">
                  <p className="mb-2 px-1 text-[11px] text-white/40">
                    {t("chatbot.popularQuestions")}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {QUICK_ACTIONS.map((q, i) => (
                      <button
                        key={q.label}
                        type="button"
                        onClick={() => sendMessage(q.prompt)}
                        className={`group flex min-h-11 items-center justify-between rounded-xl border border-[#C89B3C]/20 bg-[#C89B3C]/[0.06] px-3 text-left text-xs text-[#E6C77A] transition hover:border-[#C89B3C]/45 hover:bg-[#C89B3C]/[0.12] ${i === 0 ? "col-span-2" : ""}`}
                      >
                        <span>{q.label}</span>
                        <ChevronRight
                          size={13}
                          className="opacity-50 transition group-hover:translate-x-0.5"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!showLead && messages.length > 1 && !sending && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {FOLLOW_UPS.map((item) =>
                    item.action === "enquire" ? (
                      <button
                        key={item.label}
                        type="button"
                        onClick={openEnquiry}
                        className="rounded-full border border-[#C89B3C]/35 bg-[#C89B3C]/10 px-3 py-1.5 text-[11px] font-medium text-[#E6C77A] transition hover:bg-[#C89B3C]/20"
                      >
                        {item.label}
                      </button>
                    ) : (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => sendMessage(item.prompt)}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-white/65 transition hover:bg-white/[0.08] hover:text-white"
                      >
                        {item.label}
                      </button>
                    ),
                  )}
                </div>
              )}

              {showLead && (
                <div className="rounded-2xl border border-[#C89B3C]/25 bg-[#110D18] p-4">
                  {leadState === "success" ? (
                    <div className="flex flex-col items-center gap-3 py-7 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C89B3C]/10">
                        <CheckCircle2 size={28} className="text-[#E6C77A]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {t("chatbot.enquirySentTitle")}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-white/45">
                          {t("chatbot.enquirySentText")}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={submitLead} className="space-y-3">
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {t("chatbot.leadFormTitle")}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-white/45">
                          {t("chatbot.leadFormText")}
                        </p>
                      </div>

                      <input
                        required
                        name="name"
                        autoComplete="name"
                        placeholder={t("chatbot.leadNamePlaceholder")}
                        value={lead.name}
                        onChange={changeLead}
                        className="zavion-input !py-2.5 !text-xs"
                      />

                      <div>
                        <div className="relative">
                          <Phone
                            size={14}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                          />
                          <input
                            required
                            name="phone"
                            type="tel"
                            placeholder={t("chatbot.leadPhonePlaceholder")}
                            value={lead.phone}
                            onChange={(e) => {
                              const value = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 10);

                              setLead((l) => ({
                                ...l,
                                phone: value,
                              }));

                              if (phoneError) setPhoneError("");
                            }}
                            inputMode="numeric"
                            maxLength={10}
                            pattern="[6-9][0-9]{9}"
                            className={`zavion-input !py-2.5 !text-xs ${
                              phoneError ? "border-red-400/60" : ""
                            }`}
                          />
                        </div>
                        {phoneError && (
                          <p className="mt-1 text-[11px] text-red-300">
                            {phoneError}
                          </p>
                        )}
                      </div>

                      <div className="relative">
                        <Mail
                          size={14}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                        />
                        <input
                          name="email"
                          type="email"
                          autoComplete="email"
                          placeholder={t("chatbot.leadEmailPlaceholder")}
                          value={lead.email}
                          onChange={changeLead}
                          className="zavion-input !py-2.5 !pl-9 !text-xs"
                        />
                      </div>

                      <div className="relative">
                        <Building2
                          size={14}
                          className="pointer-events-none absolute left-3 top-3 text-white/30"
                        />
                        <select
                          required
                          name="enquirerType"
                          value={lead.enquirerType}
                          onChange={changeLead}
                          className="zavion-input !py-2.5 !pl-9 !text-xs"
                        >
                          <option value="">{t("chatbot.leadTypePlaceholder")}</option>
                          {ENQUIRER_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {t(`enquiryForm.${ENQUIRER_LABEL_KEYS[type] || "enquirerOther"}`)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        name="purpose"
                        placeholder={t("chatbot.leadPurposePlaceholder")}
                        value={lead.purpose}
                        onChange={changeLead}
                        className="zavion-input !py-2.5 !text-xs"
                      />

                      <textarea
                        name="message"
                        rows="2"
                        placeholder={t("chatbot.leadMessagePlaceholder")}
                        value={lead.message}
                        onChange={changeLead}
                        className="zavion-input resize-none !py-2.5 !text-xs"
                      />

                      {leadError && (
                        <p className="text-[11px] leading-relaxed text-red-300">
                          {leadError}
                        </p>
                      )}

                      <div className="flex gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowLead(false);
                            setShowActions(true);
                          }}
                          className="flex-1 rounded-full border border-white/10 py-2.5 text-xs text-white/60 transition hover:bg-white/5 hover:text-white"
                        >
                          {t("chatbot.backToChat")}
                        </button>
                        <button
                          type="submit"
                          disabled={leadState === "sending"}
                          className="flex-1 rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] py-2.5 text-xs font-semibold text-[#08070A] disabled:opacity-60"
                        >
                          {leadState === "sending"
                            ? t("chatbot.sending")
                            : t("chatbot.sendEnquiry")}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="shrink-0 border-t border-white/10 bg-[#0E0A15] p-3">
            {!showLead && (
              <button
                type="button"
                onClick={openEnquiry}
                className="mb-2.5 flex w-full items-center justify-center gap-2 rounded-full border border-[#C89B3C]/30 bg-[#C89B3C]/10 py-2.5 text-xs font-medium text-[#E6C77A] transition hover:border-[#C89B3C]/50 hover:bg-[#C89B3C]/20"
              >
                {t("chatbot.notSureCta")} <ArrowUpRight size={13} />
              </button>
            )}

            <form onSubmit={onSubmitText} className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("chatbot.askPlaceholder")}
                aria-label={t("chatbot.headerTitle")}
                className="zavion-input !min-w-0 !py-2.5 !text-xs"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label={t("chatbot.sendEnquiry")}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] text-[#08070A] shadow-[0_4px_16px_rgba(200,155,60,0.15)] transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </form>
            <p className="mt-2 text-center text-[9px] text-white/25">
              {t("chatbot.footerNote")}
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? t("chatbot.closeChat") : t("chatbot.headerTitle")}
        aria-expanded={open}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#6D3FA8] via-[#C89B3C] to-[#E6C77A] text-[#08070A] shadow-[0_10px_35px_rgba(200,155,60,0.35)] transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#E6C77A]/60 focus:ring-offset-2 focus:ring-offset-[#08070A]"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </div>
  );
}
