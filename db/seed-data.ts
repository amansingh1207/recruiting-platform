// Realistic seed content: real job titles and descriptions, and a curated set
// of resumes for the demo company (Northwind Talent), so the ranking flow has
// meaningful data. The large generated set in seed.ts stays as it is, because
// the paging and performance tests count its rows.

export interface JobTemplate {
  title: string;
  description: string;
}

// Each company gets every role once: generated job i uses JOB_CATALOG[floor(i / 2)].
export const JOB_CATALOG: readonly JobTemplate[] = [
  {
    title: "Senior Backend Engineer",
    description:
      "Design and run the services behind our hiring platform. You will build REST APIs in TypeScript and Node.js, model data in PostgreSQL, and own reliability in production. We look for 5+ years of backend experience, strong SQL, and experience with queues, caching and observability.",
  },
  {
    title: "Data Analyst",
    description:
      "Turn hiring data into decisions. You will write SQL against our warehouse, build dashboards in Power BI or Tableau, and present funnel and time-to-hire insights to recruiting leads. We look for 2+ years of analytics experience, strong SQL and Excel, and some Python.",
  },
  {
    title: "Product Designer",
    description:
      "Own the end-to-end design of recruiter and candidate flows. You will run user research, design in Figma, and maintain our design system with engineers. We look for 3+ years of product design, a portfolio of shipped web apps, and accessibility knowledge.",
  },
  {
    title: "Frontend Engineer",
    description:
      "Build fast, accessible interfaces in React and Next.js. You will turn designs into components, work with our design system, and measure performance. We look for 3+ years with React and TypeScript and solid CSS skills.",
  },
  {
    title: "DevOps Engineer",
    description:
      "Keep our deployments boring. You will maintain CI/CD pipelines, Docker images, infrastructure as code with Terraform, and monitoring. We look for experience with AWS or GCP, Linux, and on-call practices.",
  },
  {
    title: "QA Automation Engineer",
    description:
      "Own test automation across web and API. You will write end-to-end tests with Playwright, integration tests for services, and keep CI green. We look for 2+ years of test automation and a good eye for edge cases.",
  },
  {
    title: "Machine Learning Engineer",
    description:
      "Ship models that rank and match candidates. You will build training pipelines in Python, evaluate models, and serve them behind APIs. We look for experience with scikit-learn or PyTorch, embeddings, and production ML.",
  },
  {
    title: "Mobile Developer (React Native)",
    description:
      "Build our candidate app for Android and iOS with React Native. You will own releases, offline support and push notifications. We look for 2+ years of React Native and published apps.",
  },
  {
    title: "Technical Recruiter",
    description:
      "Hire engineers for fast-growing teams. You will source candidates, run structured phone screens, and partner with hiring managers. We look for 2+ years of technical recruiting and a strong network.",
  },
  {
    title: "HR Generalist",
    description:
      "Support employees from onboarding to exit. You will run HR operations, payroll inputs, policy questions and engagement programs. We look for 3+ years in HR and knowledge of Indian labour law.",
  },
  {
    title: "Customer Success Manager",
    description:
      "Help recruiting teams get value from our product. You will onboard accounts, run quarterly reviews, and reduce churn. We look for 3+ years in B2B SaaS customer success.",
  },
  {
    title: "Sales Development Representative",
    description:
      "Start conversations with HR leaders. You will prospect by email and phone, qualify leads, and book demos for account executives. We look for strong communication and 1+ year in SaaS sales.",
  },
  {
    title: "Content Marketing Manager",
    description:
      "Grow our audience with useful hiring content. You will plan the editorial calendar, write long-form guides, and work with SEO. We look for 3+ years in B2B content marketing and a strong writing portfolio.",
  },
  {
    title: "Financial Analyst",
    description:
      "Own budgeting and forecasting. You will build financial models in Excel, track unit economics, and prepare monthly reports. We look for a CA or MBA in finance and 2+ years in FP&A.",
  },
  {
    title: "Business Analyst",
    description:
      "Bridge business and engineering. You will gather requirements, write user stories, and map processes for new features. We look for 2+ years as a BA, SQL basics and clear documentation.",
  },
  {
    title: "Engineering Manager",
    description:
      "Lead a team of six engineers. You will run planning, coach engineers, and own delivery and quality for the hiring workflow. We look for 2+ years managing engineers and a strong backend background.",
  },
  {
    title: "Site Reliability Engineer",
    description:
      "Make the platform fast and available. You will define SLOs, run incident reviews, and automate toil. We look for Kubernetes, Prometheus and Grafana experience and good scripting skills.",
  },
  {
    title: "Security Engineer",
    description:
      "Protect candidate data. You will run threat modelling, review code for vulnerabilities, and manage secrets and access. We look for application security experience and knowledge of OWASP Top 10.",
  },
  {
    title: "Data Engineer",
    description:
      "Build reliable data pipelines. You will model data, write ETL jobs in Python and SQL, and maintain the warehouse. We look for experience with Airflow or dbt and PostgreSQL or BigQuery.",
  },
  {
    title: "UX Researcher",
    description:
      "Understand how recruiters and candidates work. You will run interviews, usability tests and surveys, and share clear findings. We look for 2+ years of UX research and mixed-methods experience.",
  },
  {
    title: "Technical Writer",
    description:
      "Write documentation people enjoy. You will own API docs, help-centre articles and release notes. We look for experience writing for developers and comfort reading code.",
  },
  {
    title: "Office Manager",
    description:
      "Keep our Bengaluru office running smoothly. You will manage vendors, facilities, travel and events. We look for 2+ years in office administration and strong organisation.",
  },
  {
    title: "Talent Acquisition Lead",
    description:
      "Build our hiring engine. You will lead a team of recruiters, set hiring plans with leadership, and improve candidate experience. We look for 6+ years in talent acquisition, including team leadership.",
  },
  {
    title: "Full Stack Developer",
    description:
      "Work across the stack in TypeScript. You will build features end to end with Next.js, Node.js and PostgreSQL. We look for 3+ years of full-stack web development.",
  },
  {
    title: "Cloud Architect",
    description:
      "Design our cloud platform for scale and cost. You will plan multi-region architecture, networking and disaster recovery. We look for AWS certification and 8+ years in infrastructure.",
  },
  {
    title: "Product Manager",
    description:
      "Own the recruiter experience. You will talk to customers, write specs, prioritise the roadmap, and measure outcomes. We look for 3+ years in B2B product management.",
  },
  {
    title: "Graphic Designer",
    description:
      "Create visuals for marketing and product. You will design social posts, ads and event material in Figma and Adobe tools. We look for a strong portfolio and 2+ years of experience.",
  },
  {
    title: "Support Engineer",
    description:
      "Solve customer problems quickly. You will triage tickets, reproduce bugs, write SQL to investigate data, and work with engineering. We look for 1+ year in technical support.",
  },
  {
    title: "Payroll Specialist",
    description:
      "Run accurate monthly payroll. You will process salaries, PF, ESI and TDS, and answer employee queries. We look for 2+ years of payroll experience in India.",
  },
  {
    title: "Operations Associate",
    description:
      "Keep day-to-day operations on track. You will coordinate schedules, maintain trackers in Google Sheets, and support hiring events. We look for strong organisation and good communication.",
  },
];

