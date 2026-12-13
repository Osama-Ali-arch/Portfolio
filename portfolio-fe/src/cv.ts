import type { Project } from "./types";

const demoTitles = new Set(["Neon Portfolio", "E-Commerce Platform", "Task Manager App"]);

export function getPortfolioProjects(projects: Project[] = []): Project[] {
  const published = projects.filter((project) =>
    project.title.trim().toLowerCase() !== "osama ali portfolio" &&
    (!demoTitles.has(project.title) || project.githubUrl?.replace(/\/$/, "") !== "https://github.com")
  );

  const cvTitles = new Set(cvProjects.map(({ title }) => title.toLowerCase()));
  return [
    ...cvProjects.map((project) => {
      const publishedProject = published.find(({ title }) => title.toLowerCase() === project.title.toLowerCase());
      if (publishedProject && project.company) return { ...publishedProject, company: project.company };
      return publishedProject ?? project;
    }),
    ...published.filter(({ title }) => !cvTitles.has(title.toLowerCase())),
  ];
}

export const cvProfile = {
  "name": "Muhammad Usama Ali",
  "heroEyebrow": "Associate Software Engineer (MERN) · AI/ML Trainee",
  "designation": "Full Stack Developer, MERN Developer, Software Engineer, React & Node.js Developer",
  "bio": "I’m Muhammad Usama Ali, a full-stack software engineer. I work across frontend and backend development and enjoy understanding how the pieces of a product fit together. I care about clear interfaces, dependable systems, and code that teammates can build on.",
  "location": "Lahore, Pakistan",
  "resumeUrl": "https://drive.google.com/file/d/1ct2AjAc4fgxrGu_imCG1zJGdnKABrI03/view"
};

const xroots = { name: "XROOTS", url: "https://xroots.io/" };

export const cvProjects: Project[] = [
  {
    title: "ROQSI",
    company: xroots,
    description: "Referral management SaaS with prospect tracking, commission and payment workflows, analytics, contracts, and dispute management.",
    technologies: ["React", "TypeScript", "Node.js", "MongoDB", "Stripe"],
    thumbnail: "", images: [], featured: true,
  },
  {
    title: "DWICHOS Food Truck Management",
    company: xroots,
    description: "Food truck operations platform with online ordering, a POS, menu and inventory management, bookings, payments, and analytics.",
    technologies: ["React", "Node.js", "MongoDB", "Mollie", "Smile/Concert POS"],
    thumbnail: "", images: [], featured: true,
  },
  {
    title: "Phikara",
    company: xroots,
    description: "Multi-role platform for e-commerce, appointments, and market research, with support for surveys, rewards, payments, file uploads, and real-time chat.",
    technologies: ["React", "TypeScript", "Express", "MongoDB", "Stripe", "AWS S3"],
    thumbnail: "", images: [], featured: true,
  },
  {
    "title": "VisionSense",
    "description": "Final-year computer vision project for human activity analysis and anomaly detection. I worked on object detection, activity recognition from video sequences, and integrating the models into a Flask web application.",
    "thumbnail": "",
    "images": [],
    "technologies": [
      "Python",
      "YOLO",
      "CNN",
      "LSTM",
      "ResNet50",
      "Flask"
    ],
    "featured": true
  },
];

export const cvSkills = [
  {
    "category": "Frontend",
    "names": [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "HTML",
      "CSS",
      "Tailwind CSS",
      "Material UI",
      "Ant Design",
      "shadcn/ui",
      "Vite"
    ]
  },
  {
    "category": "Backend",
    "names": [
      "Node.js",
      "Express",
      "MongoDB",
      "Mongoose",
      "REST APIs",
      "JWT",
      "Role-based access control",
      "Zod"
    ]
  },
  {
    "category": "AI & machine learning",
    "names": [
      "Python",
      "NumPy",
      "Pandas",
      "Scikit-learn",
      "PyTorch basics",
      "TensorFlow",
      "Data preprocessing",
      "Model training and evaluation",
      "Computer vision",
      "YOLO",
      "CNN",
      "LSTM",
      "ResNet50"
    ]
  },
  {
    "category": "Integrations",
    "names": [
      "Stripe",
      "Mollie",
      "AWS S3",
      "Smile/Concert POS",
      "Instagram Graph API"
    ]
  },
  {
    "category": "Tools",
    "names": [
      "Git",
      "GitHub",
      "Postman",
      "Jupyter Notebook",
      "Figma"
    ]
  }
];
