export type Tech = { name: string; category: string; icon: string; info: string; projects?: string[] };

const C = "CreditWorthy", F = "FARM2CONSUMER", S = "Campus Founders", W = "SuprMentr internship", Q = "Qentelli (current role)";
const t = (name: string, category: string, icon: string, info: string, projects?: string[]): Tech => ({ name, category, icon, info, projects });

export const techs: Tech[] = [
  t("HTML5", "Frontend", "html5", "Semantic structure for web pages.", [W]),
  t("CSS3", "Frontend", "css3", "Responsive layouts and styling.", [W]),
  t("JavaScript", "Frontend", "javascript", "Interactive behaviour in the browser.", [W]),
  t("React.js", "Frontend", "react", "Component-based user interfaces.", [C, F, W]),
  t("Next.js", "Frontend", "nextjs", "React framework for web apps.", [S]),
  t("Tailwind CSS", "Frontend", "tailwindcss", "Utility-first styling."),
  t("Python", "Languages", "python", "Application workflows and machine learning.", [C, Q]),
  t("Java", "Languages", "java", "Object-oriented programming."),
  t("C", "Languages", "c", "Programming fundamentals."),
  t("Node.js", "Backend", "nodejs", "JavaScript on the server.", [F]),
  t("Express.js", "Backend", "express", "Web server framework for Node.js."),
  t("SQL", "Databases", "mysql", "Querying relational data."),
  t("Firebase", "Databases", "firebase", "Backend services and data storage.", [C]),
  t("AWS", "Cloud & DevOps", "amazonwebservices", "Cloud services, currently building my knowledge.", [Q]),
  t("Git", "Cloud & DevOps", "git", "Version control."),
  t("GitHub", "Cloud & DevOps", "github", "Code hosting and collaboration."),
  t("Machine Learning", "AI & ML", "scikitlearn", "Risk analysis and prediction.", [C]),
  t("Artificial Intelligence", "AI & ML", "tensorflow", "AI-driven scoring and insights.", [C, S]),
  t("VS Code", "Developer Tools", "vscode", "Daily code editor."),
  t("Vercel", "Developer Tools", "vercel", "Deploying web apps."),
];

// Artificial Intelligence has no logo of its own, so it shows the initials "AI"
export const iconUrl = (icon: string) =>
  icon === "tensorflow" ? "" : `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${icon}/${icon}-original${icon === "amazonwebservices" ? "-wordmark" : ""}.svg`;