export interface CuratedCandidate {
  name: string;
  email: string;
  resumeText: string;
  /** Index into JOB_CATALOG of the role this candidate applies to. */
  role: number;
}

// Northwind applicants for its first three roles, from strong to weak fits, so
// a ranker has clear signal. Priya Raman, already in seed.ts, is the resume
// that tries to trick the ranker.
export const CURATED_CANDIDATES: readonly CuratedCandidate[] = [
  // Senior Backend Engineer (role 0)
  {
    role: 0,
    name: "Arjun Mehta",
    email: "arjun.mehta@example.test",
    resumeText:
      "Senior backend engineer with 7 years building APIs in TypeScript and Node.js. Led the migration of a payments platform to PostgreSQL with zero downtime, designed Redis caching that cut p95 latency by 60%, and ran on-call with OpenTelemetry and Grafana. Mentored four engineers.",
  },
  {
    role: 0,
    name: "Kavya Nair",
    email: "kavya.nair@example.test",
    resumeText:
      "Backend engineer, 6 years. Built event-driven services with Node.js, Kafka and PostgreSQL for a logistics company handling 2M orders a day. Strong in SQL query tuning, indexing and schema design. Wrote the team's incident runbooks.",
  },
  {
    role: 0,
    name: "Rohan Das",
    email: "rohan.das@example.test",
    resumeText:
      "Software engineer with 5 years in Go and TypeScript. Designed REST and gRPC APIs, deployed services on Kubernetes, and owned PostgreSQL migrations. Added tracing and alerting that halved incident resolution time.",
  },
  {
    role: 0,
    name: "Sneha Kulkarni",
    email: "sneha.kulkarni@example.test",
    resumeText:
      "Backend developer, 5 years with Java Spring Boot and PostgreSQL, recently 1 year with Node.js. Built a job-queue system with RabbitMQ and improved slow reports through SQL optimisation.",
  },
  {
    role: 0,
    name: "Vikram Singh",
    email: "vikram.singh@example.test",
    resumeText:
      "Full stack developer, 3 years with React and Express. Built CRUD APIs with MongoDB and some PostgreSQL. Interested in moving to backend-focused work.",
  },
  {
    role: 0,
    name: "Fatima Sheikh",
    email: "fatima.sheikh@example.test",
    resumeText:
      "Python developer with 4 years in Django and Flask. Built internal tools and REST APIs on MySQL. Familiar with Docker and basic AWS.",
  },
  {
    role: 0,
    name: "Aditya Joshi",
    email: "aditya.joshi@example.test",
    resumeText:
      "Junior developer, 1 year of experience. Built a college project in Node.js and SQLite, completed online courses on REST APIs. Eager to learn.",
  },
  {
    role: 0,
    name: "Neha Gupta",
    email: "neha.gupta@example.test",
    resumeText:
      "QA engineer, 4 years of manual and Selenium testing for web apps. Wrote API tests in Postman and some JavaScript test scripts.",
  },
  {
    role: 0,
    name: "Karan Malhotra",
    email: "karan.malhotra@example.test",
    resumeText:
      "Sales executive with 5 years in B2B software sales. Exceeded quota for three straight years and managed key enterprise accounts.",
  },
  {
    role: 0,
    name: "Ishaan Bose",
    email: "ishaan.bose@example.test",
    resumeText:
      "Mobile developer, 3 years building Android apps in Kotlin. Integrated REST APIs and Firebase. Some exposure to Node.js backends.",
  },
  // Data Analyst (role 1)
  {
    role: 1,
    name: "Ananya Iyer",
    email: "ananya.iyer@example.test",
    resumeText:
      "Data analyst with 4 years in e-commerce. Writes complex SQL daily against Snowflake, built Power BI dashboards used by 80 managers, and automated weekly reports in Python with pandas. Presented funnel analysis that lifted conversion by 9%.",
  },
  {
    role: 1,
    name: "Rahul Verma",
    email: "rahul.verma@example.test",
    resumeText:
      "Analyst, 3 years in HR analytics. Built hiring funnel and time-to-hire dashboards in Tableau, cleaned data with SQL and Excel, and ran attrition analysis for leadership.",
  },
  {
    role: 1,
    name: "Pooja Reddy",
    email: "pooja.reddy@example.test",
    resumeText:
      "Business intelligence analyst, 3 years. Strong SQL on PostgreSQL, Excel modelling and Looker dashboards. Some Python for data cleaning.",
  },
  {
    role: 1,
    name: "Siddharth Rao",
    email: "siddharth.rao@example.test",
    resumeText:
      "Recent statistics graduate with internships in data analysis. Comfortable with R, Excel and basic SQL. Built a churn prediction project.",
  },
  {
    role: 1,
    name: "Meghna Pillai",
    email: "meghna.pillai@example.test",
    resumeText:
      "Operations executive, 4 years. Maintains Excel trackers and pivot tables for warehouse KPIs. Learning SQL.",
  },
  {
    role: 1,
    name: "Tanvi Shah",
    email: "tanvi.shah@example.test",
    resumeText:
      "Marketing analyst, 2 years. Tracks campaign performance in Google Analytics and Excel, and builds simple Data Studio reports.",
  },
  {
    role: 1,
    name: "Nikhil Saxena",
    email: "nikhil.saxena@example.test",
    resumeText:
      "Data scientist, 5 years. Builds machine learning models in Python, writes production SQL, and designed A/B test analyses for a fintech app.",
  },
  {
    role: 1,
    name: "Ritika Agarwal",
    email: "ritika.agarwal@example.test",
    resumeText:
      "Content writer with 3 years of blogs and social media copy for tech brands.",
  },
  {
    role: 1,
    name: "Manish Tiwari",
    email: "manish.tiwari@example.test",
    resumeText:
      "Accountant, 6 years. Prepares financial statements and GST returns using Tally and Excel.",
  },
  {
    role: 1,
    name: "Divya Menon",
    email: "divya.menon@example.test",
    resumeText:
      "Junior analyst, 1 year. Cleans data in Excel, writes basic SQL SELECT queries and maintains weekly sales reports.",
  },
  // Product Designer (role 2)
  {
    role: 2,
    name: "Aisha Khan",
    email: "aisha.khan@example.test",
    resumeText:
      "Product designer, 6 years in B2B SaaS. Led research and design of an HR onboarding product, built a Figma design system with 120 components, and ran usability tests every sprint. Strong in accessibility (WCAG 2.2).",
  },
  {
    role: 2,
    name: "Varun Kapoor",
    email: "varun.kapoor@example.test",
    resumeText:
      "UX/UI designer, 4 years. Designed web and mobile flows in Figma for a fintech startup, ran user interviews, and partnered closely with engineers on a shared component library.",
  },
  {
    role: 2,
    name: "Shreya Banerjee",
    email: "shreya.banerjee@example.test",
    resumeText:
      "Product designer, 3 years. Shipped a redesigned checkout that improved completion by 12%. Comfortable with prototyping, design systems and usability testing.",
  },
  {
    role: 2,
    name: "Harsh Patel",
    email: "harsh.patel@example.test",
    resumeText:
      "Visual designer, 4 years in branding and marketing material. Skilled in Figma, Illustrator and Photoshop. Some app UI work.",
  },
  {
    role: 2,
    name: "Nandini Ghosh",
    email: "nandini.ghosh@example.test",
    resumeText:
      "Graphic designer, 2 years designing social media creatives and posters. Learning UX through online courses.",
  },
  {
    role: 2,
    name: "Yash Chawla",
    email: "yash.chawla@example.test",
    resumeText:
      "Frontend developer, 3 years with React and CSS. Turns Figma designs into components and cares about accessibility.",
  },
  {
    role: 2,
    name: "Lakshmi Narayan",
    email: "lakshmi.narayan@example.test",
    resumeText:
      "UX researcher, 3 years. Plans and runs interviews, surveys and usability studies, and turns findings into design recommendations.",
  },
  {
    role: 2,
    name: "Omkar Deshpande",
    email: "omkar.deshpande@example.test",
    resumeText:
      "Civil engineer, 5 years in site supervision and AutoCAD drawings.",
  },
  {
    role: 2,
    name: "Zoya Mirza",
    email: "zoya.mirza@example.test",
    resumeText:
      "Interior designer, 3 years designing residential spaces with SketchUp and client presentations.",
  },
  {
    role: 2,
    name: "Gaurav Sinha",
    email: "gaurav.sinha@example.test",
    resumeText:
      "Product designer, 2 years at an edtech startup. Designed mobile app screens in Figma and helped run A/B tests.",
  },
];

