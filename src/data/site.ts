// Everything the pages say about me lives here, so a new job or certificate is one edit.
import aspire from '../assets/logos/aspire.webp';
import comsats from '../assets/logos/comsats.webp';
import elevvo from '../assets/logos/elevvo.webp';
import nacta from '../assets/logos/nacta.webp';
import zixel from '../assets/logos/zixel.webp';

export const me = {
  name: 'Danyal Shah',
  email: 'danialshah989@gmail.com',
  phone: '+92 312 5120029',
  github: 'https://github.com/Danyal-Shah-tech',
  linkedin: 'https://www.linkedin.com/in/danyal-shah-cs/',
  cv: '/assets/Danyal_Shah_Industry_CV.pdf',
  academicCv: '/assets/Danyal_Shah_Academic_CV.pdf',
};

/** Words that travel through the glass pipe. `u` marks Urdu written in Latin letters. */
export const sentences: { t: string; u?: boolean }[][] = [
  [
    { t: 'yaar', u: true },
    { t: 'kal', u: true },
    { t: 'ki', u: true },
    { t: 'meeting' },
    { t: 'cancel' },
    { t: 'ho gayi', u: true },
    { t: 'so' },
    { t: 'relax' },
  ],
  [{ t: 'bug' }, { t: 'mil gaya', u: true }, { t: 'now' }, { t: 'fixing' }, { t: 'it' }],
  [{ t: 'chai', u: true }, { t: 'bana lo', u: true }, { t: 'deploy' }, { t: 'ho raha hai', u: true }],
];

export const tags = [
  { big: '50+', small: 'features and fixes in production CAD' },
  { big: '5+', small: 'kinds of data loss traced and closed' },
  { big: '3.98 / 4.00', small: 'and the campus gold medal' },
  { big: 'Aug 2026', small: 'employee of the month at Zixel' },
];

export const jobs = [
  {
    title: 'Software Developer',
    place: 'Zixel',
    logo: zixel,
    when: 'Feb 2026 to now',
    what: 'Piping and assembly tools in ZCAD, a CAD platform that runs in the browser. I work from the C++ geometry service to the Vue screen.',
    more: [
      'Shipped more than 50 features and fixes, urgent production fixes among them.',
      'Traced pipes that kept disappearing to saves the server had rejected, and closed more than five kinds of data loss.',
      'Built the placement of standard parts: point at a pipe, click, and the part sits in the right place, turned the right way.',
      'Worked across a C++ geometry service, a Protocol Buffers schema and a Vue 3 and TypeScript front end.',
      'Six of us work on piping, in a company of about 65 engineers across Pakistan and China. Everything goes through GitLab merge requests and automatic checks.',
    ],
    stack: 'C++, TypeScript, Vue 3, Protocol Buffers, GitLab CI',
  },
  {
    title: 'Full-Stack Developer Intern',
    place: 'AI Centre of Excellence, NIFTAC',
    logo: nacta,
    when: 'Jan to Feb 2026',
    what: 'A React app that took project data entry from days to a few hours.',
    more: [
      'NIFTAC is Pakistan’s National Intelligence Fusion and Threat Assessment Centre. It works under NACTA, part of the Government of Pakistan, in Islamabad.',
      'The app watches a folder, uploads and processes 50 or more files at a time, and shows progress as it goes.',
    ],
    stack: 'React, JavaScript, file automation',
  },
  {
    title: 'Data Analyst Intern',
    place: 'COMSATS University Islamabad',
    logo: comsats,
    when: 'Aug to Sep 2025',
    what: 'Turned a deep learning prototype into a Flutter app a client could use.',
    more: ['Worked with Dr. Jamal Hussain Shah on preparing the data and building the model into the app.'],
    stack: 'Deep learning, Flutter',
  },
  {
    title: 'Data Analyst Intern',
    place: 'Elevvo Pathways',
    logo: elevvo,
    when: 'Aug 2025',
    what: 'Grouped customers by how they buy and followed retail sales over time.',
    more: [
      'Three pieces of analysis in Python: customer segments, a sales time series with holiday effects, and a first look at a new dataset.',
    ],
    stack: 'Python, pandas, Matplotlib, Seaborn',
  },
  {
    title: 'Academic Tutor',
    place: 'Matric and FSc students',
    logo: null,
    when: '2024 to 2026',
    what: 'Taught secondary and higher-secondary students in Islamabad alongside my degree. It helped pay for my studies.',
    more: [],
    stack: '',
  },
  {
    title: 'Operations Manager',
    place: 'Aspire Training and Consulting',
    logo: aspire,
    when: 'Jan 2021 to Jan 2022',
    what: 'Ran more than 20 training sessions, and learned video production in two weeks so we could stop paying for it.',
    more: [
      'Doing video ourselves saved about Rs 30,000 a month.',
      'I started as Assistant Manager and also looked after client projects, IT support and social media.',
    ],
    stack: '',
  },
];

const icon = import.meta.glob<{ default: ImageMetadata }>('../assets/tools/*.svg', { eager: true });
const tool = (name: string, file?: string) => ({ name, icon: file ? icon[`../assets/tools/${file}.svg`]?.default : undefined });

