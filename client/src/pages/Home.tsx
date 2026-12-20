import { portfolioBase } from "@/lib/portfolioBase";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowDownRight, ArrowUpRight, BriefcaseBusiness, Check, CircleDot, Code2, Copy, Film, House, Layers, Menu, MessageCircle, Moon, Sparkles, Sun, Tv, UserRound } from "lucide-react";
import ParticlePortrait from "@/components/portfolio/ParticlePortrait";
import ProfessionalCover from "@/components/portfolio/ProfessionalCover";
import FavoriteWallpapers from "@/components/portfolio/FavoriteWallpapers";
import MusicInterest from "@/components/portfolio/MusicInterest";
import ExperienceGallery from "@/components/portfolio/ExperienceGallery";
import { supportsPitchCanvas } from "@/components/portfolio/PitchBall";
import PitchReplay from "@/components/portfolio/PitchReplay";
import ProjectArtwork from "@/components/portfolio/ProjectArtwork";
import SkillsExplorer from "@/components/portfolio/SkillsExplorer";
import PortfolioChat from "@/components/portfolio/PortfolioChat";
import { aboutBio, personality } from "@/data/content";
import { useStudioMotion } from "@/hooks/useStudioMotion";
import { usePortfolioHaptics } from "@/hooks/usePortfolioHaptics";
import {
  certifications,
  chatProfile,
  experiences,
  portfolioLinks,
  projects,
} from "@/data/portfolio";

const PlayableMatch = lazy(() => import("@/components/portfolio/match/PlayableMatch"));
const PlayableGalaxy = lazy(() => import("@/components/portfolio/galaxy/PlayableGalaxy"));

const links = [
  ["About", "#about"],
  ["Projects", "#projects"],
  ["Experience", "#experience"],
  ["Skills", "#skills"],
  ["Personality", "#personality"],
  ["Chat", "#contact"],
] as const;

const professionalLinks = [
  { label: "Home", short: "Home", href: "#home", Icon: House },
  { label: "About", short: "About", href: "#about", Icon: UserRound },
  { label: "Technical skills", short: "Skills", href: "#skills", Icon: Code2 },
  { label: "Projects", short: "Work", href: "#projects", Icon: Layers },
  { label: "Experience", short: "Career", href: "#experience", Icon: BriefcaseBusiness },
  { label: "Beyond work", short: "Beyond", href: "#personality", Icon: Sparkles },
  { label: "Contact", short: "Contact", href: "#contact", Icon: MessageCircle },
] as const;

type ProjectKind = (typeof projects)[number]["kind"];

const personalityIcons = { soccer: CircleDot, movies: Film, tv: Tv, anime: Layers };

const projectKinds: Record<ProjectKind, string> = {
  game: "Games",
  ai: "AI",
  analytics: "Analytics",
  pipeline: "Pipelines",
  robot: "Robotics",
};


const projectVisuals = {
  game: { stages: ["Player", "Game server", "AI player"] },
  ai: { stages: ["Collect", "Read images", "Analyze"] },
  analytics: { stages: ["Shot data", "xG model", "Goalie visuals"] },
  pipeline: { stages: ["5 sources", "Python ETL", "Database"] },
  robot: { stages: ["Sense", "Decide", "Navigate"] },
} satisfies Record<ProjectKind, { stages: string[] }>;


function SkillsSection({ professional }: { professional: boolean }) {
  return (
    <section id="skills" className="studio-section studio-warm-section" aria-labelledby="skills-heading">
      {!professional && <PitchReplay chapter="skills" />}
      <div className="studio-wrap studio-skills-scene match-skills">
        <div className="studio-section-head" data-reveal="heading">
          <div>{!professional && <p className="match-kicker">The squad</p>}<h2 id="skills-heading">Technical skills</h2></div>
          <p>{chatProfile.education}</p>
        </div>
        <SkillsExplorer professional={professional} />
        <div className="studio-education" data-reveal>
          <div><h3>Coursework</h3><p>{chatProfile.coursework}</p></div>
          <div><h3>Certifications &amp; training</h3><ul>{certifications.map(item => <li key={item}>{item}</li>)}</ul></div>
        </div>
      </div>
    </section>
  );
}

