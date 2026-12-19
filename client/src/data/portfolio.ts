// All biographical content comes from the supplied portfolio brief.
// Hero ranks are fictional visual timeline styling, not professional credentials.
export type PortfolioLens = "saitama" | "garou" | "creative";

export interface Experience {
  role: string;
  org: string;
  type?: string;
  location?: string;
  dates: string;
  bullets: string[];
  aside?: string;
  rank: string;
  lens: PortfolioLens;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  github: string | null;
  demo: string | null;
  kind: "game" | "ai" | "analytics" | "pipeline" | "robot";
}

export interface SkillGroup {
  id: PortfolioLens;
  title: string;
  subtitle: string;
  skills: string[];
  color: string;
}

export interface PortfolioStat {
  value: number;
  prefix?: string;
  suffix: string;
  label: string;
}

// Newest start date first; simultaneous starts retain their source order.
export const experiences: Experience[] = [
  {
    role: "EAA Data Engineer Intern",
    org: "NGAI",
    type: "Internship",
    location: "Remote (Los Angeles, CA)",
    dates: "Oct 2026 – Present",
    bullets: [
      "I build ingestion pipelines and connect REST APIs for NGAI’s Enterprise Advanced Analytics platform.",
      "I use Python, PostgreSQL, and Frappe to standardize records, match entries that refer to the same entity, and check incoming data automatically.",
      "I also build data models for reporting, track where the data came from, and set access rules for each tenant.",
    ],
    rank: "S-Class",
    lens: "saitama",
  },
  {
    role: "Engineer / Researcher",
    org: "Sports Analytics Club at UTD",
    location: "On-site, Richardson, TX",
    dates: "Aug 2026 – Present",
    bullets: [
      "I use NHL play-by-play data to estimate each shot's chance of scoring in real time. The model looks at location, angle, distance, shot type, rebounds, and rushes.",
      "I use Python, pandas, scikit-learn, and XGBoost to estimate shot quality and calculate Goals Saved Above Expected (GSAx). I use Streamlit and Plotly to show shot maps and goalie performance.",
    ],
    rank: "A-Class",
    lens: "garou",
  },
  {
    role: "Events / Video Editor Officer",
    org: "Google Developer Group UTD",
    type: "Part-time",
    location: "On-site, Richardson, TX",
    dates: "Aug 2026 – Present",
    bullets: [
      "I help plan and run workshops, hackathons, and networking events for students at UT Dallas.",
      "I produce and edit short videos and event recaps to help promote the group’s events.",
      "I work with the other officers to coordinate speakers, venues, and event logistics.",
    ],
    rank: "A-Class",
    lens: "creative",
  },
  {
    role: "Barista",
    org: "Feng Cha",
    type: "Part-time",
    location: "On-site, Plano, TX",
    dates: "Jun 2026 – Present",
    bullets: [
      "I make teas, other drinks, and desserts, following the same recipes and presentation standards during busy shifts.",
      "Held 100% order accuracy across 150+ transactions per shift by double-checking every ticket.",
      "During rushes, I work with the team to get drinks out quickly and keep orders moving.",
    ],
    aside: "",
    rank: "B-Class",
    lens: "saitama",
  },
  {
    role: "Undergraduate Data Science Researcher",
    org: "The Data Mine, Purdue University",
    type: "Internship",
    location: "Hybrid",
    dates: "Jan 2026 – Present",
    bullets: [
      "For Air Force and DoD projects, I wrote Python pipelines to collect and clean unstructured data from SEC.gov, PatentsView, and SAM.gov. That cut collection time by an estimated 80%.",
      "I built and deployed a Streamlit app so teams could explore large commercial and defense datasets.",
      "I packaged the pipeline and the app with Docker so they could deploy consistently as usage grew.",
      "I added retrieval-augmented generation (RAG) with Supabase to support complex queries, organize the database schema, and speed up retrieval.",
      "I reviewed more than 1,000 records from PitchBook, USASpending.gov, and SAM.gov and wrote reports on the commercial technology trends I found.",
    ],
    rank: "B-Class",
    lens: "saitama",
  },
  {
    role: "AI Trainer & Data Annotator",
    org: "Handshake AI (Project Lizard)",
    dates: "Jan 2026 – Present",
    bullets: [
      "I tested how an AI model reasoned about images and documented more than 100 failures and hallucinations.",
      "I looked at why the model got those cases wrong and wrote training examples around them.",
    ],
    aside: "",
    rank: "B-Class",
    lens: "garou",
  },
  {
    role: "Account Manager",
    org: "Ecommerce (Amazon FBA Business)",
    type: "Full-time",
    location: "Remote",
    dates: "Sep 2023 – Present",
    bullets: [
      "I manage the Amazon account for an online retail business.",
      "The business uses Fulfillment by Amazon (FBA), so Amazon fills customer orders.",
      "I started in September 2023 and manage the account remotely full-time.",
    ],
    rank: "C-Class",
    lens: "creative",
  },
  {
    role: "Video Editor",
    org: "YouTube Creators",
    type: "Part-time",
    location: "Remote, United States",
    dates: "Jan 2020 – Present",
    bullets: [
      "I started editing videos for YouTube creators in 2020.",
      "My work also includes search engine optimization (SEO).",
      "I use analytics as part of the editing work.",
    ],
    rank: "C-Class",
    lens: "creative",
  },
];

