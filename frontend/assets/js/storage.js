/* ==========================================================================
   NEXROLE — Centralized LocalStorage Utility & Realistic Dataset
   Prepared for future Flask REST API replacement.
   ========================================================================== */

(function (window) {
  'use strict';

  const PREFIX = 'nexrole_v1_';

  const DEFAULT_CAREERS = [
    {
      id: 'python-developer',
      title: 'Python Developer',
      category: 'Software Engineering',
      level: 'Beginner to Mid',
      demand: 'High Demand',
      salary: '₹6L – ₹14L',
      growth: '+21%',
      icon: 'bi-filetype-py',
      summary: 'Design resilient backend services, automation pipelines, and data-centric APIs using Python.',
      overview: 'Python Developers architect backend applications, REST APIs, automation scripts, and scalable data services. The role blends clean software engineering with an expansive ecosystem spanning Flask, Django, FastAPI, testing, and cloud deployment.',
      skills: ['Python', 'SQL', 'REST APIs', 'Flask', 'Git', 'Testing', 'Docker', 'PostgreSQL'],
      softSkills: ['Problem Solving', 'Code Review Clarity', 'Documentation', 'Structured Thinking'],
      learningPath: ['Core Python & OOP', 'SQL & Relational Databases', 'Web APIs with Flask / FastAPI', 'Automated Testing & Docker', 'Production Deployment'],
      relatedProjects: ['Invoice Automation API', 'Personal Expense Tracker', 'Async Log Analyzer'],
      timeToReady: '4–6 Months',
      status: 'Active'
    },
    {
      id: 'full-stack-developer',
      title: 'Full Stack Developer',
      category: 'Software Engineering',
      level: 'Intermediate',
      demand: 'Very High',
      salary: '₹8L – ₹18L',
      growth: '+24%',
      icon: 'bi-layers',
      summary: 'Build end-to-end web products from responsive user interfaces to secure API backends and databases.',
      overview: 'Full Stack Developers bridge frontend craftsmanship and backend architecture. They craft intuitive interfaces, design clean API contracts, model persistent data, and manage application security and deployment workflows.',
      skills: ['JavaScript', 'HTML/CSS', 'Bootstrap 5', 'Node.js', 'SQL', 'REST APIs', 'Git', 'System Design'],
      softSkills: ['Product Empathy', 'Cross-Team Communication', 'Prioritization', 'Adaptability'],
      learningPath: ['Semantic Web Foundations', 'Modern JavaScript Architecture', 'Backend APIs & Auth Flows', 'Database Modeling', 'CI/CD & Cloud Hosting'],
      relatedProjects: ['Client Booking Platform', 'Editorial Portfolio CMS', 'Team Task Workspace'],
      timeToReady: '6–9 Months',
      status: 'Active'
    },
    {
      id: 'cloud-engineer',
      title: 'Cloud Engineer',
      category: 'Cloud & Infrastructure',
      level: 'Intermediate',
      demand: 'Very High',
      salary: '₹10L – ₹22L',
      growth: '+28%',
      icon: 'bi-cloud-check',
      summary: 'Architect reliable, cost-efficient cloud infrastructure, networking, and automated platform services.',
      overview: 'Cloud Engineers plan, deploy, and harden infrastructure across modern cloud providers. They work on virtual networking, identity governance, observability, infrastructure-as-code, and disaster recovery strategies.',
      skills: ['Linux', 'Networking', 'AWS', 'Terraform', 'Docker', 'IAM Security', 'Python', 'Monitoring'],
      softSkills: ['Systems Thinking', 'Incident Calmness', 'Cost Awareness', 'Technical Writing'],
      learningPath: ['Linux & Networking Core', 'Cloud Compute & Storage', 'IAM & Security Policies', 'Infrastructure as Code', 'Observability & FinOps'],
      relatedProjects: ['Multi-Tier Static Web Stack', 'Automated Backup Pipeline', 'Terraform VPC Blueprint'],
      timeToReady: '6–8 Months',
      status: 'Active'
    },
    {
      id: 'devops-engineer',
      title: 'DevOps Engineer',
      category: 'Cloud & Infrastructure',
      level: 'Mid to Senior',
      demand: 'High Demand',
      salary: '₹11L – ₹24L',
      growth: '+25%',
      icon: 'bi-infinity',
      summary: 'Streamline software delivery through CI/CD automation, container orchestration, and reliability engineering.',
      overview: 'DevOps Engineers connect development velocity with operational resilience. They automate build/test/release pipelines, containerize microservices, monitor production health, and champion reproducible environments.',
      skills: ['CI/CD', 'Docker', 'Kubernetes', 'Linux', 'Git', 'Terraform', 'Prometheus', 'Shell Scripting'],
      softSkills: ['Collaboration', 'Root-Cause Analysis', 'Automation Mindset', 'Ownership'],
      learningPath: ['Linux Administration & Git', 'Containerization with Docker', 'CI/CD Pipeline Design', 'Kubernetes Orchestration', 'Metrics & Incident Response'],
      relatedProjects: ['Zero-Downtime CI/CD Demo', 'Dockerized Multi-Service Lab', 'Alerting Dashboard Stack'],
      timeToReady: '7–10 Months',
      status: 'Active'
    },
    {
      id: 'data-analyst',
      title: 'Data Analyst',
      category: 'Data & Analytics',
      level: 'Beginner Friendly',
      demand: 'High Demand',
      salary: '₹5.5L – ₹12L',
      growth: '+23%',
      icon: 'bi-bar-chart-line',
      summary: 'Transform messy operational datasets into clear executive narratives, forecasts, and product decisions.',
      overview: 'Data Analysts collect, clean, explore, and visualize structured data to answer business questions. Strong SQL fluency, spreadsheet modeling, statistical literacy, and storytelling make their findings actionable.',
      skills: ['SQL', 'Excel', 'Python', 'Data Visualization', 'Statistics', 'Power BI', 'Data Cleaning', 'Storytelling'],
      softSkills: ['Analytical Curiosity', 'Executive Communication', 'Attention to Detail', 'Business Acumen'],
      learningPath: ['Spreadsheet & KPI Fluency', 'SQL Querying & Joins', 'Exploratory Analysis in Python', 'Applied Statistics', 'Dashboard Storytelling'],
      relatedProjects: ['SaaS Churn Executive Report', 'E-Commerce Cohort Dashboard', 'Supply Chain Delay Study'],
      timeToReady: '3–5 Months',
      status: 'Active'
    },
    {
      id: 'ai-ml-engineer',
      title: 'AI/ML Engineer',
      category: 'Data & Analytics',
      level: 'Advanced',
      demand: 'Very High',
      salary: '₹12L – ₹28L',
      growth: '+34%',
      icon: 'bi-diagram-3',
      summary: 'Train, evaluate, and productionize machine learning models for forecasting, NLP, and recommendation systems.',
      overview: 'AI/ML Engineers operationalize statistical and deep learning systems into reliable software products. They own feature engineering, experiment tracking, model evaluation, inference latency, and responsible monitoring.',
      skills: ['Python', 'Machine Learning', 'Statistics', 'Linear Algebra', 'PyTorch', 'SQL', 'MLOps', 'Data Pipelines'],
      softSkills: ['Scientific Rigor', 'Ethical Judgment', 'Clear Hypothesis Framing', 'Collaboration'],
      learningPath: ['Math & Statistical Foundations', 'Python Data Ecosystem', 'Supervised & Unsupervised ML', 'Deep Learning Basics', 'Model Deployment & Monitoring'],
      relatedProjects: ['Customer Intent Classifier', 'House Price Estimator Lab', 'Demand Forecasting Notebook'],
      timeToReady: '8–12 Months',
      status: 'Active'
    },
    {
      id: 'cybersecurity-analyst',
      title: 'Cybersecurity Analyst',
      category: 'Security',
      level: 'Intermediate',
      demand: 'High Demand',
      salary: '₹7.5L – ₹16L',
      growth: '+31%',
      icon: 'bi-shield-check',
      summary: 'Protect applications, networks, and sensitive data through proactive monitoring and defensive engineering.',
      overview: 'Cybersecurity Analysts identify vulnerabilities, analyze security telemetry, investigate anomalies, and reinforce organizational defenses. They combine networking fundamentals with threat modeling and compliance practices.',
      skills: ['Networking', 'Linux', 'SIEM', 'Threat Modeling', 'Incident Response', 'IAM Security', 'Python', 'OWASP Top 10'],
      softSkills: ['Vigilance', 'Discretion', 'Clear Reporting', 'Structured Triage'],
      learningPath: ['Networking & OS Internals', 'Security Fundamentals & OWASP', 'Log Analysis & SIEM', 'Vulnerability Assessment', 'Incident Response Playbooks'],
      relatedProjects: ['Home Lab SIEM Analyzer', 'OWASP Audit Checklist App', 'Phishing Triage Playbook'],
      timeToReady: '6–8 Months',
      status: 'Active'
    },
    {
      id: 'ui-ux-designer',
      title: 'UI/UX Designer',
      category: 'Design & Product',
      level: 'Beginner to Mid',
      demand: 'Growing Fast',
      salary: '₹6L – ₹15L',
      growth: '+17%',
      icon: 'bi-palette2',
      summary: 'Craft intuitive, accessible digital experiences grounded in user research, design systems, and typography.',
      overview: 'UI/UX Designers translate complex user problems into calm, coherent interfaces. They lead discovery interviews, structure information architecture, prototype interactive flows, and partner closely with frontend engineers.',
      skills: ['Figma', 'User Research', 'Wireframing', 'Design Systems', 'Typography', 'Accessibility', 'Prototyping', 'HTML/CSS'],
      softSkills: ['Empathy', 'Visual Storytelling', 'Facilitating Feedback', 'Curiosity'],
      learningPath: ['Design Foundations & Typography', 'User Research & Journey Maps', 'Wireframing & Prototyping', 'Component Design Systems', 'Usability Testing & Handoff'],
      relatedProjects: ['FinTech Onboarding Redesign', 'Accessible Design Token Kit', 'Wellness App Case Study'],
      timeToReady: '4–6 Months',
      status: 'Active'
    }
  ];

  const DEFAULT_SKILLS = [
    { id: 'sk-1', name: 'Python', category: 'Programming', level: 'Beginner', careers: ['Python Developer', 'Data Analyst', 'AI/ML Engineer', 'Cloud Engineer'], desc: 'Readable, versatile language for backend APIs, automation, and analytics.' },
    { id: 'sk-2', name: 'JavaScript', category: 'Programming', level: 'Beginner', careers: ['Full Stack Developer', 'UI/UX Designer'], desc: 'Core language for interactive web applications and frontend logic.' },
    { id: 'sk-3', name: 'SQL', category: 'Data', level: 'Beginner', careers: ['Data Analyst', 'Python Developer', 'Full Stack Developer', 'AI/ML Engineer'], desc: 'Structured query language for relational data modeling and insights.' },
    { id: 'sk-4', name: 'HTML/CSS', category: 'Frontend', level: 'Beginner', careers: ['Full Stack Developer', 'UI/UX Designer'], desc: 'Semantic markup and modern responsive styling foundations.' },
    { id: 'sk-5', name: 'Bootstrap 5', category: 'Frontend', level: 'Beginner', careers: ['Full Stack Developer'], desc: 'Responsive grid system and accessible UI layout utilities.' },
    { id: 'sk-6', name: 'REST APIs', category: 'Backend', level: 'Intermediate', careers: ['Python Developer', 'Full Stack Developer'], desc: 'Designing clean HTTP endpoints, payloads, status codes, and contracts.' },
    { id: 'sk-7', name: 'Flask', category: 'Backend', level: 'Intermediate', careers: ['Python Developer'], desc: 'Lightweight Python web framework ideal for clean modular APIs.' },
    { id: 'sk-8', name: 'Docker', category: 'DevOps', level: 'Intermediate', careers: ['DevOps Engineer', 'Cloud Engineer', 'Python Developer'], desc: 'Container packaging for consistent local and production environments.' },
    { id: 'sk-9', name: 'Kubernetes', category: 'DevOps', level: 'Advanced', careers: ['DevOps Engineer', 'Cloud Engineer'], desc: 'Orchestrating resilient multi-container workloads at scale.' },
    { id: 'sk-10', name: 'Terraform', category: 'Cloud', level: 'Intermediate', careers: ['Cloud Engineer', 'DevOps Engineer'], desc: 'Declarative infrastructure-as-code provisioning across cloud vendors.' },
    { id: 'sk-11', name: 'AWS', category: 'Cloud', level: 'Intermediate', careers: ['Cloud Engineer', 'DevOps Engineer'], desc: 'Core compute, storage, IAM, and networking services in AWS.' },
    { id: 'sk-12', name: 'Linux', category: 'Infrastructure', level: 'Beginner', careers: ['Cloud Engineer', 'DevOps Engineer', 'Cybersecurity Analyst'], desc: 'Command-line mastery, permissions, processes, and shell tooling.' },
    { id: 'sk-13', name: 'Git', category: 'Tools', level: 'Beginner', careers: ['Python Developer', 'Full Stack Developer', 'DevOps Engineer'], desc: 'Branching workflows, pull requests, and collaborative version control.' },
    { id: 'sk-14', name: 'Data Visualization', category: 'Data', level: 'Intermediate', careers: ['Data Analyst', 'AI/ML Engineer'], desc: 'Communicating trends clearly with honest charts and executive dashboards.' },
    { id: 'sk-15', name: 'Statistics', category: 'Data', level: 'Intermediate', careers: ['Data Analyst', 'AI/ML Engineer'], desc: 'Distributions, hypothesis testing, correlation, and confidence intervals.' },
    { id: 'sk-16', name: 'Machine Learning', category: 'AI/ML', level: 'Advanced', careers: ['AI/ML Engineer'], desc: 'Supervised modeling, cross-validation, feature engineering, and evaluation.' },
    { id: 'sk-17', name: 'OWASP Top 10', category: 'Security', level: 'Intermediate', careers: ['Cybersecurity Analyst', 'Full Stack Developer'], desc: 'Preventing injection, broken access control, XSS, and common web risks.' },
    { id: 'sk-18', name: 'Threat Modeling', category: 'Security', level: 'Advanced', careers: ['Cybersecurity Analyst'], desc: 'Proactively mapping attack surfaces and prioritizing defensive controls.' },
    { id: 'sk-19', name: 'Figma', category: 'Design', level: 'Beginner', careers: ['UI/UX Designer'], desc: 'Interactive wireframing, component libraries, and developer handoff.' },
    { id: 'sk-20', name: 'Design Systems', category: 'Design', level: 'Intermediate', careers: ['UI/UX Designer', 'Full Stack Developer'], desc: 'Tokens, spacing scales, and reusable accessible UI architecture.' },
    { id: 'sk-21', name: 'CI/CD', category: 'DevOps', level: 'Intermediate', careers: ['DevOps Engineer', 'Full Stack Developer'], desc: 'Automated linting, testing, artifact builds, and safe deployments.' },
    { id: 'sk-22', name: 'Testing', category: 'Quality', level: 'Intermediate', careers: ['Python Developer', 'Full Stack Developer'], desc: 'Unit, integration, and regression tests that protect reliability.' }
  ];

  const DEFAULT_PROJECTS = [
    {
      id: 'proj-1',
      title: 'Invoice Automation API',
      category: 'Backend',
      career: 'Python Developer',
      difficulty: 'Intermediate',
      duration: '2 Weeks',
      stack: ['Python', 'Flask', 'SQLite', 'Pytest'],
      skills: ['Python', 'REST APIs', 'SQL', 'Testing'],
      description: 'Create a clean REST service to generate, categorize, and export monthly client invoices with automated validation.',
      outcomes: ['Design normalized database tables', 'Implement CRUD endpoints with validation', 'Write reliable unit tests']
    },
    {
      id: 'proj-2',
      title: 'Editorial Portfolio CMS',
      category: 'Full Stack',
      career: 'Full Stack Developer',
      difficulty: 'Intermediate',
      duration: '3 Weeks',
      stack: ['HTML/CSS', 'JavaScript', 'Bootstrap 5', 'Node.js'],
      skills: ['JavaScript', 'HTML/CSS', 'REST APIs', 'Design Systems'],
      description: 'Build a responsive case-study publishing workspace with live preview, category filters, and clean typography.',
      outcomes: ['Structure responsive editorial grids', 'Manage dynamic state safely', 'Ship accessible navigation']
    },
    {
      id: 'proj-3',
      title: 'SaaS Churn Executive Report',
      category: 'Data',
      career: 'Data Analyst',
      difficulty: 'Beginner',
      duration: '1 Week',
      stack: ['SQL', 'Python', 'Chart.js', 'Excel'],
      skills: ['SQL', 'Statistics', 'Data Visualization'],
      description: 'Analyze synthetic subscription cohorts to pinpoint retention drivers and deliver a boardroom-ready story.',
      outcomes: ['Write multi-table SQL cohort queries', 'Calculate churn and LTV benchmarks', 'Present clear action plans']
    },
    {
      id: 'proj-4',
      title: 'Terraform VPC Blueprint',
      category: 'Cloud',
      career: 'Cloud Engineer',
      difficulty: 'Intermediate',
      duration: '2 Weeks',
      stack: ['Terraform', 'AWS', 'Linux'],
      skills: ['Terraform', 'AWS', 'Networking', 'IAM Security'],
      description: 'Codify a segmented multi-tier cloud network with least-privilege policies, subnets, and automated tagging.',
      outcomes: ['Author modular Terraform configs', 'Apply least-privilege IAM practices', 'Document disaster recovery']
    },
    {
      id: 'proj-5',
      title: 'Zero-Downtime CI/CD Lab',
      category: 'DevOps',
      career: 'DevOps Engineer',
      difficulty: 'Advanced',
      duration: '3 Weeks',
      stack: ['Docker', 'GitHub Actions', 'Linux', 'Prometheus'],
      skills: ['CI/CD', 'Docker', 'Monitoring'],
      description: 'Set up an automated container pipeline with health checks, rollback rules, and basic uptime dashboards.',
      outcomes: ['Write reproducible Dockerfiles', 'Build staged release workflows', 'Track latency and error budgets']
    },
    {
      id: 'proj-6',
      title: 'Customer Intent Classifier',
      category: 'AI/ML',
      career: 'AI/ML Engineer',
      difficulty: 'Advanced',
      duration: '4 Weeks',
      stack: ['Python', 'Scikit-learn', 'Pandas', 'FastAPI'],
      skills: ['Machine Learning', 'Python', 'Statistics'],
      description: 'Train and evaluate a lightweight text classifier to route support inquiries with transparent confidence metrics.',
      outcomes: ['Evaluate precision and recall tradeoffs', 'Prevent data leakage in splits', 'Serve predictions behind an API']
    },
    {
      id: 'proj-7',
      title: 'OWASP Audit Checklist App',
      category: 'Security',
      career: 'Cybersecurity Analyst',
      difficulty: 'Intermediate',
      duration: '2 Weeks',
      stack: ['JavaScript', 'OWASP', 'Markdown'],
      skills: ['OWASP Top 10', 'Threat Modeling', 'Reporting'],
      description: 'Create an interactive security review companion tracking common web vulnerabilities, severity, and remediations.',
      outcomes: ['Translate threat models to checklists', 'Prioritize findings by risk', 'Write actionable remediation notes']
    },
    {
      id: 'proj-8',
      title: 'Accessible Design Token Kit',
      category: 'Design',
      career: 'UI/UX Designer',
      difficulty: 'Beginner',
      duration: '2 Weeks',
      stack: ['Figma', 'CSS Variables', 'WCAG AA'],
      skills: ['Figma', 'Design Systems', 'Typography', 'Accessibility'],
      description: 'Craft a warm editorial token system covering color contrast pairs, modular type scale, and core components.',
      outcomes: ['Validate WCAG contrast ratios', 'Organize semantic CSS tokens', 'Document component anatomy']
    }
  ];

  const DEFAULT_CHALLENGES = [
    {
      id: 'ch-1',
      title: 'Two-Sum Target Pair',
      category: 'Algorithms',
      difficulty: 'Easy',
      points: 40,
      time: '15 min',
      language: 'JavaScript / Python',
      prompt: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. Assume one valid answer exists.',
      example: 'Input: nums = [2, 7, 11, 15], target = 9  →  Output: [0, 1]',
      starter: 'function twoSum(nums, target) {\n  // Use a hash map to track seen complements\n  \n}',
      hint: 'Store each visited number and its index inside a Map/dict for O(n) lookup.',
      keywords: ['map', 'return', 'for', 'target']
    },
    {
      id: 'ch-2',
      title: 'Top Customers SQL Query',
      category: 'SQL',
      difficulty: 'Easy',
      points: 50,
      time: '20 min',
      language: 'SQL',
      prompt: 'Write a query returning the top 5 customers by total completed order value in the current year, ordered from highest spend to lowest.',
      example: 'Tables: customers(id, name), orders(id, customer_id, amount, status, created_at)',
      starter: 'SELECT c.name, SUM(o.amount) AS total_spend\nFROM customers c\n-- Join orders and filter completed status\n',
      hint: 'Use INNER JOIN, WHERE status = \'completed\', GROUP BY c.name, ORDER BY DESC, LIMIT 5.',
      keywords: ['join', 'group by', 'order by', 'limit']
    },
    {
      id: 'ch-3',
      title: 'Validate Balanced Brackets',
      category: 'Data Structures',
      difficulty: 'Medium',
      points: 80,
      time: '25 min',
      language: 'Python / JavaScript',
      prompt: 'Determine if a string containing only (), {}, and [] characters is properly closed in the correct nested order.',
      example: 'Input: "{[()]}" → true  |  Input: "{[(])}" → false',
      starter: 'def is_balanced(expr: str) -> bool:\n    stack = []\n    # Match opening and closing symbols\n    ',
      hint: 'Push opening brackets onto a stack; verify the top matches every closing bracket.',
      keywords: ['stack', 'pop', 'return']
    },
    {
      id: 'ch-4',
      title: 'Normalize Resume Skill Tags',
      category: 'Backend',
      difficulty: 'Easy',
      points: 45,
      time: '15 min',
      language: 'JavaScript',
      prompt: 'Given a comma-separated list of raw skills with inconsistent casing and duplicates, return a deduplicated sorted array in title case.',
      example: 'Input: " python, SQL, python , Docker "  →  ["Docker", "Python", "Sql"]',
      starter: 'function normalizeSkills(raw) {\n  // Split, trim, deduplicate, and sort\n  \n}',
      hint: 'Chain split(","), map(trim), Set deduplication, and localeCompare sorting.',
      keywords: ['split', 'trim', 'set', 'sort']
    },
    {
      id: 'ch-5',
      title: 'Rate Limiter Sliding Window',
      category: 'System Design',
      difficulty: 'Hard',
      points: 140,
      time: '40 min',
      language: 'Python / Pseudocode',
      prompt: 'Outline a thread-safe sliding-window rate limiter allowing max N requests per user per 60-second window.',
      example: 'allow_request(user_id="u101", timestamp=120.5) → True / False',
      starter: 'class RateLimiter:\n    def __init__(self, limit, window_sec):\n        self.limit = limit\n        self.window = window_sec\n',
      hint: 'Track request timestamps in a deque per user and evict timestamps older than now - window.',
      keywords: ['deque', 'window', 'len', 'return']
    },
    {
      id: 'ch-6',
      title: 'Responsive Bento Grid Layout',
      category: 'Frontend',
      difficulty: 'Medium',
      points: 75,
      time: '30 min',
      language: 'CSS',
      prompt: 'Write CSS Grid rules that render a 12-column asymmetrical bento grid on desktop and gracefully collapse to 1 column on mobile.',
      example: 'Desktop: .wide spans 7 cols, .narrow spans 5 cols  |  Mobile: both span 12',
      starter: '.bento-grid {\n  display: grid;\n  /* Define columns and gap */\n}\n',
      hint: 'Use grid-template-columns: repeat(12, 1fr) and a @media (max-width: 768px) override.',
      keywords: ['grid', 'repeat', 'span', 'media']
    },
    {
      id: 'ch-7',
      title: 'Detect Anomalous Login Burst',
      category: 'Security',
      difficulty: 'Medium',
      points: 95,
      time: '30 min',
      language: 'Python',
      prompt: 'Given timestamped failed login logs, return every IP address that recorded 5 or more failures within any 2-minute interval.',
      example: 'Input: [("10.0.0.4", 10), ...] → ["10.0.0.4"]',
      starter: 'def flag_suspicious_ips(events):\n    # Group timestamps by IP and scan sliding interval\n    ',
      hint: 'Group by IP, sort timestamps, and use two pointers to measure window counts.',
      keywords: ['ip', 'sort', 'return']
    },
    {
      id: 'ch-8',
      title: 'API Pagination Response Helper',
      category: 'Backend',
      difficulty: 'Hard',
      points: 120,
      time: '35 min',
      language: 'JavaScript',
      prompt: 'Build a pure helper returning sliced items alongside total, page, pageSize, totalPages, hasNext, and hasPrev metadata.',
      example: 'paginate(items, page=2, pageSize=5) → { data: [...], meta: {...} }',
      starter: 'function paginate(items, page = 1, pageSize = 10) {\n  // Compute safe bounds and slice\n  \n}',
      hint: 'Clamp page between 1 and totalPages, then compute start = (safePage - 1) * pageSize.',
      keywords: ['slice', 'math', 'total', 'return']
    }
  ];

  const DEFAULT_ASSESSMENTS = [
    {
      id: 'asmt-python',
      title: 'Python Fundamentals',
      category: 'Python Developer',
      difficulty: 'Beginner',
      durationSec: 420,
      questions: [
        { q: 'Which Python data structure preserves insertion order and forbids duplicate keys?', opts: ['List', 'Dictionary', 'Set', 'Tuple'], answer: 1 },
        { q: 'What does a context manager (`with` statement) guarantee when exiting a block?', opts: ['Faster CPU execution', 'Automatic resource cleanup', 'Type safety at runtime', 'Automatic multithreading'], answer: 1 },
        { q: 'Which HTTP status code best indicates a newly created REST resource?', opts: ['200 OK', '201 Created', '204 No Content', '302 Found'], answer: 1 },
        { q: 'Why are virtual environments recommended in Python projects?', opts: ['They compress source code', 'They isolate project dependencies', 'They replace unit tests', 'They speed up SQL queries'], answer: 1 },
        { q: 'Which expression creates a list of squares for even numbers from 0 to 9?', opts: ['[x*x for x in range(10) if x%2==0]', '{x*x for x in 10}', '(x^2 for x in range(10))', 'list(range(0, 10, 2))'], answer: 0 }
      ]
    },
    {
      id: 'asmt-web',
      title: 'Frontend & Web Foundations',
      category: 'Full Stack Developer',
      difficulty: 'Intermediate',
      durationSec: 420,
      questions: [
        { q: 'Which HTML5 element best represents the primary, unique content of a document?', opts: ['<section>', '<main>', '<div>', '<aside>'], answer: 1 },
        { q: 'Which CSS feature respects users sensitive to screen animations?', opts: ['@media (prefers-reduced-motion)', 'will-change: auto', 'contain: layout', 'animation-fill-mode: none'], answer: 0 },
        { q: 'What does `event.preventDefault()` do on a form submit event?', opts: ['Deletes the form values', 'Stops the default page reload', 'Clears localStorage', 'Validates email format automatically'], answer: 1 },
        { q: 'Which Bootstrap 5 class creates a horizontal layout that wraps cleanly on small screens?', opts: ['d-block', 'row g-3', 'position-fixed', 'overflow-hidden'], answer: 1 },
        { q: 'Why should text contrast meet at least WCAG AA (4.5:1)?', opts: ['Improves image compression', 'Ensures legibility for all readers', 'Unlocks CSS Grid features', 'Removes browser warnings only'], answer: 1 }
      ]
    },
    {
      id: 'asmt-data',
      title: 'SQL & Data Analytics',
      category: 'Data Analyst',
      difficulty: 'Intermediate',
      durationSec: 420,
      questions: [
        { q: 'Which SQL clause filters aggregated groups after `GROUP BY`?', opts: ['WHERE', 'ORDER BY', 'HAVING', 'DISTINCT'], answer: 2 },
        { q: 'What is the difference between `LEFT JOIN` and `INNER JOIN`?', opts: ['LEFT JOIN sorts alphabetically', 'LEFT JOIN keeps unmatched rows from the left table', 'INNER JOIN allows duplicates only', 'They always return identical results'], answer: 1 },
        { q: 'Which metric is less skewed by extreme salary outliers?', opts: ['Mean', 'Median', 'Range', 'Sum'], answer: 1 },
        { q: 'Which chart best compares part-to-whole shares across 3 categories?', opts: ['Stacked bar or doughnut chart', 'Scatter plot', 'Histogram', 'Gantt timeline'], answer: 0 },
        { q: 'Why check for NULL values before aggregating metrics?', opts: ['NULL values can distort counts and averages', 'SQL cannot store strings with NULL', 'Indexes delete NULL rows', 'NULL speeds up queries'], answer: 0 }
      ]
    },
    {
      id: 'asmt-cloud',
      title: 'Cloud & Security Basics',
      category: 'Cloud Engineer',
      difficulty: 'Intermediate',
      durationSec: 420,
      questions: [
        { q: 'What does the Principle of Least Privilege promote?', opts: ['Giving admins shared passwords', 'Granting only the minimum permissions required', 'Disabling firewalls in staging', 'Using one public subnet for all apps'], answer: 1 },
        { q: 'What is the main advantage of Infrastructure as Code (Terraform)?', opts: ['Manual click-based setup', 'Version-controlled reproducible environments', 'Eliminating monitoring completely', 'Zero cloud cost forever'], answer: 1 },
        { q: 'Which OWASP category covers unparameterized SQL queries?', opts: ['Injection', 'Insecure Design', 'Logging Failures', 'SSRF'], answer: 0 },
        { q: 'Why containerize services using Docker?', opts: ['Guarantees consistent runtime across environments', 'Replaces version control', 'Eliminates automated testing', 'Automatically scales DNS'], answer: 0 },
        { q: 'What is a key indicator tracked in application observability?', opts: ['Latency, traffic, errors, and saturation', 'Font weight only', 'Monitor brightness', 'Office network speed'], answer: 0 }
      ]
    }
  ];

  const DEFAULT_RESOURCES = [
    { id: 'res-1', title: 'Official Python Tutorial', type: 'Documentation', career: 'Python Developer', skill: 'Python', level: 'Beginner', url: 'https://docs.python.org/3/tutorial/', desc: 'Clear core language walkthrough covering syntax, modules, and OOP.' },
    { id: 'res-2', title: 'MDN Web Docs — Semantic HTML & CSS', type: 'Guide', career: 'Full Stack Developer', skill: 'HTML/CSS', level: 'Beginner', url: 'https://developer.mozilla.org/', desc: 'Authoritative reference for accessible markup, layout, and modern CSS.' },
    { id: 'res-3', title: 'SQLBolt Interactive Lessons', type: 'Interactive Lab', career: 'Data Analyst', skill: 'SQL', level: 'Beginner', url: 'https://sqlbolt.com/', desc: 'Hands-on browser exercises practicing SELECT, JOIN, and GROUP BY.' },
    { id: 'res-4', title: 'Bootstrap 5 Layout Documentation', type: 'Documentation', career: 'Full Stack Developer', skill: 'Bootstrap 5', level: 'Beginner', url: 'https://getbootstrap.com/docs/5.3/layout/grid/', desc: 'Master the 12-column responsive grid, spacing utilities, and modals.' },
    { id: 'res-5', title: 'Flask Quickstart & Blueprints', type: 'Guide', career: 'Python Developer', skill: 'Flask', level: 'Intermediate', url: 'https://flask.palletsprojects.com/', desc: 'Organize modular Python APIs cleanly with Flask blueprints.' },
    { id: 'res-6', title: 'OWASP Top 10 Security Handbook', type: 'Article', career: 'Cybersecurity Analyst', skill: 'OWASP Top 10', level: 'Intermediate', url: 'https://owasp.org/www-project-top-ten/', desc: 'Industry standard taxonomy of critical web application risks.' },
    { id: 'res-7', title: 'Docker Get Started Workshop', type: 'Video Course', career: 'DevOps Engineer', skill: 'Docker', level: 'Intermediate', url: 'https://docs.docker.com/get-started/', desc: 'Build images, run multi-service apps, and apply slim image patterns.' },
    { id: 'res-8', title: 'Figma Design System Foundations', type: 'Guide', career: 'UI/UX Designer', skill: 'Design Systems', level: 'Intermediate', url: 'https://www.figma.com/resource-library/', desc: 'Learn token architecture, components, auto-layout, and handoff.' }
  ];

  const DEFAULT_ROADMAP = [
    {
      stage: 'Beginner',
      subtitle: 'Build solid foundations and confident core syntax',
      duration: 'Weeks 1–4',
      lessons: [
        { id: 'rm-1', title: 'Core Language & Problem-Solving Syntax', topic: 'Foundations', time: '6 hrs', type: 'Guide', url: 'https://docs.python.org/3/tutorial/' },
        { id: 'rm-2', title: 'Git Branching & Collaborative Workflows', topic: 'Tooling', time: '3 hrs', type: 'Interactive Lab', url: 'https://git-scm.com/doc' },
        { id: 'rm-3', title: 'Relational Modeling & SQL Fundamentals', topic: 'Data', time: '5 hrs', type: 'Interactive Lab', url: 'https://sqlbolt.com/' },
        { id: 'rm-4', title: 'Complete First Baseline Skill Assessment', topic: 'Milestone', time: '1 hr', type: 'Assessment', url: 'skill-assessment.html' }
      ]
    },
    {
      stage: 'Intermediate',
      subtitle: 'Ship real projects, APIs, and measurable portfolio assets',
      duration: 'Weeks 5–9',
      lessons: [
        { id: 'rm-5', title: 'Designing Clean REST APIs & Validation', topic: 'Architecture', time: '7 hrs', type: 'Guide', url: 'https://flask.palletsprojects.com/' },
        { id: 'rm-6', title: 'Automated Testing & Quality Guardrails', topic: 'Testing', time: '4 hrs', type: 'Documentation', url: 'https://docs.pytest.org/' },
        { id: 'rm-7', title: 'Containerizing Services with Docker', topic: 'Deployment', time: '5 hrs', type: 'Workshop', url: 'https://docs.docker.com/get-started/' },
        { id: 'rm-8', title: 'Publish Capstone Project #1 to Portfolio', topic: 'Milestone', time: '8 hrs', type: 'Project', url: 'portfolio.html' }
      ]
    },
    {
      stage: 'Advanced',
      subtitle: 'Deepen system thinking, security, and interview readiness',
      duration: 'Weeks 10–14',
      lessons: [
        { id: 'rm-9', title: 'Application Security & OWASP Hardening', topic: 'Security', time: '4 hrs', type: 'Article', url: 'https://owasp.org/www-project-top-ten/' },
        { id: 'rm-10', title: 'Performance Profiling & Observability Basics', topic: 'Reliability', time: '5 hrs', type: 'Guide', url: 'https://developer.mozilla.org/' },
        { id: 'rm-11', title: 'Complete 3 Medium/Hard Coding Challenges', topic: 'Practice', time: '4 hrs', type: 'Challenge', url: 'challenges.html' },
        { id: 'rm-12', title: 'Mock Resume Polish & Final Portfolio Review', topic: 'Milestone', time: '2 hrs', type: 'Review', url: 'resume-analyzer.html' }
      ]
    }
  ];

  const DEFAULT_PROFILE = {
    name: 'Karthik Subramanian',
    email: 'karthik.subra06@gmail.com',
    role: 'Learner',
    headline: 'Final-Year CSE Student · Python & Backend',
    location: 'Chennai, Tamil Nadu',
    education: 'B.E. Computer Science & Engineering (2026)',
    status: 'Final-Year Student',
    bio: 'Building practical backend APIs with Python and SQL. Focused on clean database design, REST services, and shipping real projects.',
    technicalSkills: ['Python', 'SQL', 'HTML/CSS', 'Git', 'REST APIs', 'JavaScript'],
    softSkills: ['Problem Solving', 'Clear Communication', 'Team Collaboration', 'Time Management'],
    experience: 'Backend Intern — Velan Tech Solutions, Chennai (May–Jul 2026)',
    certifications: 'NPTEL Python for Data Science (2025), HackerRank SQL Intermediate (2026)',
    github: 'https://github.com/karthik-subra06',
    linkedin: 'https://linkedin.com/in/karthik-subra06',
    avatarInitials: 'KS',
    careerInterests: ['python-developer', 'full-stack-developer']
  };

  const DEFAULT_PORTFOLIO_PROJECTS = [
    {
      id: 'pf-1',
      title: 'Hostel Mess & Expense Tracker',
      category: 'Backend',
      summary: 'REST API built for college hostel students to split daily mess bills, track monthly dues, and export CSV summaries.',
      stack: 'Python, Flask, SQLite, Pytest',
      link: 'https://github.com/karthik-subra06/mess-expense-api',
      year: '2026'
    },
    {
      id: 'pf-2',
      title: 'Campus Placement Prep Portal',
      category: 'Frontend',
      summary: 'Responsive study tracker helping classmates organize aptitude topics, coding sheets, and company interview notes.',
      stack: 'HTML5, CSS3, Bootstrap 5, Chart.js',
      link: 'https://github.com/karthik-subra06/placement-prep-ui',
      year: '2026'
    }
  ];

  const DEFAULT_NOTIFICATIONS = [
    { id: 'n-1', category: 'Roadmap', title: 'Next milestone unlocked', body: 'You are 2 lessons away from completing the Intermediate API stage.', time: '2 hours ago', read: false, icon: 'bi-signpost-split', tone: 'gold' },
    { id: 'n-2', category: 'Assessment', title: 'Skill assessment ready', body: 'Retake Python Fundamentals to benchmark your latest SQL and OOP progress.', time: 'Yesterday', read: false, icon: 'bi-clipboard2-check', tone: 'forest' },
    { id: 'n-3', category: 'Resume', title: 'resume scan saved', body: 'Your latest simulated resume score reached 78/100 with 4 action tips.', time: '2 days ago', read: false, icon: 'bi-file-earmark-text', tone: 'orange' },
    { id: 'n-4', category: 'Challenges', title: 'New challenge added', body: 'Try "API Pagination Response Helper" to sharpen backend skills.', time: '4 days ago', read: true, icon: 'bi-code-square', tone: 'success' },
    { id: 'n-5', category: 'System', title: 'Welcome to Nexrole Prototype', body: 'All progress and settings are safely stored locally inside your browser.', time: '1 week ago', read: true, icon: 'bi-stars', tone: 'neutral' }
  ];

  const DEFAULT_USERS = [
    { id: 'u-101', name: 'Karthik Subramanian', email: 'karthik.subra06@gmail.com', role: 'Learner', career: 'Python Developer', status: 'Active', joined: '2026-09-14', progress: 68 },
    { id: 'u-102', name: 'Divya Krishnan', email: 'divya.krish22@gmail.com', role: 'Learner', career: 'UI/UX Designer', status: 'Active', joined: '2026-09-22', progress: 84 },
    { id: 'u-103', name: 'Praveen Raj', email: 'praveen.raj99@gmail.com', role: 'Learner', career: 'Cloud Engineer', status: 'Active', joined: '2026-10-03', progress: 51 },
    { id: 'u-104', name: 'Sneha Balasubramanian', email: 'sneha.bala@nexrole.in', role: 'Administrator', career: 'Platform Ops', status: 'Active', joined: '2026-08-05', progress: 100 },
    { id: 'u-105', name: 'Vigneshwaran M', email: 'vignesh.m04@gmail.com', role: 'Learner', career: 'Data Analyst', status: 'Inactive', joined: '2026-10-12', progress: 27 },
    { id: 'u-106', name: 'Harini Venkatesh', email: 'harini.venkat@gmail.com', role: 'Learner', career: 'Cybersecurity Analyst', status: 'Active', joined: '2026-10-18', progress: 73 },
    { id: 'u-107', name: 'Arjun Pandian', email: 'arjun.pandian@gmail.com', role: 'Learner', career: 'Full Stack Developer', status: 'Active', joined: '2026-10-29', progress: 62 },
    { id: 'u-108', name: 'Keerthana S', email: 'keerthana.s21@gmail.com', role: 'Learner', career: 'AI/ML Engineer', status: 'Active', joined: '2026-11-04', progress: 91 },
    { id: 'u-109', name: 'Sathish Kumar', email: 'sathish.kumar88@gmail.com', role: 'Learner', career: 'DevOps Engineer', status: 'Active', joined: '2026-11-11', progress: 44 },
    { id: 'u-110', name: 'Nithya Ramesh', email: 'nithya.ramesh@nexrole.in', role: 'Administrator', career: 'Curriculum Lead', status: 'Active', joined: '2026-08-19', progress: 100 },
    { id: 'u-111', name: 'Manoj Prabhakar', email: 'manoj.prabha@gmail.com', role: 'Learner', career: 'Python Developer', status: 'Inactive', joined: '2026-11-16', progress: 19 },
    { id: 'u-112', name: 'Swathi Natarajan', email: 'swathi.n07@gmail.com', role: 'Learner', career: 'Data Analyst', status: 'Active', joined: '2026-11-28', progress: 77 }
  ];

  const DEFAULT_ACTIVITIES = [
    { actor: 'Keerthana S', action: 'completed the Cloud & Security Basics assessment (92%)', time: '14 mins ago', tone: 'success' },
    { actor: 'Karthik Subramanian', action: 'updated his Profile Analyzer career goals', time: '42 mins ago', tone: 'orange' },
    { actor: 'Divya Krishnan', action: 'published 2 new projects inside her Nexrole portfolio', time: '2 hours ago', tone: 'gold' },
    { actor: 'Swathi Natarajan', action: 'selected Data Analyst as her primary career pathway', time: '4 hours ago', tone: 'forest' },
    { actor: 'Sneha Balasubramanian', action: 'updated SQL & Data Analytics resource links', time: 'Yesterday', tone: 'forest' }
  ];

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function get(key, fallback) {
    try {
      const val = window.localStorage.getItem(PREFIX + key);
      if (val === null) return fallback;
      return safeParse(val, fallback);
    } catch (err) {
      return fallback;
    }
  }

  function set(key, value) {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function remove(key) {
    try {
      window.localStorage.removeItem(PREFIX + key);
    } catch (err) {
      /* ignore */
    }
  }

  function initDefaults() {
    if (!get('theme', null)) set('theme', 'light');
    const cachedProfile = get('profile', null);
    if (!cachedProfile || cachedProfile.name === 'Aarav Menon') set('profile', DEFAULT_PROFILE);
    if (!get('selectedCareer', null)) set('selectedCareer', 'python-developer');
    if (!get('roadmapDone', null)) set('roadmapDone', ['rm-1', 'rm-2', 'rm-3', 'rm-4', 'rm-5']);
    if (!get('savedProjects', null)) set('savedProjects', ['proj-1', 'proj-3']);
    if (!get('portfolioProjects', null)) set('portfolioProjects', DEFAULT_PORTFOLIO_PROJECTS);
    if (!get('notifications', null)) set('notifications', DEFAULT_NOTIFICATIONS);
    if (!get('assessmentHistory', null)) {
      set('assessmentHistory', [
        { id: 'h-1', title: 'Python Fundamentals', score: 80, correct: 4, total: 5, date: '2026-12-10' },
        { id: 'h-2', title: 'SQL & Data Analytics', score: 60, correct: 3, total: 5, date: '2026-12-18' }
      ]);
    }
    if (!get('solvedChallenges', null)) set('solvedChallenges', ['ch-1', 'ch-4']);
    if (!get('settings', null)) {
      set('settings', {
        emailDigest: true,
        milestoneAlerts: true,
        productUpdates: false,
        publicPortfolio: true,
        showActivity: true
      });
    }
    const cachedUsers = get('adminUsers', null);
    if (!cachedUsers || (cachedUsers[0] && cachedUsers[0].name === 'Aarav Menon')) set('adminUsers', DEFAULT_USERS);
    const cachedCareers = get('adminCareers', null);
    if (!cachedCareers) {
      set('adminCareers', DEFAULT_CAREERS);
    } else if (cachedCareers.some(function (c) { return String(c.salary || '').indexOf('$') !== -1; })) {
      const updated = cachedCareers.map(function (c) {
        const def = DEFAULT_CAREERS.find(function (d) { return d.id === c.id; });
        return def && String(c.salary || '').indexOf('$') !== -1 ? Object.assign({}, c, { salary: def.salary }) : c;
      });
      set('adminCareers', updated);
    }
    if (!get('adminSkills', null)) set('adminSkills', DEFAULT_SKILLS);
    if (!get('adminAssessments', null)) set('adminAssessments', DEFAULT_ASSESSMENTS);
    if (!get('adminResources', null)) set('adminResources', DEFAULT_RESOURCES);
    if (!get('adminActivities', null)) set('adminActivities', DEFAULT_ACTIVITIES);
  }

  initDefaults();

  window.NexroleStorage = {
    get,
    set,
    remove,
    resetAll: function () {
      Object.keys(window.localStorage).forEach(function (k) {
        if (k.indexOf(PREFIX) === 0) window.localStorage.removeItem(k);
      });
      initDefaults();
    },
    getCareers: function () { return get('adminCareers', DEFAULT_CAREERS); },
    getCareerById: function (id) {
      const list = get('adminCareers', DEFAULT_CAREERS);
      return list.find(function (c) { return c.id === id; }) || list[0];
    },
    getSkills: function () { return get('adminSkills', DEFAULT_SKILLS); },
    getProjects: function () { return DEFAULT_PROJECTS; },
    getChallenges: function () { return DEFAULT_CHALLENGES; },
    getRoadmap: function () { return DEFAULT_ROADMAP; },
    getAssessments: function () { return get('adminAssessments', DEFAULT_ASSESSMENTS); },
    getResources: function () { return get('adminResources', DEFAULT_RESOURCES); },
    getProfile: function () { return get('profile', DEFAULT_PROFILE); },
    getSelectedCareer: function () { return get('selectedCareer', 'python-developer'); },
    getNotifications: function () { return get('notifications', DEFAULT_NOTIFICATIONS); },
    getUnreadCount: function () {
      return get('notifications', DEFAULT_NOTIFICATIONS).filter(function (n) { return !n.read; }).length;
    }
  };
})(window);