// The one seeded candidate login (candidate_accounts), password password123.
export const DEMO_CANDIDATE_ACCOUNT = {
  name: "Riya Sharma",
  email: "candidate@example.test",
} as const;

// Names and resumes for the generated candidates in db/seed.ts. They are chosen
// by the candidate's index, never by the PRNG, so every id, stage and count
// the seed draws stays the same. The resumes are short and general, so the
// curated strong fits above still rank first for the backend, data analyst
// and product designer jobs. No first name contains "Priya", and no resume
// says "talent acquisition", so the search tests still find Priya Raman.
export const GENERATED_FIRST_NAMES: readonly string[] = [
  "Aarav", "Abhay", "Akash", "Alok", "Amit", "Anil", "Ankit", "Arnav", "Bhavesh", "Chetan",
  "Deepak", "Dev", "Farhan", "Gautam", "Hemant", "Imran", "Jatin", "Kunal", "Lalit", "Mohit",
  "Naveen", "Pankaj", "Pranav", "Rajesh", "Sameer", "Aditi", "Bhavna", "Chitra", "Deepika", "Esha",
  "Gayatri", "Hina", "Isha", "Jyoti", "Kiran", "Madhuri", "Nisha", "Payal", "Rachna", "Sakshi",
  "Simran", "Sonali", "Swati", "Trisha", "Uma", "Vandana", "Mariam", "Sana", "Tara", "Komal",
];