export const toolbox = [
  {
    title: 'At work',
    tools: [
      tool('C++', 'cplusplus'),
      tool('TypeScript', 'typescript'),
      tool('Vue 3', 'vuejs'),
      tool('Protocol Buffers'),
      tool('CMake', 'cmake'),
      tool('GitLab CI', 'gitlab'),
      tool('Git', 'git'),
      tool('Linux', 'linux'),
    ],
  },
  {
    title: 'Data and language',
    tools: [
      tool('Python', 'python'),
      tool('scikit-learn', 'scikitlearn'),
      tool('pandas', 'pandas'),
      tool('NumPy', 'numpy'),
      tool('Hugging Face', 'huggingface'),
      tool('FAISS'),
      tool('LIME'),
      tool('Gemini API', 'googlegemini'),
      tool('Jupyter', 'jupyter'),
      tool('Colab', 'googlecolab'),
      tool('Streamlit', 'streamlit'),
      tool('Power BI'),
    ],
  },
  {
    title: 'Apps',
    tools: [
      tool('Next.js', 'nextdotjs'),
      tool('React', 'react'),
      tool('FastAPI', 'fastapi'),
      tool('Postgres', 'postgresql'),
      tool('Flutter', 'flutter'),
      tool('Dart', 'dart'),
      tool('Firebase', 'firebase'),
      tool('JavaScript', 'javascript'),
      tool('HTML', 'html5'),
      tool('CSS', 'css3'),
      tool('SQL', 'mysql'),
      tool('Java', 'java'),
    ],
  },
];

const repo = (name: string) => `${me.github}/${name}`;
export const smaller = [
  {
    name: 'PDF summaries with RAG',
    what: 'Finds the passages in a PDF that matter, then summarises only those.',
    stack: 'Python, FAISS, BART',
    href: repo('Summarization_using_RAG'),
  },
  {
    name: 'Loan approval prediction',
    what: 'Four models on 4,269 applications, and why accuracy alone isn’t enough.',
    stack: 'Python, scikit-learn',
    href: repo('Loan-Approval-Prediction'),
  },
  {
    name: 'Retail analytics',
    what: 'Customer groups, sales over time and holiday effects.',
    stack: 'pandas, Seaborn',
    href: repo('Elevvo-Internship-Tasks'),
  },
  {
    name: 'Roman Urdu reliability',
    what: 'Do a model and its explanations hold when bohat becomes bohot or bht? Early days.',
    stack: 'Python, LIME, Gradio',
    href: repo('roman-urdu-reliability'),
  },
  {
    name: 'Daily AI Lab',
    what: 'One small piece of machine learning, language or algorithms, built from scratch almost every day.',
    stack: 'Python, NumPy, pytest',
    href: repo('daily-ai-lab'),
  },
];

export const awards = [
  { name: 'Employee of the Month', by: 'Zixel, August 2026. Most bugs resolved in the Pakistan team' },
  { name: 'Campus Gold Medal', by: 'First in my batch, COMSATS Wah' },
  { name: 'Institute Silver Medal', by: 'COMSATS University Islamabad' },
  { name: '2nd place, CS software projects', by: 'Open House 2025, for Study Sphere' },
  { name: 'Top Performer, Generative AI', by: 'Pak Angels, iCode Guru and Aspire Pakistan, 2025' },
  { name: 'Distinction Letter', by: 'CodeHub Club, ACM Student Chapter' },
  { name: 'Aspire Leaders Program', by: 'Aspire Institute, co-founded by Harvard faculty, 2024' },
  { name: 'General Secretary', by: 'COMSATS Literary Society' },
  { name: 'Co-Lead', by: 'CodeHub Club, ACM Student Chapter' },
  { name: 'IELTS Academic 7.0', by: 'October 2026' },
];

export const certificates = [
  {
    slug: 'building-generative-ai-powered-applications-with-python',
    title: 'Building Generative AI-Powered Applications with Python',
    by: 'IBM on Coursera',
    when: 'Feb 2025',
  },
  { slug: 'foundations-of-data-science', title: 'Foundations of Data Science', by: 'Google on Coursera', when: 'Sep 2024' },
  { slug: 'cs106a-standford', title: 'Code in Place (CS106A)', by: 'Stanford University', when: 'Jun 2024' },
  {
    slug: 'ibm-python-for-data-science-ai-development',
    title: 'Python for Data Science, AI & Development',
    by: 'IBM on Coursera',
    when: 'Apr 2024',
  },
  {
    slug: 'accenture-north-america-completion-certificate',
    title: 'Data Analytics & Visualization Job Simulation',
    by: 'Accenture on Forage',
    when: 'Jul 2024',
  },
  { slug: 'aspire-leaders-program', title: 'Aspire Leaders Program', by: 'Aspire Institute', when: 'Aug 2024' },
  {
    slug: 'data-analysis-and-visualization',
    title: 'Data Analysis and Visualization with Power BI',
    by: 'Microsoft on Coursera',
    when: 'Aug 2024',
  },
  { slug: 'data-modeling-in-power-bi', title: 'Data Modeling in Power BI', by: 'Microsoft on Coursera', when: 'Jul 2024' },
  { slug: 'etl', title: 'Extract, Transform and Load Data in Power BI', by: 'Microsoft on Coursera', when: 'Jun 2024' },
  { slug: 'harnessing-power-bi', title: 'Harnessing the Power of Data with Power BI', by: 'Microsoft on Coursera', when: 'Apr 2024' },
  { slug: 'excel-certificate', title: 'Preparing Data for Analysis with Microsoft Excel', by: 'Microsoft on Coursera', when: 'Mar 2024' },
  {
    slug: 'excel-guided-project',
    title: 'Introduction to Data Analysis using Microsoft Excel',
    by: 'Coursera Project Network',
    when: 'Feb 2024',
  },
  { slug: 'distinction-letter-acm', title: 'Distinction Letter, CodeHub Club', by: 'ACM Student Chapter, CUI Wah', when: '' },
];
