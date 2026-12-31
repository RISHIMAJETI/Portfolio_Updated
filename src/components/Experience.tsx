import SectionBackground from "./SectionBackground";
import { motion } from "framer-motion";
import { Briefcase, Code2 } from "lucide-react";

const experience = [
  {
    icon: Briefcase,
    role: "Associate Software Engineer",
    company: "Qentelli Solutions Pvt. Ltd.",
    period: "Aug 2026 – Present",
    location: "Hyderabad, Telangana",
    points: [
      "Associated with the Southwest Airlines (SWA) project, gaining exposure to airline application workflows, business processes, and enterprise application functionality.",
      "Developing Python programming skills for understanding and working with enterprise application workflows.",
      "Building knowledge of AWS cloud services and their role in supporting application environments and cloud-based solutions.",
      "Collaborating with mentors and development teams to understand application architecture, technical workflows, and software engineering practices.",
    ],
  },
  {
    icon: Code2,
    role: "Web Development Intern",
    company: "SuprMentr Technologies",
    period: "Jan 2026 – May 2026",
    location: "Bangalore, Karnataka",
    points: [
      "Worked on frontend web development using HTML, CSS, JavaScript, and React.js to build responsive and user-friendly applications.",
      "Developed and enhanced personal portfolio websites and interactive web applications during the internship period.",
      "Built a Calculator Web Application with responsive UI and real-time mathematical operations using JavaScript.",
      "Collaborated with mentors and team members to improve debugging, problem-solving, and deployment workflows.",
    ],
  },
];

const Experience = () => (
  <section id="experience" className="relative isolate overflow-hidden py-24">
    <SectionBackground variant="circuit" />
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-3xl sm:text-5xl font-display font-bold text-center mb-16"
      >
        <span className="text-gradient">Experience</span>
      </motion.h2>

      {/* Timeline, newest first */}
      <ol className="relative border-l border-primary/30 ml-5 space-y-8">
        {experience.map((job, i) => (
          <motion.li
            key={job.company}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
            className="relative pl-9 sm:pl-12"
          >
            <span className="absolute -left-5 top-5 w-10 h-10 rounded-full bg-background border border-primary/40 flex items-center justify-center">
              <job.icon size={18} className="text-primary" />
            </span>

            <div className="glass rounded-2xl p-6 neon-border hover-glow">
              <h3 className="text-lg font-display font-bold text-foreground">{job.role}</h3>
              <p className="text-primary font-body">{job.company}</p>
              <p className="text-xs text-muted-foreground font-mono mt-1 mb-4">
                {job.period} | {job.location}
              </p>
              <ul className="list-disc pl-4 space-y-2 marker:text-primary">
                {job.points.map((point) => (
                  <li key={point} className="text-sm text-muted-foreground font-body leading-relaxed">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  </section>
);

export default Experience;