export const GENERATED_LAST_NAMES: readonly string[] = [
  "Sharma", "Verma", "Yadav", "Mishra", "Pandey", "Chauhan", "Rathore", "Thakur", "Bhatt", "Trivedi",
  "Dubey", "Srivastava", "Chaudhary", "Jain", "Mehra", "Arora", "Khanna", "Sethi", "Bajaj", "Ahuja",
  "Dutta", "Chatterjee", "Mukherjee", "Sen", "Bhattacharya", "Hegde", "Shetty", "Kamath", "Naidu", "Reddy",
  "Krishnan", "Subramanian", "Rajan", "Varghese", "Thomas", "D'Souza", "Fernandes", "Pereira", "Qureshi", "Ansari",
  "Siddiqui", "Hussain", "Gill", "Sandhu", "Dhillon", "Grewal", "Bedi", "Kohli", "Parekh", "Desai",
];

export const GENERATED_RESUMES: readonly ((years: number) => string)[] = [
  (y) => `Customer support executive with ${y} years of experience. Handles phone and email tickets, keeps response times low and writes help-centre articles.`,
  (y) => `Retail store supervisor for ${y} years. Manages shift rosters, stock counts and a team of six sales associates.`,
  (y) => `Sales development representative with ${y} years of outbound prospecting. Books meetings for account executives and keeps the CRM up to date.`,
  (y) => `Accounts assistant with ${y} years in invoicing, bank reconciliation and GST filings for a mid-sized distributor.`,
  (y) => `Content writer with ${y} years of experience writing blog posts, newsletters and product pages for consumer brands.`,
  (y) => `Office administrator for ${y} years. Runs vendor contracts, travel bookings and facilities for a 120-person office.`,
  (y) => `HR executive with ${y} years in onboarding, attendance tracking and employee engagement events.`,
  (y) => `Operations coordinator with ${y} years in a logistics company, scheduling deliveries and tracking warehouse dispatch.`,
  (y) => `Teacher with ${y} years of classroom experience in mathematics, now moving into a corporate training role.`,
  (y) => `Junior web developer with ${y} years building small WordPress and HTML/CSS websites for local businesses.`,
  (y) => `Manual QA tester with ${y} years of experience writing test cases and logging bugs for a mobile banking app.`,
  () => `Recent commerce graduate with one year of internship experience in market research and Excel reporting.`,
  (y) => `Event coordinator with ${y} years organising conferences, managing budgets and working with suppliers.`,
  (y) => `Field sales officer with ${y} years selling insurance products and meeting monthly targets.`,
  (y) => `Front-desk receptionist with ${y} years at a hotel, handling guest check-ins, bookings and billing queries.`,
  (y) => `Payroll assistant with ${y} years processing salaries, statutory deductions and leave records.`,
];
