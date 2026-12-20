export const aboutBio = [
  "I’m Sanjey Manian, a sophomore studying Computer Science at the University of Texas at Dallas. I’m interested in software development, data engineering, and AI, and I’ve been exploring these areas through my work and personal projects.",
  "At NGAI, I’m gaining experience in enterprise software development and data engineering. Through Purdue’s Data Mine, I’ve worked on AI-powered information retrieval systems and learned how to make large, messy datasets easier to work with.",
  "Outside of work and classes, I enjoy hackathons, building personal projects, and meeting people who bring different perspectives. Right now, I’m looking to gain more industry experience, learn from experienced engineers, and keep growing both technically and professionally.",
] as const;

export const contactCopy = {
  welcome: "Curious about something I’ve worked on?",
  prompt: "Pick a topic or ask about a project, a role, or a tool I’ve used.",
  sources: "Answers use the information on this site and link back to the relevant sections.",
} as const;

export const personality = {
  intro: "I watch a lot of soccer, movies, TV shows and anime, and I’m always listening to music. Here are some favorites I keep coming back to.",
  interests: [
    { id: "soccer", title: "Soccer", description: "Live matches, highlights, and replays." },
    { id: "movies", title: "Movies", description: "Anything from a big release to a movie I’ve been meaning to catch up on." },
    { id: "tv", title: "TV shows", description: "A series I can settle into, one episode at a time." },
    { id: "anime", title: "Anime", description: "Long-running series and shorter stories I can finish over a weekend." },
  ],
} as const;

export const favoriteMovies = [
  { title: "Ford v Ferrari", poster: "ford-v-ferrari.jpg", accent: "#a7d7ff", position: "center 28%" },
  { title: "The Batman", poster: "the-batman.jpg", accent: "#ff7166", position: "center 23%" },
  { title: "Rocky", poster: "rocky.jpg", accent: "#e8d196" },
] as const;

export const favoritePlayers = [
  {
    title: "Messi", note: "The GOAT", moment: "Header vs. Manchester United · 2009 Champions League final",
    poster: "messi.jpg", accent: "#95dcff", position: "64% 26%",
    credit: "Reuters via beIN SPORTS",
    source: "https://www.beinsports.com/en-us/soccer/mls/articles-video/-video-lionel-messi-chose-this-goal-as-the-best-of-his-entire-career-2025-05-22",
  },
  {
    title: "Neymar", moment: "The late free kick vs. PSG · La Remontada, 2017",
    poster: "neymar.jpg", accent: "#ffe279", position: "50% 27%",
    credit: "Match photo via GOAL",
    source: "https://www.goal.com/es-cl/noticias/neymar-mi-mejor-recuerdo-en-el-futbol-la-remontada-de-barcelona-ante-psg/1ndyniwupf8dt1ug9ex0jywj2i",
  },
  {
    title: "Modrić", moment: "Outside-of-the-boot assist vs. Chelsea · 2022",
    poster: "modric.jpg", accent: "#ffaca6", position: "65% 35%",
    credit: "Match photo via Người Đưa Tin",
    source: "https://www.nguoiduatin.vn/modric-kien-tao-sieu-pham-khien-chelsea-tro-thanh-cuu-vuong-204549576.htm",
  },
] as const;

export const favoriteTvShows = [
  { title: "Daredevil", poster: "daredevil.jpg", accent: "#ff8279", wallpaper: "daredevil-wide.jpg", position: "31% 32%" },
  { title: "Dark", poster: "dark.jpg", accent: "#f5d17c", wallpaper: "dark-wide.jpg", position: "46% 50%" },
  { title: "My Name", poster: "my-name.jpg", accent: "#ff9b84", wallpaper: "my-name-wide.jpg", position: "47% 42%" },
] as const;

export const favoriteAnime = [
  { title: "Attack on Titan", poster: "attack-on-titan.jpg", accent: "#f2b67d", wallpaper: "attack-on-titan-wide.jpg", position: "50% 56%" },
  { title: "Link Click", poster: "link-click.jpg", accent: "#a8ddff", wallpaper: "link-click-wide.jpg", position: "54% 43%" },
  { title: "Naruto", poster: "naruto.jpg", accent: "#ffbf78", wallpaper: "naruto-wide.jpg", position: "51% 44%" },
] as const;

export const favoriteArtists = [
  { id: "don", name: "Don Toliver", track: "2AM", spotifyId: "5uPrfypTa0cHWgW3GDU1x6" },
  { id: "tory", name: "Tory Lanez", track: "The Color Violet", spotifyId: "4IWgPVkKpKc5E9iEddmj2B" },
  { id: "celine", name: "Celine Wanyi", track: "history", spotifyId: "4GCG4wue41tcJjOD6zhRWq" },
  { id: "ado", name: "Ado", track: "Value", spotifyId: "4HzFvSBGQNWpDnALnw9PFA" },
  { id: "anirudh", name: "Anirudh Ravichander", track: "Hangova (Tamil)", spotifyId: "2MvEcJxJAxCr31kA5wHwve" },
  { id: "sennarin", name: "SennaRin", track: "ENDROLL", spotifyId: "0zqQccMOU98P0gPDhqgnGg" },
  { id: "giveon", name: "GIVĒON", track: "Heartbreak Anniversary", spotifyId: "3FAJ6O0NOHQV8Mc5Ri6ENp" },
] as const;