export const projects: Project[] = [
  {
    id: "amuse-us",
    title: "aMuse-Us",
    subtitle: "Multiplayer AI Social-Deduction Game · HackTX, 2026",
    description:
      "My team of four built a multiplayer social deduction game at HackTX where an AI participates as one of the players. Players can talk to each other and interact with the AI during the game. We built the interface in React and TypeScript and used Node.js with Socket.IO to keep the game state synchronized across players. The project gave me experience combining conversational AI with real-time multiplayer gameplay.",
    tags: ["React", "TypeScript", "Node.js", "Socket.IO", "Conversational AI"],
    github: "https://github.com/Sourpatchdurpy/aMuse-Us",
    demo: null,
    kind: "game",
  },
  {
    id: "memeotron",
    title: "MEMEoTron",
    subtitle:
      "Meme Trend Analysis for Marketing Research · HackUTD, Nov 2025",
    description:
      "At HackUTD, our team had 24 hours to build a tool for spotting meme trends as they happened. We collected posts, used Google Cloud OCR to extract text from images, and analyzed the results with NVIDIA Nemotron in Google Colab. Our goal was to help marketing teams understand what people were talking about online, including trends that appeared in images. It was a hands-on way to learn how OCR and language models can work together.",
    tags: ["LLMs", "OCR", "Multimodal", "Nemotron", "Google Cloud"],
    github: "https://github.com/tylerle29/Memotron",
    demo: null,
    kind: "ai",
  },
  {
    id: "nhl-analytics",
    title: "NHL Expected Goals (xG) & GSAx Analytics",
    subtitle: "Sports Analytics Club at UTD",
    description:
      "With the Sports Analytics Club at UTD, I use NHL play-by-play data to estimate the probability of each shot becoming a goal. The model considers factors such as distance, angle, shot type, rebounds, and rushes. I work with Python, pandas, scikit-learn, and XGBoost to calculate expected goals and Goals Saved Above Expected (GSAx). I use Streamlit and Plotly to visualize shot locations and compare goalie performance.",
    tags: [
      "Python",
      "pandas",
      "scikit-learn",
      "XGBoost",
      "Streamlit",
      "Plotly",
    ],
    github: null,
    demo: null,
    kind: "analytics",
  },
  {
    id: "defense-intelligence",
    title: "Automated Defense Intelligence Pipeline",
    subtitle: "Small Business Consulting Corp. & The Data Mine",
    description:
      "Through Purdue’s Data Mine, I built Python ETL pipelines to collect information from 5 intelligence sources, including SEC.gov, PatentsView, and SAM.gov. The pipelines clean unstructured records and load them into a shared database, making the data easier to search and analyze. This work supports research into commercial and defense technologies and cut data collection time by an estimated 80%.",
    tags: ["Python", "ETL", "SQL"],
    github: null,
    demo: null,
    kind: "pipeline",
  },
  {
    id: "backpack-robot",
    title: "Backpack Robot",
    subtitle:
      "Robot That Follows a Person and Avoids Obstacles · Personal Project, Jul 2024",
    description:
      "I built a personal robotics project around the idea of a backpack that could follow its owner. I programmed an Arduino to control the robot and used ultrasonic sensors to detect obstacles in its path. I tested the robot in real-world trials to see how it responded while following a person and navigating around obstacles. It was a chance to combine code, sensors, and physical movement in one project.",
    tags: ["Arduino", "Sensors", "Robotics"],
    github: null,
    demo: null,
    kind: "robot",
  },
];

