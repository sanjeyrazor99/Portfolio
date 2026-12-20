import { contactCopy } from "@/data/content";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, SquarePen, ArrowUp, Check, FileText, Search, ListFilter, ChevronDown } from "lucide-react";
import {
  topics,
  type PortfolioAnswer,
  type Topic,
} from "@/lib/portfolioChat";
import { fetchPortfolioAnswer, type AnswerMode } from "@/lib/portfolioChatApi";
import PortfolioSuggestion from "./PortfolioSuggestion";
import GuideOrb from "./GuideOrb";

interface Turn {
  id: number;
  question: string;
  answer: PortfolioAnswer;
}

export default function PortfolioChat({ children }: { children?: ReactNode }) {
  const [topicQuery, setTopicQuery] = useState("");
  const [topicsOpen, setTopicsOpen] = useState(false);
  const visibleTopics = topics.filter(topic => (topic.title + " " + topic.question).toLowerCase().includes(topicQuery.trim().toLowerCase()));
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [visited, setVisited] = useState<Topic[]>([]);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState("");
  const [mode, setMode] = useState<AnswerMode | null>(null);
  const request = useRef<AbortController | null>(null);
  const turnId = useRef(0);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const last = turns.at(-1);
  const suggestions = last?.answer.followups ?? [];

  async function ask(value: string) {
    const text = value.trim();
    if (!text) { input.current?.focus(); return; }
    if (request.current) return;
    if (text.length > 400) { setNotice("Keep your question under 400 characters."); return; }
    const controller = new AbortController();
    request.current = controller;
    setPending(text);
    setQuestion("");
    setNotice("Searching portfolio sources.");
    try {
      const result = await fetchPortfolioAnswer(text, last?.answer.sources.map(source => source.id) ?? [], controller.signal);
      if (request.current !== controller) return;
      const { answer } = result;
      setMode(result.mode);
      setTurns(previous => [
        ...previous.slice(-19),
        { id: ++turnId.current, question: text, answer },
      ]);
      if (answer.topic) setVisited(previous => previous.includes(answer.topic!) ? previous : [...previous, answer.topic!]);
      setNotice(answer.sources.length ? `Found ${answer.sources.length} portfolio sources.` : "No matching portfolio sources found.");
    } catch {
      if (!controller.signal.aborted) setNotice("Could not answer right now. Please try again.");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending("");
      }
    }
  }

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    const conversation = log.current;
    if (!conversation) return;
    const latest = Array.from(conversation.querySelectorAll(".guide-turn")).at(-1);
    conversation.scrollTop = latest && (turns.length || pending)
      ? conversation.scrollTop + latest.getBoundingClientRect().top - conversation.getBoundingClientRect().top
      : 0;
  }, [turns, pending]);

  function submit(event: FormEvent) {
    event.preventDefault();
    void ask(question);
  }

  function resetConversation() {
    request.current?.abort();
    request.current = null;
    setPending("");
    setMode(null);
    setQuestion("");
    setTurns([]);
    setVisited([]);
    setNotice("Conversation reset.");
    input.current?.focus();
  }

  return (
    <section className="portfolio-chat guide-chat" data-chat-pulse={turnId.current + (pending ? 1 : 0)}
      data-chat-busy={!!pending} aria-labelledby="portfolio-chat-title">
      <header className="guide-header">
        <div className="guide-identity">
          <GuideOrb busy={!!pending} />
          <div>
            <h2 id="portfolio-chat-title">Ask about Sanjey</h2>
            <p>{pending ? "Searching portfolio sources" : mode === "model" ? "AI-assisted · Portfolio sources" : "Portfolio guide"}</p>
          </div>
        </div>
        <div className="guide-actions">
          <button type="button" className="guide-action" aria-controls="chat-topic-sidebar" aria-expanded={topicsOpen}
            onClick={() => setTopicsOpen(value => !value)}>
            <ListFilter size={17} aria-hidden="true" /><span>Topics</span><ChevronDown size={13} aria-hidden="true" />
          </button>
          <button type="button" className="guide-action guide-reset" aria-label="Start a new conversation" title="Start over" onClick={resetConversation}>
            <SquarePen size={17} aria-hidden="true" /><span>New chat</span>
          </button>
          <PortfolioSuggestion />
        </div>
      </header>
      <aside className="guide-topic-tray" id="chat-topic-sidebar" hidden={!topicsOpen} aria-label="Portfolio guide topics">
        <div className="guide-topic-tray-head">
          <label className="guide-search">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search topics</span>
            <input type="search" value={topicQuery} onChange={event => setTopicQuery(event.target.value)} placeholder="Search topics" />
          </label>
          <div className="guide-progress">
            <span>{visited.length}/{topics.length} explored</span>
            <progress value={visited.length} max={topics.length} aria-label="Portfolio topics explored" />
          </div>
        </div>
        <div className="guide-topics">
          {visibleTopics.length === 0 && <p>No matching topics.</p>}
          {visibleTopics.map(topic => <button key={topic.id} type="button" disabled={!!pending}
            onClick={() => { setTopicsOpen(false); void ask(topic.question); }}
            title={topic.question} aria-label={topic.title + (visited.includes(topic.id) ? ", explored" : ", ask a question")}>
            {topic.title}{visited.includes(topic.id) ? <Check size={15} aria-hidden="true" /> : <ArrowUpRight size={15} aria-hidden="true" />}
          </button>)}
        </div>
      </aside>
      <div className="guide-conversation" ref={log} role="log" aria-label="Portfolio conversation" aria-live="polite" aria-relevant="additions"
        data-empty={turns.length === 0 && !pending}>
        {turns.length === 0 && !pending && <div className="guide-welcome">
          <h3>{contactCopy.welcome}</h3>
          <p>{contactCopy.prompt}</p>
          <div className="guide-starters" aria-label="Suggested questions">
            {[topics[0], topics[1], topics[3], topics[5]].map(topic => <button type="button" key={topic.id}
              onClick={() => void ask(topic.question)}>{topic.question}<ArrowUpRight size={17} aria-hidden="true" /></button>)}
          </div>
        </div>}
        {turns.map(turn => <div className="guide-turn" key={turn.id}>
          <div className="guide-question"><span>You</span><p>{turn.question}</p></div>
          <div className="guide-answer">
            <span className="guide-answer-label"><span className="guide-answer-mark" aria-hidden="true" />Portfolio guide</span>
            <p>{turn.answer.text}</p>
            {turn.answer.sources.length > 0 && <div className="guide-sources">
              <p className="guide-source-label">{turn.answer.sources.length} portfolio {turn.answer.sources.length === 1 ? "source" : "sources"}</p>
              {turn.answer.sources.map(source => <details key={source.id}>
                <summary><FileText size={15} aria-hidden="true" /><span>{source.title}</span><ChevronDown size={15} aria-hidden="true" /></summary>
                <p>{source.text}</p>
                <a href={source.href}>View in portfolio <ArrowUpRight size={14} aria-hidden="true" /></a>
              </details>)}
            </div>}
          </div>
        </div>)}
        {pending && <div className="guide-turn">
          <div className="guide-question"><span>You</span><p>{pending}</p></div>
          <div className="guide-answer" aria-busy="true">
            <span className="guide-answer-label"><span className="guide-answer-mark" aria-hidden="true" />Portfolio guide</span>
            <p className="guide-searching">Searching portfolio sources <span aria-hidden="true"><i/><i/><i/></span></p>
          </div>
        </div>}
        {suggestions.length > 0 && !pending && <div className="guide-followups" role="group" aria-label="Follow-up questions">
          {suggestions.map(item => <button key={item} type="button" onClick={() => void ask(item)}>{item}<ArrowUpRight size={14} aria-hidden="true" /></button>)}
        </div>}
      </div>
      <div className="guide-composer">
        <form className="guide-form" onSubmit={submit}>
          <label htmlFor="portfolio-question" className="sr-only">Ask a question about Sanjey's portfolio</label>
          <input id="portfolio-question" ref={input} value={question} onChange={event => setQuestion(event.target.value)}
            maxLength={400} autoComplete="off" placeholder="Ask me anything about my portfolio…" aria-describedby="chat-grounding" />
          <button type="submit" disabled={!question.trim() || !!pending} aria-label="Ask question"><ArrowUp size={20} aria-hidden="true" /></button>
        </form>
        <div className="guide-footer">
          <p id="chat-grounding">{contactCopy.sources}</p>
          <div className="guide-contact-links">{children}</div>
        </div>
      </div>
      <span className="sr-only" role="status">{notice}</span>
    </section>
  );
}
