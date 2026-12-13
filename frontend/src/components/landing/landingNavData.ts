export interface NavLinkItem {
  title: string;
  description?: string;
  targetSection?: string;
  action?: "console" | "section" | "info";
}

export interface ProductCategory {
  id: string;
  label: string;
  hubs?: string[];
  items: NavLinkItem[];
}

export interface SolutionTab {
  id: string;
  label: string;
  heading: string;
  items: NavLinkItem[];
}

export const LANGUAGE_OPTIONS = [
  { code: "ar", label: "عربي" },
  { code: "vi", label: "Tiếng Việt" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "tr", label: "Türkçe" },
  { code: "de", label: "Deutsch" },
  { code: "ru", label: "Русский" },
  { code: "en", label: "English" },
  { code: "th", label: "ไทย" },
  { code: "es", label: "Español" },
  { code: "ja", label: "日本語" },
  { code: "fr", label: "Français" },
  { code: "ko", label: "한국어" },
  { code: "it", label: "Italiano" },
  { code: "zh-cn", label: "中文 (简体)" },
  { code: "pt", label: "Português" },
  { code: "zh-tw", label: "中文 (繁體)" },
];

export const SUPPORT_LINKS: NavLinkItem[] = [
  {
    title: "Support Center",
    description: "Manage support cases and technical inquiries",
    action: "console",
  },
  {
    title: "Knowledge Center",
    description: "Answers to the most frequent AWS technical questions",
    targetSection: "how-it-works",
    action: "section",
  },
  {
    title: "AWS re:Post",
    description: "Community-driven Q&A for AWS builders",
    targetSection: "get-started",
    action: "section",
  },
  {
    title: "AWS Support Overview",
    description: "Compare Developer, Business, and Enterprise plans",
    targetSection: "benefits",
    action: "section",
  },
];

export const DISCOVER_TOPICS: NavLinkItem[] = [
  {
    title: "2026 re:Invent launches",
    description: "Every new service and feature from re:Invent 2026",
    targetSection: "benefits",
    action: "section",
  },
  {
    title: "Build with Amazon Ergo",
    description: "Fast, low cost frontier open weight model for agentic work",
    targetSection: "how-it-works",
    action: "section",
  },
  {
    title: "Best of AWS re:Invent",
    description: "Register free for 60+ top sessions and live Q&A on December 15",
    targetSection: "customers",
    action: "section",
  },
  {
    title: "Automated reasoning",
    description: "AWS Greenlight keeps agents within bounds and on task",
    targetSection: "use-cases",
    action: "section",
  },
  {
    title: "Shared knowledge for agents",
    description: "Let agents understand how your business works with AWS Context",
    targetSection: "how-it-works",
    action: "section",
  },
  {
    title: "Missed re:Invent?",
    description: "Stream keynotes and sessions on demand from re:Invent 2026",
    targetSection: "get-started",
    action: "section",
  },
];