export const skillGroups: SkillGroup[] = [
  {
    id: "saitama",
    title: "Software & Data",
    subtitle: "Build & ship",
    color: "#FFD400",
    skills: [
      "Python (pandas)",
      "SQL (PostgreSQL)",
      "JavaScript",
      "TypeScript",
      "Java",
      "C++",
      "React",
      "Node.js",
      "Socket.IO (WebSockets)",
      "REST APIs",
      "Docker",
      "Git",
      "Google Cloud (OCR)",
      "Supabase",
      "Streamlit",
      "Frappe Framework",
      "IT Integration",
      "Linux/Unix",
    ],
  },
  {
    id: "garou",
    title: "AI & Evaluation",
    subtitle: "AI & evaluation",
    color: "#7B2CBF",
    skills: [
      "Large Language Models (LLMs)",
      "Generative AI",
      "Retrieval-Augmented Generation (RAG)",
      "Conversational AI",
      "Model Evaluation",
      "Open-Source Models (NVIDIA Nemotron)",
      "Machine Learning (scikit-learn, XGBoost)",
      "Debugging & Root-Cause Analysis",
      "Problem Solving",
    ],
  },
  {
    id: "creative",
    title: "Creative & Business",
    subtitle: "Creative & business",
    color: "#00E5FF",
    skills: [
      "Video Editing",
      "Event Planning",
      "Search Engine Optimization (SEO)",
      "Analytical Skills",
      "E-commerce / Amazon FBA account management",
      "Technical documentation",
      "Teamwork",
    ],
  },
];

export const stats: PortfolioStat[] = [
  { value: 100, suffix: "+", label: "LLM failures logged" },
  { value: 80, prefix: "~", suffix: "%", label: "less data-collection time" },
  { value: 1000, suffix: "+", label: "records analyzed" },
  { value: 24, suffix: "-hour", label: "hackathon build" },
  { value: 44, suffix: "", label: "commits (aMuse-Us)" },
  { value: 5, suffix: "", label: "intelligence sources integrated" },
  { value: 6, suffix: "+", label: "years video editing" },
];

// Supplied resume and two GitHub URLs are attached; reel, demos and form endpoint remain pending.
// Null links must stay inactive until Sanjey supplies the real destinations.
export const portfolioLinks = {
  resume: "/sanjey-resume-public.pdf" as string | null,
  reel: null as string | null,
  formspree: null as string | null,
  email: "maniansanjey@gmail.com",
  linkedin: "https://www.linkedin.com/in/sanjeymanian/",
};

export const certifications: string[] = [
  "NOCTI Certification – Cybersecurity",
  "AI Engineering with Python (in progress)",
];
export const chatProfile = {
  name: "Sanjey Manian",
  headline: "AI/LLM & Data Engineer",
  location: "Plano, TX",
  education: "B.S. in Computer Science, The University of Texas at Dallas, expected 2028.",
  availability: "Open to Data & AI internships.",
  coursework: "Data Structures & Algorithms, Object-Oriented Programming, Databases (SQL), Linux/Unix Systems.",
  overview: "Builds LLM-powered and machine learning systems in Python, including a RAG system on Supabase and an AI player for a real-time multiplayer game. Builds enterprise data pipelines and has stress-tested a multimodal generative AI model to log 100+ failures.",
  creative: "Video editing for YouTube creators since 2020 and work in an Amazon FBA e-commerce business since 2023.",
};
