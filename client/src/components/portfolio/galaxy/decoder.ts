export type SignalTier = "Common" | "Uncommon" | "Deep cut";

type SignalAnswer = {
  terms: string[];
  tier: SignalTier;
};

type Signal = {
  question: string;
  hint: string;
  answers: SignalAnswer[];
};

const signal = (tier: SignalTier, ...terms: string[]): SignalAnswer => ({ tier, terms });

const challenges: Signal[] = [
  {
    question: "Name a technology used for live messaging in a multiplayer web game.",
    hint: "Think protocols, frameworks, or communication APIs.",
    answers: [
      signal("Common", "WebSocket", "WebSockets", "Socket.IO", "Socket IO", "HTTP", "HTTP polling", "Firebase", "Node.js", "NodeJS"),
      signal("Uncommon", "WebRTC", "SignalR", "MQTT", "Server Sent Events", "SSE", "long polling", "STOMP", "Redis pub sub", "Pusher"),
      signal("Deep cut", "WebTransport", "QUIC", "DataChannel", "RTCDataChannel", "NATS", "Ably", "Colyseus", "Phoenix Channels", "SockJS"),
    ],
  },
  {
    question: "Name a tool or model that can extract text from images.",
    hint: "Optical character recognition and vision-language models.",
    answers: [
      signal("Common", "OCR", "Google Lens", "Google Cloud Vision", "Google Vision", "Tesseract", "ChatGPT", "GPT-4o", "Gemini"),
      signal("Uncommon", "EasyOCR", "PaddleOCR", "Amazon Textract", "Azure AI Vision", "Apple Vision", "Google Cloud OCR", "Claude", "ABBYY"),
      signal("Deep cut", "TrOCR", "Donut", "Kraken", "docTR", "Surya", "OCRmyPDF", "Calamari", "Pytesseract", "Mathpix", "Qwen2-VL"),
    ],
  },
  {
    question: "Name a variable that can affect the probability of a hockey shot becoming a goal.",
    hint: "Think about where, when, and how the player takes the shot.",
    answers: [
      signal("Common", "distance", "shot distance", "angle", "shot angle", "location", "shot location", "speed", "shot speed", "shot type", "accuracy"),
      signal("Uncommon", "rebound", "rebounds", "rush", "rush shot", "power play", "screen", "traffic", "one timer", "one-timer", "goalie position", "shot velocity"),
      signal("Deep cut", "pre shot movement", "pre-shot movement", "lateral pass", "lateral movement", "cross seam pass", "royal road", "time since previous shot", "empty net", "deflection", "manpower differential", "shot handedness"),
    ],
  },
  {
    question: "Name a tool or system used to build a data pipeline.",
    hint: "Think databases, processing frameworks, or orchestration tools.",
    answers: [
      signal("Common", "Python", "SQL", "Pandas", "Excel", "PostgreSQL", "Postgres", "MySQL", "MongoDB", "ETL"),
      signal("Uncommon", "Apache Spark", "Spark", "Apache Airflow", "Airflow", "Kafka", "Apache Kafka", "dbt", "Polars", "Snowflake", "BigQuery", "Databricks", "DuckDB"),
      signal("Deep cut", "Apache Beam", "Google Dataflow", "Flink", "Apache Flink", "Dagster", "Prefect", "Debezium", "Apache NiFi", "NiFi", "Luigi", "Apache Iceberg", "Dask", "Meltano", "Kestra"),
    ],
  },
  {
    question: "Name a sensor or sensing method a robot can use to detect obstacles.",
    hint: "Think about ways a robot can measure the world around it.",
    answers: [
      signal("Common", "ultrasonic", "ultrasonic sensor", "sonar", "camera", "radar", "laser", "infrared", "IR", "proximity sensor"),
      signal("Uncommon", "LiDAR", "depth camera", "stereo camera", "stereo vision", "time of flight", "ToF", "bumper sensor", "touch sensor", "thermal camera"),
      signal("Deep cut", "millimeter wave radar", "mmwave radar", "structured light", "event camera", "optical flow", "capacitive proximity", "inductive proximity", "photodiode", "laser triangulation", "HC-SR04", "VL53L0X"),
    ],
  },
];

const normalize = (value: string) => value.toLowerCase().normalize("NFKC").replace(/[^a-z0-9]/g, "");
export const signalRewards: Record<SignalTier, { damage: number; charge: number }> = {
  "Common": { damage: 1, charge: 12 },
  "Uncommon": { damage: 2, charge: 22 },
  "Deep cut": { damage: 3, charge: 35 },
};

export function getSignal(index: number) {
  return challenges[index % challenges.length];
}

export function evaluateSignal(index: number, answer: string): SignalTier | null {
  const normalized = normalize(answer);
  if (!normalized) return null;
  return getSignal(index).answers.find(entry => entry.terms.some(term => normalize(term) === normalized))?.tier ?? null;
}
