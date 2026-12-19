import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { aboutBio } from "@/data/content";
import { chatProfile, portfolioLinks } from "@/data/portfolio";
import { portfolioBase } from "@/lib/portfolioBase";

export default function ProfessionalCover() {
  const cover = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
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
      const progress = Math.max(0, Math.min(1, -element.getBoundingClientRect().top / (innerHeight * 1.2)));
      pinned.style.setProperty("--cover-about-progress", String(progress));
      setAboutVisible(progress >= .84);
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

  return <section id="home" ref={cover} className="professional-cover" data-static={staticLayout} aria-label="Introduction">
    <div id="about" className="professional-about-anchor" aria-hidden="true" />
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
      <section id="about-panel" className="professional-about studio-wrap" aria-labelledby="about-heading" inert={!aboutVisible && !staticLayout}>
        <h2 id="about-heading">About me</h2>
        <div className="professional-about-copy">{aboutBio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
        <div className="professional-about-identity" aria-hidden="true"><div className="professional-about-art" /></div>
      </section>
    </div>
  </section>;
}
