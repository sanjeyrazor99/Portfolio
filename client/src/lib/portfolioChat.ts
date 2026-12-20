import {
  chatProfile,
  experiences,
  projects,
  skillGroups,
  certifications,
} from "../data/portfolio";
import { aboutBio, favoriteArtists, favoriteAnime, favoriteMovies, favoritePlayers, favoriteTvShows } from "../data/content";

export const topics = [
  {
    id: "projects",
    title: "Projects",
    question: "What projects has Sanjey built?",
  },
  {
    id: "data",
    title: "Data systems",
    question: "How does the defense intelligence pipeline work?",
  },
  {
    id: "ai",
    title: "AI & evaluation",
    question: "What is Sanjey's experience with RAG and LLM evaluation?",
  },
  {
    id: "experience",
    title: "Experience",
    question: "Where has Sanjey worked?",
  },
  {
    id: "skills",
    title: "Technical skills",
    question: "What programming languages and technical skills does Sanjey have?",
  },
  {
    id: "interests",
    title: "Beyond work",
    question: "What are Sanjey’s interests and favorites outside of work?",
  },
  {
    id: "about",
    title: "About Sanjey",
    question: "What is Sanjey studying and what roles is he looking for?",
  },
] as const;

export type Topic = (typeof topics)[number]["id"];
export interface PortfolioSource {
  id: string;
  title: string;
  text: string;
  href: string;
  topic: Topic;
}
export interface PortfolioAnswer {
  text: string;
  sources: PortfolioSource[];
  followups: string[];
  topic?: Topic;
}
const stop = new Set(
  "a an the is are was were of to for in on with and or i me my you your he his she it sanjey manian what how does do has have tell about can more please".split(
    " "
  )
);
function tokens(text: string) {
  return (text.toLowerCase().match(/[a-z0-9+#]+/g) ?? []).filter(
    word => !stop.has(word)
  );
}
export const portfolioSources: PortfolioSource[] = [
  ...projects.map(project => ({
    id: project.id,
    title: project.title,
    text:
      project.subtitle +
      ". " +
      project.description +
      " Technologies: " +
      project.tags.join(", ") +
      ".",
    href: "#project-" + project.id,
    topic: (project.kind === "pipeline" ? "data" : "projects") as Topic,
  })),
  ...experiences.map((role, index) => ({
    id: "experience-" + index,
    title: role.role + " · " + role.org,
    text: [role.dates, role.type, role.location, ...role.bullets]
      .filter(Boolean)
      .join(". "),
    href: "#experience-role-" + (index + 1),
    topic: "experience" as Topic,
  })),
  {
    id: "profile",
    title: "Education & availability",
    text: [
      chatProfile.education,
      chatProfile.availability,
      chatProfile.location,
      chatProfile.coursework,
    ].join(" ") + " " + aboutBio[0],
    href: "#about",
    topic: "about",
  },
  {
    id: "overview",
    title: "AI & data engineering focus",
    text: chatProfile.overview,
    href: "#about",
    topic: "ai",
  },
  {
    id: "creative",
    title: "Creative & business background",
    text: chatProfile.creative,
    href: "#skills",
    topic: "about",
  },
  ...skillGroups.map(group => ({
    id: "skills-" + group.id,
    title: group.title,
    text: group.skills.join(", "),
    href: "#skills",
    topic: (group.id === "garou" ? "ai" : "skills") as Topic,
  })),
  {
    id: "certifications",
    title: "Certifications and training",
    text: certifications.join(". "),
    href: "#skills",
    topic: "skills",
  },
  {
    id: "favorite-soccer",
    title: "Favorite soccer players",
    text: favoritePlayers.map((player, index) => `${index + 1}. ${player.title}${"note" in player ? " (" + player.note + ")" : ""}. ${player.moment}`).join(" "),
    href: "#personality",
    topic: "interests",
  },
  {
    id: "favorite-movies",
    title: "Favorite movies",
    text: favoriteMovies.map((movie, index) => `${index + 1}. ${movie.title}`).join(". "),
    href: "#personality",
    topic: "interests",
  },
  {
    id: "favorite-tv",
    title: "Favorite TV shows",
    text: favoriteTvShows.map((show, index) => `${index + 1}. ${show.title}`).join(". "),
    href: "#personality",
    topic: "interests",
  },
  {
    id: "favorite-music",
    title: "Music taste and favorite artists",
    text: `Sanjey listens to a bit of everything, including hip-hop, R&B, J-pop, and Tamil film music. Some artists on rotation are ${favoriteArtists.map(artist => artist.name).join(", ")}. He is always open to discovering new music.`,
    href: "#music",
    topic: "interests",
  },
  {
    id: "favorite-anime",
    title: "Favorite anime",
    text: favoriteAnime.map((anime, index) => `${index + 1}. ${anime.title}`).join(". "),
    href: "#personality",
    topic: "interests",
  },
];

export function answerPortfolio(
  question: string,
  previousSources: string[] = []
): PortfolioAnswer {
  const normalized = question.toLowerCase();
  let query = question;
  if (
    /\b(that|this|more|it)\b/i.test(question) &&
    tokens(question).length < 4
  ) {
    const previous = portfolioSources.find(
      source => source.id === previousSources[0]
    );
    if (previous) query += " " + previous.title;
  }
  query = query
    .replace(/\betl\b/gi, "ETL ingestion pipelines")
    .replace(/\brag\b/gi, "RAG Supabase retrieval")
    .replace(/\bllm\b/gi, "LLM model evaluation failures")
    .replace(
      /\bstudy|studying|school|degree\b/gi,
      "education university computer science"
    )
    .replace(
      /\blooking for|hiring|internships|available\b/gi,
      "availability internships"
    );
  const terms = [...new Set(tokens(query))];
  const broadProjects = /what projects|show.*projects|projects.*built/i.test(
    normalized
  );
  const broadExperience =
    /where.*worked|work history|experience overview/i.test(normalized);
  const recommends = /\b(recommend|suggest)\b|what.*(?:explore|look at|read|see).*next/i.test(normalized);
  const broadSkills = /what.*(?:technical skills|programming languages)|list.*skills|skills overview/i.test(normalized);
  const musicQuestion = /\b(music|artists?|songs?|playlist|listen(?:s|ing)?)\b/i.test(normalized);
  const broadInterests = /(?:interests|favorites).*(?:outside|work)|outside of work|beyond work/i.test(normalized);
  let sources: PortfolioSource[];
  if (recommends) {
    const prior = previousSources.map(id => portfolioSources.find(source => source.id === id)).find(Boolean);
    const candidates = portfolioSources.filter(source => projects.some(project => project.id === source.id));
    const priorProject = projects.find(project => project.id === prior?.id);
    const related = candidates.filter(source => source.id !== prior?.id).sort((a, b) => {
      const relatedCount = (id: string) => projects.find(project => project.id === id)?.tags.filter(tag =>
        priorProject?.tags.some(previous => previous.toLowerCase() === tag.toLowerCase())
      ).length ?? 0;
      return relatedCount(b.id) - relatedCount(a.id);
    });
    sources = related.slice(0, 3);
  }
  else if (broadProjects)
    sources = portfolioSources
      .filter(source => projects.some(project => project.id === source.id));
  else if (broadExperience)
    sources = portfolioSources
      .filter(source => source.id.startsWith("experience-"));
  else if (broadSkills)
    sources = portfolioSources.filter(source => source.id.startsWith("skills-"));
  else if (musicQuestion)
    sources = portfolioSources.filter(source => source.id === "favorite-music");
  else if (broadInterests)
    sources = portfolioSources.filter(source => source.topic === "interests");
  else
    sources = portfolioSources
      .map(source => {
        const title = tokens(source.title);
        const body = tokens(source.text);
        const matched = terms.filter(
          term => title.includes(term) || body.includes(term)
        );
        const score = matched.reduce((total, term) => {
          const frequency = portfolioSources.filter(doc =>
            tokens(doc.text + " " + doc.title).includes(term)
          ).length;
          return (
            total +
            Math.log(1 + portfolioSources.length / (1 + frequency)) *
              (title.includes(term) ? 3 : 1)
          );
        }, 0);
        return { source, score, matches: matched.length };
      })
      .filter(
        result =>
          result.score > 1.5 &&
          result.matches >= Math.min(2, terms.length) &&
          terms.length > 0
      )
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(result => result.source);
  if (!sources.length)
    return {
      text: "I couldn't find that in Sanjey's portfolio. Try a project, technology, or role below, or contact Sanjey directly for details.",
      sources: [],
      followups: topics.slice(0, 3).map(topic => topic.question),
    };
  const topic: Topic = recommends ? "projects" : broadExperience ? "experience" : broadProjects ? "projects" : broadSkills ? "skills" : broadInterests ? "interests" : sources[0].topic;
  const followups: string[] = topics
    .filter(item => item.id !== topic)
    .slice(0, 2)
    .map(item => item.question);
  if (sources[0].id === "defense-intelligence")
    followups.unshift("What did Sanjey do at The Data Mine?");
  return {
    text: recommends
      ? `I’d start with ${sources.map(source => source.title).join(", ")}. Each source links to the project details so you can choose what interests you most.`
      : broadProjects
      ? `Sanjey has built ${projects.length} projects featured here, including ${projects.map(project => project.title).join(", ")}. The sources below describe each project and its technologies.`
      : broadExperience
        ? `Sanjey has experience at ${experiences.map(role => role.org).join(", ")}. Explore the roles below for his responsibilities and dates.`
        : broadSkills
          ? "His skills span software and data engineering, AI and model evaluation, and creative and business work. The sources list specific technologies and tools."
          : broadInterests
            ? "Sanjey enjoys soccer, movies, TV shows, anime, and a wide range of music. His favorites are linked below."
            : sources[0].text,
    sources,
    followups: followups.slice(0, 3),
    topic,
  };
}

