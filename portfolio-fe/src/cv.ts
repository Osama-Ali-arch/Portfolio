import type { Project } from "./types";

export const cvProfile = {
  "name": "Muhammad Usama Ali",
  "designation": "Associate Software Engineer (MERN) · AI/ML Trainee",
  "bio": "I’m Muhammad Usama Ali, a Lahore-based software engineer. I build full-stack web applications with React, Next.js and Node.js, and I’m training in model development and evaluation through the NETSOL Institute of AI. I want to apply machine learning to useful, dependable software.",
  "location": "Lahore, Pakistan",
  "resumeUrl": "https://drive.google.com/file/d/1ct2AjAc4fgxrGu_imCG1zJGdnKABrI03/view"
};

export const cvProjects: Project[] = [
  {
    title: "ROQSI",
    description: "Referral management SaaS with prospect tracking, commission and payment workflows, analytics, contracts, and dispute management.",
    technologies: ["React", "TypeScript", "Node.js", "MongoDB", "Stripe"],
    thumbnail: "", images: [], featured: true,
  },
  {
    title: "DWICHOS Food Truck Management",
    description: "Food truck operations platform with online ordering, a POS, menu and inventory management, bookings, payments, and analytics.",
    technologies: ["React", "Node.js", "MongoDB", "Mollie", "Smile/Concert POS"],
    thumbnail: "", images: [], featured: true,
  },
  {
    title: "Phikara",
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