export default function Home({ professional = false }: { professional?: boolean } = {}) {
  const studio = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const coverSequence = useRef<HTMLDivElement>(null);
  const [matchView, setMatchView] = useState<"play" | "standard">("standard");
  const playMatch = matchView === "play";
  const [matchUnavailable, setMatchUnavailable] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(professional ? "dark" : "light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(professional ? "portfolio-professional-theme" : "portfolio-comic-theme");
      if (professional && saved === null) return;
      if (saved === "light" || saved === "dark") setTheme(saved);
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark");
    } catch {
      // The theme still works for this visit if storage is unavailable.
    }
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      localStorage.setItem(professional ? "portfolio-professional-theme" : "portfolio-comic-theme", next);
    } catch {
      // Keep the selected theme in memory.
    }
  }

  const [aboutVisible, setAboutVisible] = useState(false);
  const [aboutStarted, setAboutStarted] = useState(false);

  useEffect(() => {
    const sequence = coverSequence.current;
    const cover = sequence?.querySelector<HTMLElement>(".studio-cover-shell");
    const checkpoint = sequence?.querySelector<HTMLElement>(".studio-about-anchor");
    if (!sequence || !cover || !checkpoint) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const previewMotion = import.meta.env.DEV && new URLSearchParams(location.search).get("motion") === "on";
    let frame = 0;

    function update() {
      frame = 0;
      if (!sequence || !cover || !checkpoint) return;
      const scrolled = Math.max(0, -sequence.getBoundingClientRect().top);
      const progress = Math.min(1, scrolled / Math.max(1, checkpoint.offsetTop));
      const reveal = preference.matches && !previewMotion ? Number(progress >= 0.5) : progress;
      cover.style.setProperty("--about-progress", String(reveal));
      setAboutVisible(reveal >= 0.65);
      setAboutStarted(reveal > 0);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  const [query, setQuery] = useState("");
  const [projectKind, setProjectKind] = useState<ProjectKind | "all">("all");
  const [activeProject, setActiveProject] = useState("");
  const [chapter, setChapter] = useState("home");
  useStudioMotion(studio, setActiveProject, setChapter);
  usePortfolioHaptics(studio, chapter);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    let frame = 0;
    let navigation: gsap.core.Tween | undefined;
    const root = studio.current;
    const cancelNavigation = () => { navigation?.kill(); navigation = undefined; };
    function moveTo(target: HTMLElement, smooth: boolean) {
      cancelNavigation();
      if (!professional) {
        target.scrollIntoView({ behavior: smooth ? "auto" : "instant" });
        return;
      }
      const experienceRole = target.matches(".professional-experience-role");
      if (experienceRole) {
        window.dispatchEvent(new Event("portfolio:experience-role"));
        const section = document.getElementById("experience");
        if (section && !target.closest(".professional-experience-run[data-static=true]")) target = section;
      }
      const immersiveChapter = target.id === "experience" || target.id === "about";
      const padding = immersiveChapter ? 0 : parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const top = target.id === "home" ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - padding - margin);
      const position = { top: window.scrollY };
      if (!smooth || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollTo({ top, behavior: "instant" });
        return;
      }
      navigation = gsap.to(position, {
        top,
        duration: Math.min(1.25, Math.max(.52, Math.abs(top - position.top) / 2200)),
        ease: "power2.inOut",
        onUpdate: () => window.scrollTo({ top: position.top, behavior: "instant" }),
        onComplete: () => { navigation = undefined; },
      });
    }
    function handleAnchor(event: MouseEvent) {
      if (!professional || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const href = link?.getAttribute("href");
      if (!href || href === "#main") return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== href) history.pushState(null, "", href);
      if (href === "#experience") window.dispatchEvent(new Event("portfolio:experience-role"));
      moveTo(target, true);
    }
    function revealLinkedProject(event?: HashChangeEvent) {
      const id = location.hash.slice(1);
      const project = projects.find(item => id === "project-" + item.id);
      if (!project) return;
      setMatchView("standard");
      const waypoint = document.getElementById(id);
      if (professional && event && waypoint) return;
      if (!waypoint) {
        setProjectKind("all");
        setQuery("");
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) moveTo(target, !!event);
      });
    }
    const initialChapter = location.hash.slice(1);
    if (links.some(([, href]) => href === location.hash) || initialChapter === "music") {
      frame = requestAnimationFrame(() => {
        const target = document.getElementById(initialChapter);
        if (target) moveTo(target, false);
      });
    } else if (professional && /^experience-role-\d+$/.test(initialChapter)) {
      frame = requestAnimationFrame(() => {
        const target = document.getElementById(initialChapter);
        if (target) moveTo(target, false);
      });
    } else {
      revealLinkedProject();
    }
    const interruptKey = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) cancelNavigation();
    };
    if (professional) {
      root?.addEventListener("click", handleAnchor);
      window.addEventListener("wheel", cancelNavigation, { passive: true });
      window.addEventListener("touchstart", cancelNavigation, { passive: true });
      window.addEventListener("keydown", interruptKey);
      window.addEventListener("popstate", cancelNavigation);
    }
    window.addEventListener("hashchange", revealLinkedProject);
    return () => {
      root?.removeEventListener("click", handleAnchor);
      window.removeEventListener("wheel", cancelNavigation);
      window.removeEventListener("touchstart", cancelNavigation);
      window.removeEventListener("keydown", interruptKey);
      window.removeEventListener("popstate", cancelNavigation);
      window.removeEventListener("hashchange", revealLinkedProject);
      cancelAnimationFrame(frame);
      cancelNavigation();
    };
  }, [professional]);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visibleProjects = projects.filter(project => {
    const text = [project.title, project.subtitle, project.description, ...project.tags].join(" ").toLowerCase();
    return (projectKind === "all" || project.kind === projectKind) && words.every(word => text.includes(word));
  });

  const selectedProject = visibleProjects.find(project => project.id === activeProject) ?? visibleProjects[0];

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(portfolioLinks.email);
      setCopyStatus("Email copied");
    } catch {
      setCopyStatus("Copy the address directly or select it to open your email app.");
    }
  }

  return (
    <div className={professional ? "studio professional-mode" : "studio"} ref={studio} data-comic-theme={theme} data-particle-chapter={professional ? chapter : undefined}>
      {professional && <div className="professional-scene"><ParticlePortrait chapter={chapter} theme={theme} activeProject={activeProject} /></div>}
      <svg className="studio-portrait-inks" aria-hidden="true" width="0" height="0">
        <defs>
          <filter id="portrait-warm-ink" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="1.13 0 0 0 .025  0 .88 0 0 .005  0 0 .73 0 .025  0 0 0 1 0" />
          </filter>
          <filter id="portrait-violet-ink" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="1.09 0 0 0 .035  0 .89 0 0 .012  0 0 1.22 0 .06  0 0 0 1 0" />
          </filter>
        </defs>
      </svg>
      <nav className={professional ? "studio-chapter-dock professional-dock" : "studio-chapter-dock"} aria-label="Portfolio sections">
        {professional ? professionalLinks.map(({ label, short, href, Icon }) => (
          <a key={href} href={href} aria-label={label} aria-current={chapter === href.slice(1) ? "location" : undefined}>
            <Icon size={16} strokeWidth={1.6} aria-hidden="true" /><span className="professional-dock-label professional-dock-label-wide">{label}</span><span className="professional-dock-label professional-dock-label-compact">{short}</span>
          </a>
        )) : <>
          <a href="#home" aria-current={chapter === "home" ? "location" : undefined}>Home</a>
          {links.map(([label, href]) => (
            <a key={href} href={href} aria-current={chapter === href.slice(1) ? "location" : undefined}>{label}</a>
          ))}
        </>}
        <button type="button" className="studio-theme-toggle" onClick={toggleTheme} aria-pressed={theme === "dark"} aria-label="Dark theme" title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          {professional ? theme === "dark" ? <Moon size={17} strokeWidth={1.6} aria-hidden="true" /> : <Sun size={17} strokeWidth={1.6} aria-hidden="true" /> : theme === "dark" ? "Dark" : "Light"}
        </button>
      </nav>
      <a className="studio-skip" href="#main">Skip to content</a>
      <main id="main">
        {professional ? <ProfessionalCover /> : <div id="home" ref={coverSequence} className="studio-cover-sequence">
          <div id="about" className="studio-about-anchor" aria-hidden="true" />
          <div className="studio-cover-shell" data-about-started={aboutStarted}>
            <section className="studio-hero" aria-labelledby="hero-name">
              <div className="pitch-cover-number" aria-hidden="true">10</div>
              <div className="studio-portrait">
                <img
                  src={`${portfolioBase}sanjey-portrait-color.svg`}
                  width={1122}
                  height={1402}
                  alt="Portrait of Sanjey Manian"
                  fetchPriority="high"
                />
                <img
                  className="studio-portrait-shoulders"
                  aria-hidden="true"
                  src={`${portfolioBase}sanjey-portrait-color.svg`}
                  width={1122}
                  height={1402}
                  alt=""
                />
              </div>
              <header className="studio-header studio-wrap">
                <p className="studio-location"><span>Based in</span><br />Plano, Texas</p>
                <nav className="studio-cover-nav" aria-label="Main navigation">
                  {links.slice(0, -1).map(([label, href]) => <a key={href} href={href}>{label}</a>)}
                </nav>
                <a className="studio-cover-contact" href="#contact">Ask my portfolio <ArrowUpRight size={16} strokeWidth={1.5} /></a>
                <details ref={menu} className="studio-menu" onKeyDown={event => {
                  if (event.key === "Escape" && menu.current?.open) {
                    menu.current.open = false;
                    menu.current.querySelector("summary")?.focus();
                  }
                }}>
                  <summary><Menu size={16} strokeWidth={1.5} /> Menu</summary>
                  <nav aria-label="Main navigation">
                    {links.map(([label, href]) => (
                      <a key={href} href={href} onClick={() => {
                        if (menu.current) menu.current.open = false;
                      }}>{label}<ArrowDownRight size={16} strokeWidth={1.5} /></a>
                    ))}
                  </nav>
                </details>
              </header>
              <div className="studio-wrap studio-hero-inner">
                <h1 id="hero-name"><span>SANJEY</span>{" "}<span>MANIAN</span></h1>
              </div>
              <div className="studio-wrap studio-cover-footer">
                <div className="studio-cover-links">

                  <a href={portfolioLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={16} strokeWidth={1.5} /></a>
                  {portfolioLinks.resume && <a href={portfolioBase + portfolioLinks.resume.slice(1)} download>Résumé <ArrowUpRight size={16} strokeWidth={1.5} /></a>}
                </div>
                <a className="studio-button studio-cover-cta" href="#projects">View my work <ArrowDownRight size={16} strokeWidth={1.5} /></a>
              </div>
            </section>
            <section
              id="about-panel"
              className="studio-cover-about"
              aria-labelledby="about-heading"
              inert={!aboutVisible}
            >
              <div className="studio-about-bio">
                <a className="studio-cover-about-back" href="#home">Back to cover</a>
                <h2 id="about-heading">About me</h2>
                {aboutBio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                <a className="studio-about-link" href="#projects">
                  View projects <ArrowDownRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </section>
          </div>
        </div>}

        {professional && <>
          <div className="professional-flight-gap" aria-hidden="true" />
          <SkillsSection professional />
        </>}
        {professional && <div className="professional-flight-gap" aria-hidden="true" />}
        <section id="projects" className="studio-section studio-warm-section studio-work-gallery match-work"
          data-match-playing={playMatch ? "true" : undefined} data-work-view={playMatch ? undefined : "original"} aria-labelledby="work-heading">
          <div className={playMatch ? "studio-wrap studio-gallery-layout match-gallery" : "studio-wrap studio-gallery-layout"}>
            <aside className={playMatch ? "sr-only" : "studio-gallery-sidebar"}>
              {!professional && <p className="match-kicker">Project scouting</p>}
              <h2 id="work-heading">Selected work</h2>
              {!playMatch && (
                <div className="project-view-options" role="group" aria-label="Choose how to explore projects">
                  <a href="#project-carousel">Scroll projects</a>
                  <button type="button" onClick={() => {
                    if (supportsPitchCanvas()) setMatchView("play");
                    else setMatchUnavailable(true);
                  }}>{professional ? "Play galaxy shooter" : "Play the 3D match"}</button>
                </div>
              )}
              {!playMatch && matchUnavailable && <p role="status">WebGL is unavailable. You can browse all projects below.</p>}
              {!playMatch && <>
              <nav className="studio-project-index" aria-label="Project index">
                {visibleProjects.map(project => (
                  <a key={project.id} href={`#project-${project.id}`} aria-current={project.id === selectedProject?.id ? "true" : undefined}>
                    <span aria-hidden="true">{String(projects.indexOf(project) + 1).padStart(2, "0")}</span>{project.title}
                  </a>
                ))}
              </nav>
              <div className="studio-search">
                <label htmlFor="project-search">Search projects</label>
                <input id="project-search" type="search" value={query} onChange={event => setQuery(event.target.value)} />
              </div>
              <div className="studio-filters" role="group" aria-label="Filter projects by category">
                <button type="button" aria-pressed={projectKind === "all"} onClick={() => setProjectKind("all")}>All projects</button>
                {projects.map(({ kind }) => kind).filter((kind, index, kinds) => kinds.indexOf(kind) === index).map(kind => (
                  <button key={kind} type="button" aria-pressed={projectKind === kind} onClick={() => setProjectKind(kind)}>{projectKinds[kind]}</button>
                ))}
              </div>
              <p className="studio-gallery-count" role="status">{visibleProjects.length} of {projects.length} projects</p>
              </>}
            </aside>
            {playMatch ? <Suspense fallback={<p role="status">{professional ? "Launching mission…" : "Loading the stadium…"}</p>}>
              {professional ? <PlayableGalaxy theme={theme} onExit={() => setMatchView("standard")} /> : <PlayableMatch onExit={() => setMatchView("standard")} />}
            </Suspense> : <div id="project-carousel" className="studio-projects">
              {visibleProjects.map(project => {
                const { stages } = projectVisuals[project.kind];
                return (
                  <article key={project.id} id={`project-${project.id}`} className="studio-project" data-reveal data-project-kind={project.kind}>
                    <figure className="studio-project-figure">
                      {!professional && <div className="studio-display-bar" aria-hidden="true"><span>{project.title}</span><span><i /> {projectKinds[project.kind]}</span></div>}
                      <div className="studio-project-visual" data-kind={project.kind} data-particle-artwork={professional || undefined} aria-hidden="true">
                        {!professional && <ProjectArtwork kind={project.kind} />}
                      </div>
                      <figcaption>{stages.join(" → ")}</figcaption>
                    </figure>
                    <header className="studio-project-heading">
                      <p className="studio-project-category">{projectKinds[project.kind]}</p>
                      <h3>{project.title}</h3>
                      <p className="studio-project-context">{project.subtitle}</p>
                    </header>
                    <div className="studio-project-notes">
                      <p>{project.description}</p>
                      <ul className="studio-tags" aria-label="Technologies">
                        {project.tags.map(tag => <li key={tag}>{tag}</li>)}
                      </ul>
                    </div>
                    {project.github && <a href={project.github} target="_blank" rel="noreferrer">View on GitHub <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" /></a>}
                  </article>
                );
              })}
              {!visibleProjects.length && <p>No projects match these filters. <button type="button" onClick={() => { setProjectKind("all"); setQuery(""); }}>Clear filters</button></p>}
            </div>}
          </div>
        </section>

        {professional && <div className="professional-flight-gap" aria-hidden="true" />}
        <section id="experience" className="studio-section studio-warm-section" aria-labelledby="experience-heading">
          <div className="studio-wrap studio-experience-gallery-wrap">
            <ExperienceGallery roles={experiences} professional={professional} />
          </div>
        </section>

        {!professional && <SkillsSection professional={false} />}

        {professional && <div className="professional-flight-gap" aria-hidden="true" />}
        <section id="personality" className="studio-section studio-warm-section" aria-labelledby="personality-heading">
          <div className="studio-wrap personality-content">
            <header className="match-heading">
              <h2 id="personality-heading">{professional ? "Beyond work" : "Personality"}</h2>
              <p className="personality-intro">{personality.intro}</p>
              {professional && <p className="professional-interest-hint">Hover or select a favorite to see its artwork in particles.</p>}
            </header>
            <ul className="personality-interests">
              {personality.interests.map(({ id, title }) => (
                <FavoriteWallpapers key={id} kind={id} title={title} icon={personalityIcons[id]} professional={professional} />
              ))}
              <MusicInterest professional={professional} />
            </ul>
          </div>
        </section>

        {professional && <div className="professional-flight-gap" aria-hidden="true" />}
        <section id="contact" className="studio-section studio-warm-section" aria-labelledby="contact-heading">
          {!professional && <PitchReplay chapter="contact" />}
          {!professional && <div className="match-tunnel" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => (
              <i key={index} style={{ transform: `translateZ(${index * -105}px)` }} />
            ))}
          </div>}
          <div id="contact-panel" className="studio-wrap studio-chat-workspace match-contact">
            <header className="match-heading">
              {!professional && <p className="match-kicker">Mixed zone</p>}
              <h2 id="contact-heading">Let’s talk.</h2>
              {professional && <div className="professional-contact-art" aria-hidden="true" />}
              {professional && <div className="professional-contact-links">
                <p>{chatProfile.availability}</p>
                <div><a href={"mailto:" + portfolioLinks.email}>Email me <ArrowUpRight size={17} aria-hidden="true" /></a>
                  <a href={portfolioLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={17} aria-hidden="true" /></a></div>
              </div>}
            </header>
            <PortfolioChat>
              <a href={"mailto:" + portfolioLinks.email}>Email</a>
              <button type="button" onClick={copyEmail} aria-label="Copy email address">
                {copyStatus === "Email copied" ? <Check size={16} /> : <Copy size={16} />}
              </button>
              <a href={portfolioLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={14} /></a>
              <span className="sr-only" role="status">{copyStatus}</span>
            </PortfolioChat>
          </div>
        </section>
      </main>
      <footer className="studio-footer studio-paper">
        <div className="studio-wrap studio-footer-inner">
          <div><span>© Sanjey Manian</span><a href="#home">Back to top <ArrowUpRight size={16} strokeWidth={1.5} /></a></div>
          <p className="studio-footer-mark" aria-hidden="true" data-reveal="heading">SANJEY MANIAN</p>
        </div>
      </footer>
    </div>
  );
}