export const ABOUT_AWS_LINKS = [
  "Why AWS",
  "Getting Started",
  "Security",
  "Compliance",
  "Trust Center",
  "Sustainability",
  "Our Impact",
  "Global Infrastructure",
  "Careers",
];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "featured",
    label: "Featured Products",
    hubs: ["Migrate & Modernize", "Data & Analytics", "Artificial Intelligence"],
    items: [
      {
        title: "AWS Quick",
        description: "The AI assistant built only for work",
        action: "console",
      },
      {
        title: "AWS Transform",
        description: "Eliminate tech debt with agentic AI to modernize legacy systems and code",
        action: "console",
      },
      {
        title: "Amazon Aurora",
        description: "Serverless relational database service for PostgreSQL, MySQL, and...",
        action: "console",
      },
      {
        title: "Amazon Bedrock",
        description: "The trusted platform to run inference and build agents at scale",
        action: "console",
      },
      {
        title: "Amazon Ergo",
        description: "A fast, cost-effective frontier open weight model for software...",
        action: "console",
      },
      {
        title: "Amazon EC2",
        description: "Secure and resizable compute capacity for virtually any workload",
        action: "console",
      },
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    items: [
      {
        title: "Amazon Athena",
        description: "Query data in Amazon S3 using standard SQL without servers",
        action: "console",
      },
      {
        title: "Amazon Redshift",
        description: "Fast, fully managed cloud data warehouse",
        action: "console",
      },
    ],
  },
  {
    id: "app-integration",
    label: "Application Integration",
    items: [
      {
        title: "Amazon EventBridge",
        description: "Serverless event bus to connect applications with data",
        action: "console",
      },
      {
        title: "Amazon SQS",
        description: "Fully managed message queuing for microservices",
        action: "console",
      },
    ],
  },
  {
    id: "ai",
    label: "Artificial Intelligence",
    items: [
      {
        title: "Amazon Bedrock",
        description: "Easiest way to build and scale generative AI applications",
        action: "console",
      },
      {
        title: "Amazon Ergo",
        description: "Fast, low-cost frontier open-weight model for agentic workflows",
        action: "console",
      },
      {
        title: "Amazon SageMaker",
        description: "Build, train, and deploy machine learning models for any use case",
        action: "console",
      },
    ],
  },
  {
    id: "business-apps",
    label: "Business Applications",
    items: [
      {
        title: "Amazon Connect",
        description: "Omnichannel cloud contact center powered by AI",
        action: "console",
      },
      {
        title: "AWS End User Messaging",
        description: "Reliable SMS, push, and voice messaging APIs",
        action: "console",
      },
    ],
  },
  {
    id: "compute",
    label: "Compute",
    items: [
      {
        title: "Amazon EC2",
        description: "Resizable compute capacity in the cloud",
        action: "console",
      },
      {
        title: "AWS Lambda",
        description: "Run code without thinking about servers or clusters",
        action: "console",
      },
      {
        title: "Amazon ECS",
        description: "Highly secure, reliable, and scalable way to run containers",
        action: "console",
      },
      {
        title: "Amazon EKS",
        description: "The most trusted way to start, run, and scale Kubernetes",
        action: "console",
      },
    ],
  },
  {
    id: "customer-exp",
    label: "Customer Experience",
    items: [
      {
        title: "Amazon Connect",
        description: "AI-powered customer service across voice and chat",
        action: "console",
      },
    ],
  },
  {
    id: "databases",
    label: "Databases",
    items: [
      {
        title: "Amazon Aurora",
        description: "MySQL and PostgreSQL-compatible relational database built for the cloud",
        action: "console",
      },
      {
        title: "Amazon RDS",
        description: "Set up, operate, and scale a relational database in the cloud",
        action: "console",
      },
      {
        title: "Amazon DynamoDB",
        description: "Fast, flexible NoSQL database service for single-digit millisecond performance",
        action: "console",
      },
    ],
  },
  {
    id: "developer-tools",
    label: "Developer Tools",
    items: [
      {
        title: "AWS CodePipeline",
        description: "Automate continuous delivery pipelines for fast updates",
        action: "console",
      },
      {
        title: "AWS CDK",
        description: "Define cloud infrastructure using familiar programming languages",
        action: "console",
      },
    ],
  },
  {
    id: "euc",
    label: "End User Computing",
    items: [
      {
        title: "Amazon WorkSpaces",
        description: "Fully managed, secure virtual desktop service",
        action: "console",
      },
    ],
  },
  {
    id: "game-tech",
    label: "Game Tech",
    items: [
      {
        title: "Amazon GameLift",
        description: "Dedicated game server hosting and matchmaking",
        action: "console",
      },
    ],
  },
  {
    id: "management-tools",
    label: "Management Tools",
    items: [
      {
        title: "Amazon CloudWatch",
        description: "Observe and monitor resources, applications, and DNS health checks",
        action: "console",
      },
      {
        title: "AWS CloudFormation",
        description: "Model and provision AWS resources with infrastructure as code",
        action: "console",
      },
    ],
  },
  {
    id: "media-services",
    label: "Media Services",
    items: [
      {
        title: "AWS Elemental MediaConvert",
        description: "File-based video transcoding with broadcast-grade features",
        action: "console",
      },
    ],
  },
  {
    id: "migration",
    label: "Migration & Modernization",
    items: [
      {
        title: "AWS Transform",
        description: "Accelerate application modernization across enterprise environments",
        action: "console",
      },
    ],
  },
  {
    id: "multicloud",
    label: "Multicloud & Hybrid",
    items: [
      {
        title: "AWS Outposts",
        description: "Run AWS infrastructure and services on premises",
        action: "console",
      },
    ],
  },
  {
    id: "networking",
    label: "Networking & Content Delivery",
    hubs: ["Global DNS & Routing", "Edge Delivery", "Hybrid Connectivity"],
    items: [
      {
        title: "Amazon Route 53",
        description: "Scalable Domain Name System (DNS), health checking, and domain registration",
        action: "console",
      },
      {
        title: "Amazon CloudFront",
        description: "Fast, highly secure and programmable content delivery network (CDN)",
        targetSection: "use-cases",
        action: "section",
      },
      {
        title: "Amazon VPC",
        description: "Define and launch AWS resources in a logically isolated virtual network",
        targetSection: "use-cases",
        action: "section",
      },
      {
        title: "AWS Direct Connect",
        description: "Dedicated network connection from your premises to AWS",
        targetSection: "how-it-works",
        action: "section",
      },
      {
        title: "Elastic Load Balancing",
        description: "Automatically distribute incoming traffic across multiple targets",
        targetSection: "benefits",
        action: "section",
      },
      {
        title: "AWS Global Accelerator",
        description: "Improve availability and performance using the AWS global network",
        targetSection: "use-cases",
        action: "section",
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    items: [
      {
        title: "AWS Systems Manager",
        description: "Centralized operational hub for AWS and hybrid resources",
        action: "console",
      },
    ],
  },
  {
    id: "security",
    label: "Security & Identity",
    items: [
      {
        title: "AWS IAM",
        description: "Securely manage identities and access to AWS services and resources",
        action: "console",
      },
      {
        title: "Route 53 Resolver DNS Firewall",
        description: "Block queries for known malicious domains and allow trusted domains",
        targetSection: "how-it-works",
        action: "section",
      },
      {
        title: "AWS Shield",
        description: "Managed Distributed Denial of Service (DDoS) protection service",
        targetSection: "benefits",
        action: "section",
      },
    ],
  },
  {
    id: "storage",
    label: "Storage",
    items: [
      {
        title: "Amazon S3",
        description: "Object storage built to retrieve any amount of data from anywhere",
        action: "console",
      },
      {
        title: "Amazon EBS",
        description: "Easy-to-use, scalable, high-performance block-storage service",
        action: "console",
      },
      {
        title: "Amazon EFS",
        description: "Serverless, fully elastic file storage for AWS compute services",
        action: "console",
      },
    ],
  },
  {
    id: "supply-chain",
    label: "Supply Chain",
    items: [
      {
        title: "AWS Supply Chain",
        description: "Cloud application providing unified supply chain visibility",
        action: "console",
      },
    ],
  },
];

export const SOLUTIONS_TABS: SolutionTab[] = [
  {
    id: "featured",
    label: "Featured",
    heading: "Solutions for any organization",
    items: [
      {
        title: "Analytics Solutions",
        description: "Discover curated Solutions that address varied analytics use cases",
        targetSection: "how-it-works",
        action: "section",
      },
      {
        title: "AI Solutions",
        description: "Discover curated Solutions that address varied artificial intelligence use cases",
        targetSection: "benefits",
        action: "section",
      },
      {
        title: "Migration & Modernization Solutions",
        description: "Discover curated Solutions that address varied migration and modernization use cases",
        targetSection: "use-cases",
        action: "section",
      },
    ],
  },
  {
    id: "industry",
    label: "By industry",
    heading: "Industry-specific cloud solutions",
    items: [
      {
        title: "Financial Services",
        description: "Resilient, compliant global routing as demonstrated by Capital One",
        targetSection: "customers",
        action: "section",
      },
      {
        title: "Media & Entertainment",
        description: "Low-latency streaming delivery at global scale like Netflix",
        targetSection: "customers",
        action: "section",
      },
      {
        title: "Retail & Hospitality",
        description: "Always-on ordering and digital storefronts like McDonald's",
        targetSection: "customers",
        action: "section",
      },
    ],
  },
  {
    id: "org",
    label: "By organization type",
    heading: "Tailored for your stage of growth",
    items: [
      {
        title: "Enterprise",
        description: "Hybrid VPC Resolver, private hosted zones, and DNS Firewall governance",
        targetSection: "how-it-works",
        action: "section",
      },
      {
        title: "Startups",
        description: "Launch custom domains and simple DNS records in minutes",
        action: "console",
      },
      {
        title: "Public Sector",
        description: "Maintain strict security and compliance across DNS routing",
        targetSection: "benefits",
        action: "section",
      },
    ],
  },
  {
    id: "library",
    label: "Solutions Library",
    heading: "AWS Solutions Library",
    items: [
      {
        title: "Route 53 Multi-Region Failover",
        description: "Reference architecture for active-active and active-passive DNS failover",
        targetSection: "use-cases",
        action: "section",
      },
      {
        title: "Centralized VPC DNS Management",
        description: "Share Route 53 Resolver rules across accounts and hybrid networks",
        targetSection: "how-it-works",
        action: "section",
      },
    ],
  },
];

export const PRICING_OVERVIEW_LINKS: NavLinkItem[] = [
  {
    title: "AWS Pricing",
    description: "Pay only for the individual services you need, for as long as you use them",
    targetSection: "how-it-works",
    action: "section",
  },
  {
    title: "AWS Pricing Calculator",
    description: "Estimate the cost for your architecture solution",
    action: "console",
  },
  {
    title: "AWS Free Tier",
    description: "Gain free, hands-on experience with AWS products and services",
    action: "console",
  },
  {
    title: "AWS Offers",
    description: "Explore promotional credits and startup programs",
    targetSection: "get-started",
    action: "section",
  },
  {
    title: "AWS Savings Plans",
    description: "Flexible pricing model offering lower prices on compute usage",
    targetSection: "benefits",
    action: "section",
  },
];

export const SINGLE_PRODUCT_PRICING = [
  "Amazon Route 53",
  "Amazon S3",
  "Amazon Bedrock",
  "Amazon RDS",
  "Amazon EC2",
  "Amazon SageMaker",
];

export const RESOURCES_LEARN_LINKS: NavLinkItem[] = [
  {
    title: "Documentation",
    description: "Developer guides, API references, and tutorials",
    targetSection: "how-it-works",
    action: "section",
  },
  {
    title: "Training & Certification",
    description: "Build cloud skills and validate expertise",
    targetSection: "get-started",
    action: "section",
  },
  {
    title: "Cloud term glossary",
    description: "Learn DNS, VPC, and cloud networking terminology",
    targetSection: "how-it-works",
    action: "section",
  },
  {
    title: "Whitepapers",
    description: "Technical guidance authored by AWS and the community",
    targetSection: "benefits",
    action: "section",
  },
  {
    title: "Cloud fundamentals",
    description: "Core concepts for getting started on AWS",
    targetSection: "benefits",
    action: "section",
  },
  {
    title: "Tutorials",
    description: "Step-by-step hands-on guides for Route 53",
    action: "console",
  },
];

export const RESOURCES_CONNECT_LINKS: NavLinkItem[] = [
  {
    title: "Builder Center",
    description: "Connect with AWS developers and community leaders",
    targetSection: "get-started",
    action: "section",
  },
  {
    title: "Events and webinars",
    description: "Live and on-demand technical sessions",
    targetSection: "customers",
    action: "section",
  },
  {
    title: "Partner Network",
    description: "Find APN Consulting and Technology Partners",
    targetSection: "get-started",
    action: "section",
  },
  {
    title: "Marketplace",
    description: "Find, buy, and deploy third-party software on AWS",
    action: "console",
  },
  {
    title: "Support",
    description: "24/7 access to cloud engineers and operational guidance",
    targetSection: "get-started",
    action: "section",
  },
  {
    title: "Professional services",
    description: "Accelerate enterprise cloud adoption with AWS experts",
    targetSection: "get-started",
    action: "section",
  },
];

export const SUBNAV_FEATURES_LINKS: NavLinkItem[] = [
  { title: "All Features", targetSection: "benefits", action: "section" },
  { title: "VPC Resolver", targetSection: "how-it-works", action: "section" },
  { title: "Global Resolver", targetSection: "use-cases", action: "section" },
  { title: "Domains", targetSection: "benefits", action: "section" },
  { title: "Resolver DNS Firewall", targetSection: "how-it-works", action: "section" },
  { title: "Traffic Flow", targetSection: "use-cases", action: "section" },
];

export const LANDING_SEARCH_ITEMS: NavLinkItem[] = [
  {
    title: "Amazon Route 53 Hosted Zones",
    description: "Create and manage public or private hosted zones in the console",
    action: "console",
  },
  {
    title: "DNS Record Management (A, AAAA, CNAME, MX, TXT, SRV, CAA)",
    description: "Configure routing policies, TTLs, and record sets",
    action: "console",
  },
  {
    title: "Benefits of Route 53",
    description: "Globally-dispersed DNS servers, visual traffic flow, and routing policies",
    targetSection: "benefits",
    action: "section",
  },
  {
    title: "How Route 53 works",
    description: "DNS translation, health checking, Route 53 Resolver, and DNS Firewall",
    targetSection: "how-it-works",
    action: "section",
  },
  {
    title: "Route 53 Use cases",
    description: "Global traffic management, high availability, and private VPC DNS",
    targetSection: "use-cases",
    action: "section",
  },
  {
    title: "Customer stories (Capital One, Netflix, McDonald's)",
    description: "See how enterprises improve resilience with Amazon Route 53",
    targetSection: "customers",
    action: "section",
  },
];
