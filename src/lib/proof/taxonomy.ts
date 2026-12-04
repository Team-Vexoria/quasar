export type SkillKind = "practical" | "theoretical" | "both" | "interview";

export type SkillGroup =
  | "Languages"
  | "Web"
  | "Data"
  | "CS fundamentals"
  | "DevOps and cloud"
  | "AI and ML"
  | "Professional";

export interface SkillDefinition {
  id: string;
  name: string;
  group: SkillGroup;
  kind: SkillKind;
  aliases: string[];
  validityDays: number;
  mappedAliases: {
    esco: string;
    onet: string;
    nsqf: string;
  };
}

export interface SkillAdjacencyEdge {
  skillId: string;
  impliesSkillId: string;
  reason: string;
}

const s = (
  id: string,
  name: string,
  group: SkillGroup,
  kind: SkillKind,
  aliases: string[],
  esco: string,
  onet: string,
  nsqf: string,
  validityDays = 365
): SkillDefinition => ({
  id,
  name,
  group,
  kind,
  aliases,
  validityDays,
  mappedAliases: { esco, onet, nsqf },
});

export const SKILL_TAXONOMY: SkillDefinition[] = [
  // Languages (7)
  s("python", "Python", "Languages", "practical", ["py", "python3"], "esco:S5.5.0/python", "onet:43232201", "nsqf:IT-SSC/Q0501"),
  s("java", "Java", "Languages", "practical", ["jdk", "core java", "java 17"], "esco:S5.5.0/java", "onet:43232202", "nsqf:IT-SSC/Q0502"),
  s("javascript", "JavaScript", "Languages", "practical", ["js", "es6", "ecmascript"], "esco:S5.5.0/javascript", "onet:43232203", "nsqf:IT-SSC/Q0503"),
  s("typescript", "TypeScript", "Languages", "practical", ["ts"], "esco:S5.5.0/typescript", "onet:43232204", "nsqf:IT-SSC/Q0504"),
  s("c", "C", "Languages", "practical", ["c language", "ansi c"], "esco:S5.5.0/c", "onet:43232205", "nsqf:IT-SSC/Q0505"),
  s("cpp", "C++", "Languages", "practical", ["c++", "cpp17", "stl"], "esco:S5.5.0/cpp", "onet:43232206", "nsqf:IT-SSC/Q0506"),
  s("go", "Go", "Languages", "practical", ["golang"], "esco:S5.5.0/go", "onet:43232207", "nsqf:IT-SSC/Q0507"),

  // Web (8)
  s("react", "React", "Web", "practical", ["reactjs", "react.js"], "esco:S5.5.1/react", "onet:43232401", "nsqf:IT-SSC/Q0601"),
  s("nextjs", "Next.js", "Web", "practical", ["next", "nextjs"], "esco:S5.5.1/nextjs", "onet:43232402", "nsqf:IT-SSC/Q0602"),
  s("nodejs", "Node.js", "Web", "practical", ["node", "node.js"], "esco:S5.5.1/nodejs", "onet:43232403", "nsqf:IT-SSC/Q0603"),
  s("html-css", "HTML and CSS", "Web", "practical", ["html", "css", "html5", "css3"], "esco:S5.5.1/html-css", "onet:43232404", "nsqf:IT-SSC/Q0604"),
  s("rest-apis", "REST APIs", "Web", "both", ["rest", "restful", "http apis", "fastapi"], "esco:S5.5.1/rest", "onet:43232405", "nsqf:IT-SSC/Q0605"),
  s("express", "Express", "Web", "practical", ["expressjs", "express.js"], "esco:S5.5.1/express", "onet:43232406", "nsqf:IT-SSC/Q0606"),
  s("tailwind", "Tailwind CSS", "Web", "practical", ["tailwindcss"], "esco:S5.5.1/tailwind", "onet:43232407", "nsqf:IT-SSC/Q0607"),
  s("graphql", "GraphQL", "Web", "both", ["gql", "apollo"], "esco:S5.5.1/graphql", "onet:43232408", "nsqf:IT-SSC/Q0608"),

  // Data (7)
  s("sql", "SQL", "Data", "both", ["mysql", "sqlite", "structured query language", "queries"], "esco:S5.5.2/sql", "onet:43232301", "nsqf:IT-SSC/Q0701"),
  s("postgresql", "PostgreSQL", "Data", "both", ["postgres", "psql"], "esco:S5.5.2/postgres", "onet:43232302", "nsqf:IT-SSC/Q0702"),
  s("mongodb", "MongoDB", "Data", "both", ["mongo", "nosql"], "esco:S5.5.2/mongodb", "onet:43232303", "nsqf:IT-SSC/Q0703"),
  s("pandas", "Pandas", "Data", "practical", ["dataframe", "numpy"], "esco:S5.5.2/pandas", "onet:43232304", "nsqf:IT-SSC/Q0704"),
  s("data-analysis", "Data Analysis", "Data", "both", ["analytics", "eda", "visualization"], "esco:S5.5.2/data-analysis", "onet:43232305", "nsqf:IT-SSC/Q0705"),
  s("redis", "Redis", "Data", "both", ["caching", "in-memory cache"], "esco:S5.5.2/redis", "onet:43232306", "nsqf:IT-SSC/Q0706"),
  s("excel-bi", "Excel and BI", "Data", "theoretical", ["excel", "power bi", "tableau"], "esco:S5.5.2/bi", "onet:43232307", "nsqf:IT-SSC/Q0707"),

  // CS fundamentals (10)
  s("data-structures", "Data Structures", "CS fundamentals", "both", ["dsa", "arrays", "linked lists", "hash maps"], "esco:S5.1.0/dsa", "onet:43231501", "nsqf:IT-SSC/Q0801"),
  s("algorithms", "Algorithms", "CS fundamentals", "both", ["algo", "sorting", "searching", "greedy"], "esco:S5.1.0/algorithms", "onet:43231502", "nsqf:IT-SSC/Q0802"),
  s("dbms", "DBMS", "CS fundamentals", "theoretical", ["database management", "normalization", "acid", "transactions"], "esco:S5.1.0/dbms", "onet:43231503", "nsqf:IT-SSC/Q0803"),
  s("operating-systems", "Operating Systems", "CS fundamentals", "theoretical", ["os", "processes", "threads", "deadlock"], "esco:S5.1.0/os", "onet:43231504", "nsqf:IT-SSC/Q0804"),
  s("computer-networks", "Computer Networks", "CS fundamentals", "theoretical", ["cn", "tcp/ip", "http", "dns"], "esco:S5.1.0/networks", "onet:43231505", "nsqf:IT-SSC/Q0805"),
  s("oop", "OOP", "CS fundamentals", "theoretical", ["object oriented programming", "oops", "polymorphism"], "esco:S5.1.0/oop", "onet:43231506", "nsqf:IT-SSC/Q0806"),
  s("system-design", "System Design basics", "CS fundamentals", "theoretical", ["system design", "load balancing", "sharding"], "esco:S5.1.0/sysdesign", "onet:43231507", "nsqf:IT-SSC/Q0807"),
  s("dynamic-programming", "Dynamic Programming", "CS fundamentals", "practical", ["dp", "memoization"], "esco:S5.1.0/dp", "onet:43231508", "nsqf:IT-SSC/Q0808"),
  s("graphs", "Graphs", "CS fundamentals", "practical", ["bfs", "dfs", "shortest path"], "esco:S5.1.0/graphs", "onet:43231509", "nsqf:IT-SSC/Q0809"),
  s("trees", "Trees", "CS fundamentals", "practical", ["binary tree", "bst", "trie"], "esco:S5.1.0/trees", "onet:43231510", "nsqf:IT-SSC/Q0810"),

  // DevOps and cloud (7)
  s("git", "Git", "DevOps and cloud", "both", ["github", "version control"], "esco:S5.5.3/git", "onet:43232501", "nsqf:IT-SSC/Q0901"),
  s("docker", "Docker", "DevOps and cloud", "both", ["containers", "dockerfile", "containerization"], "esco:S5.5.3/docker", "onet:43232502", "nsqf:IT-SSC/Q0902"),
  s("linux", "Linux", "DevOps and cloud", "both", ["bash", "shell", "ubuntu", "unix"], "esco:S5.5.3/linux", "onet:43232503", "nsqf:IT-SSC/Q0903"),
  s("ci-cd", "CI/CD", "DevOps and cloud", "both", ["github actions", "jenkins", "pipelines"], "esco:S5.5.3/cicd", "onet:43232504", "nsqf:IT-SSC/Q0904"),
  s("aws-basics", "AWS basics", "DevOps and cloud", "theoretical", ["aws", "cloud", "ec2", "s3"], "esco:S5.5.3/aws", "onet:43232505", "nsqf:IT-SSC/Q0905"),
  s("kubernetes", "Kubernetes", "DevOps and cloud", "theoretical", ["k8s", "helm"], "esco:S5.5.3/k8s", "onet:43232506", "nsqf:IT-SSC/Q0906"),
  s("terraform", "Terraform", "DevOps and cloud", "theoretical", ["iac", "infrastructure as code"], "esco:S5.5.3/terraform", "onet:43232507", "nsqf:IT-SSC/Q0907"),

  // AI and ML (7)
  s("machine-learning", "Machine Learning", "AI and ML", "both", ["ml", "supervised learning", "regression"], "esco:S5.5.4/ml", "onet:43232601", "nsqf:IT-SSC/Q1001"),
  s("scikit-learn", "scikit-learn", "AI and ML", "practical", ["sklearn"], "esco:S5.5.4/sklearn", "onet:43232602", "nsqf:IT-SSC/Q1002"),
  s("pytorch", "PyTorch", "AI and ML", "practical", ["torch", "deep learning"], "esco:S5.5.4/pytorch", "onet:43232603", "nsqf:IT-SSC/Q1003"),
  s("genai-basics", "GenAI basics", "AI and ML", "theoretical", ["genai", "generative ai", "llm", "llms"], "esco:S5.5.4/genai", "onet:43232604", "nsqf:IT-SSC/Q1004"),
  s("prompt-engineering", "Prompt Engineering", "AI and ML", "theoretical", ["prompting", "structured outputs"], "esco:S5.5.4/prompting", "onet:43232605", "nsqf:IT-SSC/Q1005"),
  s("rag-systems", "RAG and Vector Search", "AI and ML", "both", ["rag", "embeddings", "langchain"], "esco:S5.5.4/rag", "onet:43232606", "nsqf:IT-SSC/Q1006"),
  s("nlp-basics", "NLP basics", "AI and ML", "theoretical", ["nlp", "tokenization", "transformers"], "esco:S5.5.4/nlp", "onet:43232607", "nsqf:IT-SSC/Q1007"),

  // Professional (9)
  s("communication", "Communication", "Professional", "interview", ["verbal", "presentation", "explanation"], "esco:S1.0.0/comm", "onet:2B1a", "nsqf:IT-SSC/Q1101"),
  s("aptitude", "Aptitude", "Professional", "theoretical", ["quant", "aptitude test"], "esco:S1.0.0/aptitude", "onet:1A1a", "nsqf:IT-SSC/Q1102"),
  s("problem-solving", "Problem Solving", "Professional", "both", ["analytical", "debugging"], "esco:S1.0.0/problem-solving", "onet:2B4e", "nsqf:IT-SSC/Q1103"),
  s("technical-writing", "Technical Writing", "Professional", "interview", ["documentation", "readme"], "esco:S1.0.0/tech-writing", "onet:2A1c", "nsqf:IT-SSC/Q1104"),
  s("system-debugging", "System Debugging", "Professional", "interview", ["root cause analysis", "logs"], "esco:S1.0.0/debugging", "onet:2B3k", "nsqf:IT-SSC/Q1105"),
  s("code-review", "Code Review", "Professional", "interview", ["pull requests", "clean code"], "esco:S1.0.0/code-review", "onet:2B3l", "nsqf:IT-SSC/Q1106"),
  s("agile-workflow", "Agile Workflow", "Professional", "theoretical", ["scrum", "kanban", "sprint"], "esco:S1.0.0/agile", "onet:2B5a", "nsqf:IT-SSC/Q1107"),
  s("quant-reasoning", "Quantitative Reasoning", "Professional", "theoretical", ["probability", "permutations"], "esco:S1.0.0/quant", "onet:1A1c", "nsqf:IT-SSC/Q1108"),
  s("logical-reasoning", "Logical Reasoning", "Professional", "theoretical", ["puzzles", "syllogisms"], "esco:S1.0.0/logic", "onet:1A1b", "nsqf:IT-SSC/Q1109"),
];

