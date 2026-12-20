import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { aboutBio } from "@/data/content";
import { chatProfile, portfolioLinks } from "@/data/portfolio";
import { portfolioBase } from "@/lib/portfolioBase";

const aboutTopics = [
  { label: "Education", art: "about" },
  { label: "Experience", art: "pipeline" },
  { label: "What drives me", art: "collaboration" },
] as const;

export default function ProfessionalCover() {
  const cover = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const [activeTopic, setActiveTopic] = useState(0);
  const [aboutVisible, setAboutVisible] = useState(false);
  const [staticLayout, setStaticLayout] = useState(false);

  useEffect(() => {
    const element = cover.current;
    const pinned = stage.current;
    if (!element || !pinned) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const isStatic = preference.matches || innerHeight < 620 || (innerWidth < 400 && innerHeight < 740);
      setStaticLayout(isStatic);
      const offset = -element.getBoundingClientRect().top;
      const intro = anchor.current?.offsetTop ?? innerHeight * 1.2;
      const progress = Math.max(0, Math.min(1, offset / Math.max(1, intro)));
      pinned.style.setProperty("--cover-about-progress", String(progress));
      setAboutVisible(progress >= .84);
      if (!isStatic) {
        const travel = Math.max(1, element.offsetHeight - pinned.offsetHeight - intro);
        const storyProgress = Math.max(0, Math.min(1, (offset - intro) / travel));
        const topic = Math.min(aboutTopics.length - 1, Math.floor(storyProgress * aboutTopics.length));
        setActiveTopic(previous => previous === topic ? previous : topic);
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    preference.addEventListener("change", schedule);
    return () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      preference.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!stage.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".professional-topbar > *", { y: -10, autoAlpha: 0, duration: .65, stagger: .08 }, 0)
        .from(".professional-name", { y: 38, autoAlpha: 0, duration: 1.15 }, .16)
        .from(".professional-cover-detail", { y: 16, autoAlpha: 0, duration: .7, stagger: .12 }, "-=.65");
    }, stage.current);
    return () => context.revert();
  }, []);

  function selectTopic(index: number) {
    const element = cover.current;
    const pinned = stage.current;
    if (!element || !pinned || staticLayout || index === activeTopic) return;
    const intro = anchor.current?.offsetTop ?? innerHeight * 1.2;
    const travel = Math.max(1, element.offsetHeight - pinned.offsetHeight - intro);
    const offset = intro + (index + .45) / aboutTopics.length * travel;
    window.scrollTo({ top: scrollY + element.getBoundingClientRect().top + offset, behavior: "smooth" });
  }

  return <section id="home" ref={cover} className="professional-cover" data-static={staticLayout} aria-label="Introduction">
    <div ref={anchor} id="about" className="professional-about-anchor" aria-hidden="true" />
    <div className="professional-cover-stage" ref={stage} data-about-visible={aboutVisible}>
      <header className="professional-topbar studio-wrap">
        <a href="#home" className="professional-monogram" aria-label="Sanjey Manian home">SM.</a>
        <p>Plano, Texas</p>
        {portfolioLinks.resume && <a className="professional-resume" href={portfolioBase + portfolioLinks.resume.slice(1)} download>Résumé <ArrowUpRight size={15} /></a>}
      </header>
      <section className="studio-hero professional-hero" aria-labelledby="hero-name" inert={aboutVisible && !staticLayout}>
        <div className="professional-cover-footer studio-wrap">
          <div className="professional-cover-meta">
            <div className="professional-cover-detail"><p>AI &amp; Data Engineer</p><p>{chatProfile.availability}</p></div>
            <a className="professional-cover-detail professional-work-link" href="#projects">Explore my work <ArrowDownRight size={19} /></a>
          </div>
          <h1 className="professional-name" id="hero-name">Sanjey Manian</h1>
        </div>
      </section>
      <section id="about-panel" className="professional-about studio-wrap" data-about-topic={aboutTopics[activeTopic].art} aria-labelledby="about-heading" inert={!aboutVisible && !staticLayout}>
        <h2 id="about-heading">About me</h2>
        <div className="professional-about-topics" role="group" aria-label="About me topics">
          {aboutTopics.map((topic, index) => <button key={topic.art} id={`about-topic-${index}`} type="button" aria-pressed={index === activeTopic}
            aria-controls={`about-story-${index}`} onClick={() => selectTopic(index)}>{topic.label}</button>)}
        </div>
        <div className="professional-about-copy">
          {aboutBio.map((paragraph, index) => <div key={aboutTopics[index].art} id={`about-story-${index}`} className="professional-about-story"
            data-active={index === activeTopic} aria-hidden={!staticLayout && index !== activeTopic}>
            <h3>{aboutTopics[index].label}</h3>
            <p>{paragraph}</p>
          </div>)}
        </div>
        <div className="professional-about-identity" aria-hidden="true"><div className="professional-about-art" /></div>
        <a className="professional-about-next" href="#skills">Explore my technical skills <ArrowDownRight size={17} aria-hidden="true" /></a>
      </section>
    </div>
  </section>;
}
