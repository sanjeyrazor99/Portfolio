import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageSquarePlus, X, Send } from "lucide-react";
import { submitPortfolioSuggestion } from "@/lib/portfolioChatApi";

export default function PortfolioSuggestion() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (message.trim().length < 4 || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setStatus("");
    try {
      await submitPortfolioSuggestion(message.trim(), controller.signal);
      if (controller.signal.aborted) return;
      setMessage("");
      setStatus("Thanks! Your suggestion was sent to Sanjey.");
    } catch (error) {
      if (!controller.signal.aborted) setStatus(error instanceof Error ? error.message : "Could not send your suggestion.");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(false);
      }
    }
  }

  return <div className="portfolio-suggestion">
    <button type="button" className="portfolio-suggestion-toggle" aria-label="Share a suggestion" aria-expanded={open} aria-controls="portfolio-suggestion-form" onClick={() => setOpen(value => !value)}>
      <MessageSquarePlus size={16} aria-hidden="true" /><span>Share a suggestion</span>
      {open && <X size={14} aria-hidden="true" />}
    </button>
    {open && <form id="portfolio-suggestion-form" onSubmit={submit}>
      <label htmlFor="portfolio-suggestion-message">What could I improve?</label>
      <textarea id="portfolio-suggestion-message" rows={3} value={message} onChange={event => setMessage(event.target.value)} maxLength={600} placeholder="Your suggestion…" required />
      <button type="submit" disabled={pending || message.trim().length < 4}><Send size={14} aria-hidden="true" />{pending ? "Sending…" : "Send suggestion"}</button>
      {status && <p role="status">{status}</p>}
    </form>}
  </div>;
}