export const SKILL_ADJACENCY: SkillAdjacencyEdge[] = [
  {
    skillId: "kubernetes",
    impliesSkillId: "docker",
    reason: "Companies asking for Kubernetes expect containerization fundamentals in Docker.",
  },
  {
    skillId: "kubernetes",
    impliesSkillId: "linux",
    reason: "Kubernetes clusters and pod debugging rely directly on Linux CLI skills.",
  },
  {
    skillId: "postgresql",
    impliesSkillId: "sql",
    reason: "Backend roles using PostgreSQL expect fluent SQL querying and indexing.",
  },
  {
    skillId: "postgresql",
    impliesSkillId: "dbms",
    reason: "Production PostgreSQL roles test ACID transactions and normalization.",
  },
  {
    skillId: "genai-basics",
    impliesSkillId: "python",
    reason: "Most GenAI integrations and evaluation scripts run on Python.",
  },
  {
    skillId: "genai-basics",
    impliesSkillId: "rest-apis",
    reason: "LLM products wrap model calls behind typed REST APIs.",
  },
  {
    skillId: "nextjs",
    impliesSkillId: "react",
    reason: "Next.js builds directly on React components and hooks.",
  },
  {
    skillId: "nextjs",
    impliesSkillId: "typescript",
    reason: "Modern Next.js production stacks pair React with TypeScript.",
  },
  {
    skillId: "ci-cd",
    impliesSkillId: "git",
    reason: "Automated CI/CD pipelines trigger from Git branches and pull requests.",
  },
  {
    skillId: "pytorch",
    impliesSkillId: "python",
    reason: "PyTorch training loops and data loaders are written in Python.",
  },
];

export const SKILL_BY_ID = new Map<string, SkillDefinition>(
  SKILL_TAXONOMY.map((skill) => [skill.id, skill])
);

export const SKILL_GROUPS: SkillGroup[] = [
  "Languages",
  "Web",
  "Data",
  "CS fundamentals",
  "DevOps and cloud",
  "AI and ML",
  "Professional",
];

export function matchSkillByText(token: string): SkillDefinition | undefined {
  const normalized = token.trim().toLowerCase();
  if (!normalized) return undefined;
  return SKILL_TAXONOMY.find(
    (skill) =>
      skill.id === normalized ||
      skill.name.toLowerCase() === normalized ||
      skill.aliases.some((alias) => alias.toLowerCase() === normalized)
  );
}
