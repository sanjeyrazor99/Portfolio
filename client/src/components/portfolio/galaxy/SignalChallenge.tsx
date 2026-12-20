import { useEffect, useRef, useState } from "react";
import { ArrowRight, Radio } from "lucide-react";
import { evaluateSignal, getSignal, signalRewards, type SignalTier } from "./decoder";

const duration = 18;

export default function SignalChallenge({ index, onSuccess, onSkip, revealRef }: {
  index: number;
  revealRef: React.RefObject<HTMLElement | null>;
  onSuccess: (tier: SignalTier, answer: string) => void;
  onSkip: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [remaining, setRemaining] = useState(duration);
  const [feedback, setFeedback] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const finished = useRef(false);
  const skip = useRef(onSkip);
  skip.current = onSkip;
  const challenge = getSignal(index);

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    const deadline = performance.now() + duration * 1000;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, (deadline - performance.now()) / 1000);
      setRemaining(seconds);
      if (seconds <= 0 && !finished.current) {
        finished.current = true;
        skip.current();
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  return <section ref={revealRef} className="galaxy-signal" aria-labelledby="galaxy-signal-question">
    <div className="galaxy-signal-track" aria-hidden="true"><i style={{width: `${remaining / duration * 100}%`}} /></div>
    <div className="galaxy-signal-meta"><span><Radio size={14} /> Incoming signal</span><span>{Math.ceil(remaining)}s</span></div>
    <h2 id="galaxy-signal-question">{challenge.question}</h2>
    <p>{challenge.hint} More specialized answers deal more damage.</p>
    <form onSubmit={event => {
      event.preventDefault();
      if (finished.current) return;
      const tier = evaluateSignal(index, answer);
      if (!tier) {
        setFeedback("Signal unrecognized. Try another answer.");
        return;
      }
      finished.current = true;
      onSuccess(tier, answer.trim());
    }}>
      <label htmlFor="galaxy-signal-answer" className="sr-only">Your answer</label>
      <input id="galaxy-signal-answer" ref={input} value={answer} onChange={event => { setAnswer(event.target.value); setFeedback(""); }}
        maxLength={100} autoComplete="off" autoCorrect="off" spellCheck={false} placeholder="Type an answer…" />
      <button type="submit" disabled={!answer.trim()} aria-label="Transmit answer"><ArrowRight size={18} /></button>
    </form>
    <p className="galaxy-signal-feedback" role="status">{feedback || "Press Enter to transmit."}</p>
    <div className="galaxy-signal-scores">
      {Object.entries(signalRewards).map(([tier, reward]) => <span key={tier}>{tier}<b>{reward.damage}×</b></span>)}
    </div>
    <button className="galaxy-signal-skip" type="button" onClick={() => { finished.current = true; onSkip(); }}>Return to combat</button>
  </section>;
}
