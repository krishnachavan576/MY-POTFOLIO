import { CapabilityItem, ProjectItem } from '../types/portfolio';

export const PORTFOLIO_OWNER = {
  name: 'Krishna Chavan',
  role: 'Java Developer · IndusInd Bank SMS Systems',
  location: 'India · Banking Systems & 3D Web',
  phone: '+91 9021447174',
  phoneRaw: '9021447174',
  whatsappUrl: 'https://wa.me/919021447174',
  email: 'Krishnacghavan8866@gmail.com',
  instagramHandle: '@i_am_krishna_576',
  instagramUrl: 'https://www.instagram.com/i_am_krishna_576/',
  avatarPath: '/assets/aistudio/Krihna_9091ca0b.png',
  instagramQrPath: '/assets/aistudio/i_am_krishna_576_qr_fb19232c.png',
  githubUrl: 'https://github.com/i-am-krishna-576',
  availability: 'Java Backend · Banking SMS & 3D Web',
};

export const HERO_METRICS = [
  { label: 'Core Engineering', value: 'Java', detail: 'Enterprise backend systems' },
  { label: 'IndusInd Bank', value: 'SMS System', detail: 'High-volume alert delivery' },
  { label: 'Interactive 3D', value: '5 Models', detail: 'Three.js & WebGL2 rigs' },
  { label: 'Custom Shaders', value: 'GLSL', detail: 'Real-time GPU pipelines' },
];


export const PROJECTS: ProjectItem[] = [
  {
    id: 'indusind-business-loan',
    number: '01',
    title: 'IndusInd Bank Business Loan Application',
    category: 'hardware',
    categoryLabel: 'Banking Microservices',
    year: '2026',
    stack: 'Java 17 · Spring Boot · Microservices · MySQL · Eureka',
    summary:
      'Enterprise banking application designed to manage business loan processing through multiple portals, including DSA, Relationship Manager, and Customer portals.',
    challenge:
      'Managing secure loan application workflows, customer verification, document collection, and communication between multiple banking microservices.',
    solution:
      'Worked with Java 17, Spring Boot, REST APIs, Spring Security, Eureka Service Discovery, and MySQL to support modular backend services and loan processing workflows.',
    metrics: [
      { label: 'Architecture', value: 'Microservices' },
      { label: 'Language', value: 'Java 17' },
      { label: 'Database', value: 'MySQL' },
    ],
    shaderNotes:
      'Backend integrations include CKYC verification, DigiLocker document workflows, service-to-service communication, and role-based access control.',
  },
  {
    id: 'banking-sms-system',
    number: '02',
    title: 'Banking SMS Transaction Management System',
    category: 'shaders',
    categoryLabel: 'Enterprise Backend',
    year: '2026',
    stack: 'Java · Spring Boot · MySQL · SQL · REST APIs',
    summary:
      'Banking SMS transaction monitoring system focused on managing transaction records, SMS delivery status, and alert processing for reliable notification workflows.',
    challenge:
      'Monitoring high-volume transaction records, identifying pending SMS requests, investigating database issues, and handling delayed or stuck transaction records.',
    solution:
      'Worked on SQL-based transaction monitoring, database investigation, SMS status tracking, pending record analysis, and coordination with DBA and support teams.',
    metrics: [
      { label: 'Database', value: 'MySQL / SQL' },
      { label: 'Monitoring', value: 'SMS Status' },
      { label: 'Focus', value: 'Reliability' },
    ],
    shaderNotes:
      'Focuses on transaction-level monitoring, database troubleshooting, pending record analysis, and SMS delivery operations.',
  },
  {
    id: 'game-wallet-system',
    number: '03',
    title: 'Game System & Wallet Management',
    category: 'architecture',
    categoryLabel: 'Backend Development',
    year: '2026',
    stack: 'Java · Spring Boot · MySQL · JWT · Razorpay',
    summary:
      'A backend application designed to manage user authentication, digital wallets, payment transactions, and account balances through RESTful APIs.',
    challenge:
      'Building secure authentication, maintaining wallet balances, managing payment verification, and keeping user transaction records consistent.',
    solution:
      'Developed REST APIs for user registration, login, wallet management, payment order creation, and payment verification using Spring Boot, JWT, and MySQL.',
    metrics: [
      { label: 'Authentication', value: 'JWT' },
      { label: 'Database', value: 'MySQL' },
      { label: 'Payment', value: 'Razorpay' },
    ],
    shaderNotes:
      'Backend architecture separates authentication, wallet operations, and payment processing with database-backed transaction records.',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    title: 'Java Backend Development',
    description:
      'Strong knowledge of Core Java, Java 17, OOP principles, Collections, Exception Handling, and Multithreading. Focused on developing scalable and maintainable backend applications.',
    tools: 'Java 17, OOP, Collections, Multithreading'
  },
  {
    index: '02',
     title: 'Spring Boot & Microservices',
    description:
      'Skilled in developing RESTful APIs and backend services using Spring Boot, Spring MVC, Spring Security, Hibernate, and Microservices architecture.',
    tools: 'Spring Boot, Spring MVC, Spring Security, Hibernate, REST API'
  },
  {
    index: '03',
    title: 'MySQL Database Management',
    description:
      'Proficient in MySQL, SQL queries, Joins, Subqueries, CRUD operations, database design, and query optimization.',
    tools: 'MySQL, SQL, Joins, Subqueries, Database Design'
  },
];
