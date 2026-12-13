export interface FeatureItem {
  id: string;
  title: string;
  body: string;
}

export interface FeatureSection {
  id: string;
  title: string;
  count: number;
  items: FeatureItem[];
}

export interface PricingComponentItem {
  id: string;
  title: string;
  summary: string;
  rows: { label: string; price: string; details: string }[];
}

export interface FaqCategory {
  id: string;
  title: string;
  countLabel: number;
  items: { q: string; a: string }[];
}

export const FEATURE_SECTIONS: FeatureSection[] = [
  {
    id: "key-features",
    title: "Key features",
    count: 19,
    items: [
      {
        id: "kf-resolver",
        title: "Route 53 Resolver",
        body: "Provides recursive DNS for your Amazon VPC and on-premises networks over AWS Direct Connect or AWS Managed VPN with inbound and outbound endpoints and conditional forwarding rules.",
      },
      {
        id: "kf-outposts",
        title: "Route 53 Resolver on Outposts endpoints",
        body: "Delivers local DNS resolution directly on AWS Outposts racks so workloads running on premises continue resolving VPC domain names even during temporary disconnects.",
      },
      {
        id: "kf-firewall",
        title: "Route 53 Resolver DNS Firewall",
        body: "Filter and regulate outbound DNS traffic from your VPCs using managed or custom domain lists to block queries for known or suspected malicious domains.",
      },
      {
        id: "kf-profiles",
        title: "Route 53 Profiles",
        body: "Define a standard set of Route 53 configurations—including private hosted zones, Resolver rules, and DNS Firewall rule groups—and apply them consistently across multiple VPCs and accounts.",
      },
      {
        id: "kf-traffic-flow",
        title: "Traffic flow",
        body: "Visual policy editor for building sophisticated routing trees combining weighted, latency, geolocation, failover, and multivalue routing policies.",
      },
      {
        id: "kf-geoproximity",
        title: "Geoproximity routing",
        body: "Route traffic to your resources based on the geographic location of your users and your resources, with optional bias values to expand or shrink regional coverage.",
      },
      {
        id: "kf-lbr",
        title: "Latency based routing",
        body: "Automatically direct end users to the AWS Region that provides the lowest possible network latency based on continuously updated latency measurements.",
      },
      {
        id: "kf-ip-routing",
        title: "IP-based routing",
        body: "Optimize performance or reduce network transit costs by routing DNS queries based on client CIDR IP address blocks.",
      },
      {
        id: "kf-geodns",
        title: "Geo DNS",
        body: "Route users to specific endpoints based on continent, country, or US state to support localized content, licensing, and regulatory compliance.",
      },
      {
        id: "kf-private-dns",
        title: "Private DNS for Amazon VPC",
        body: "Host custom internal domain names inside one or more Amazon VPCs without exposing internal DNS records or IP addresses to the public internet.",
      },
      {
        id: "kf-failover",
        title: "DNS Failover",
        body: "Automatically reroute traffic away from unhealthy endpoints to healthy backup targets when health checks detect an outage.",
      },
      {
        id: "kf-health-checks",
        title: "Health Checks and Monitoring",
        body: "Monitor HTTP, HTTPS, TCP endpoints, calculated health checks, or CloudWatch alarms from globally distributed health checkers.",
      },
      {
        id: "kf-domains",
        title: "Domain Registration",
        body: "Search, register, and transfer top-level domain names directly in Route 53 with automatic hosted zone configuration and WHOIS privacy protection.",
      },
      {
        id: "kf-dnssec",
        title: "DNSSEC",
        body: "Cryptographically sign DNS zones using AWS KMS keys and enable DNSSEC validation in Route 53 Resolver to protect against DNS spoofing.",
      },
      {
        id: "kf-cf-apex",
        title: "CloudFront Zone Apex Support",
        body: "Use Alias records to map your root domain (example.com) directly to an Amazon CloudFront distribution with zero additional query charges.",
      },
      {
        id: "kf-s3-apex",
        title: "S3 Zone Apex Support",
        body: "Map your root domain directly to an Amazon S3 static website bucket using Route 53 Alias records.",
      },
      {
        id: "kf-elb",
        title: "Amazon ELB Integration",
        body: "Route traffic seamlessly to Application, Network, and Classic Load Balancers via health-checked Alias records.",
      },
      {
        id: "kf-console",
        title: "Management Console",
        body: "Create hosted zones, manage A, AAAA, CNAME, MX, TXT, NS, PTR, SRV, and CAA record sets, and inspect record counts in a unified AWS Console interface.",
      },
      {
        id: "kf-wrr",
        title: "Weighted Round Robin",
        body: "Split traffic across multiple resources in user-defined proportions for blue/green deployments, A/B testing, and capacity balancing.",
      },
    ],
  },
  {
    id: "functionality",
    title: "Functionality",
    count: 1,
    items: [
      {
        id: "fn-overview",
        title: "Overview",
        body: "Amazon Route 53 combines authoritative DNS hosting, domain registration, health checking, traffic flow policy routing, private VPC DNS, and hybrid Resolver capabilities in a single highly available service.",
      },
    ],
  },
  {
    id: "about-dns",
    title: "About DNS",
    count: 1,
    items: [
      {
        id: "dns-overview",
        title: "Overview",
        body: "The Domain Name System translates human-readable domain names like example.com into numeric IPv4 and IPv6 addresses so browsers and applications can locate backend servers.",
      },
    ],
  },
  {
    id: "apis",
    title: "Working with Amazon Route 53s APIs",
    count: 1,
    items: [
      {
        id: "api-overview",
        title: "Overview",
        body: "All Route 53 hosted zone, DNS record set, health check, and traffic policy workflows can be automated programmatically via REST APIs, AWS SDKs, and the AWS CLI.",
      },
    ],
  },
  {
    id: "global-network",
    title: "The Amazon Route 53 Global Network",
    count: 1,
    items: [
      {
        id: "gn-overview",
        title: "Overview",
        body: "Route 53 serves DNS queries from a global Anycast network of edge locations with shuffle sharding and Anycast striping to deliver low-latency responses and a 100% availability SLA.",
      },
    ],
  },
  {
    id: "usage-restrictions",
    title: "Intended Usage and Restrictions",
    count: 1,
    items: [
      {
        id: "ur-overview",
        title: "Overview",
        body: "Default service quotas include 500 hosted zones per account, 10,000 resource record sets per hosted zone, and 20 domain registrations per account (adjustable via Service Quotas).",
      },
    ],
  },
];

export const PRICING_COMPONENTS: PricingComponentItem[] = [
  {
    id: "pc-auth-dns",
    title: "Authoritative DNS",
    summary: "Pay per hosted zone and per million DNS queries answered (Alias queries to AWS resources are free).",
    rows: [
      {
        label: "Standard Hosted Zones",
        price: "$0.50 / zone / month",
        details: "First 25 hosted zones ($0.10 / zone / month for additional zones). Includes up to 10,000 records ($0.0015 / record / mo above 10,000).",
      },
      {
        label: "Advanced Hosted Zones",
        price: "+$5.00 / zone / month",
        details: "Prorated hourly in addition to Standard hosted zone fee; adds deletion guardrails, Change History, and private-to-public DNS fallback.",
      },
      {
        label: "Standard DNS Queries",
        price: "$0.40 / million",
        details: "First 1 billion queries/month ($0.20 / million over 1B/mo). Private hosted zone queries are free.",
      },
      {
        label: "Latency-Based Routing Queries",
        price: "$0.60 / million",
        details: "First 1 billion queries/month ($0.30 / million over 1B/mo).",
      },
      {
        label: "Geolocation & Geoproximity Queries",
        price: "$0.70 / million",
        details: "First 1 billion queries/month ($0.35 / million over 1B/mo).",
      },
      {
        label: "IP-Based Routing & Traffic Flow",
        price: "$0.80 / million | $50.00 / policy record / mo",
        details: "IP-Based queries $0.80/M ($0.40/M over 1B); Traffic Flow policy records $50.00/mo prorated.",
      },
    ],
  },
  {
    id: "pc-health-checks",
    title: "Health Checks",
    summary: "Up to 50 free AWS-endpoint health checks per account; pay monthly for external or optional features.",
    rows: [
      {
        label: "AWS Endpoints (Basic)",
        price: "$0.50 / health check / month",
        details: "First 50 basic AWS endpoint health checks are free.",
      },
      {
        label: "Non-AWS Endpoints (Basic)",
        price: "$0.75 / health check / month",
        details: "Applies to external IP addresses or third-party endpoints.",
      },
      {
        label: "Optional Features (HTTPS, String Match, Fast Interval)",
        price: "$1.00 (AWS) / $2.00 (Non-AWS) / feature / mo",
        details: "Charged per enabled optional health check capability.",
      },
    ],
  },
  {
    id: "pc-private-hc",
    title: "Private Endpoint Health Check",
    summary: "Monitor private VPC endpoints using dedicated Health Check Sources.",
    rows: [
      {
        label: "Health Check Source",
        price: "$0.125 / hour / AZ",
        details: "Minimum 3 Availability Zones per source; supports up to 200 health checks per source.",
      },
      {
        label: "Private Health Checks",
        price: "$0.50 / health check / month",
        details: "Optional features $1.00 per feature per month.",
      },
    ],
  },
  {
    id: "pc-resolver",
    title: "Resolver",
    summary: "Hybrid recursive DNS between Amazon VPCs and on-premises networks.",
    rows: [
      {
        label: "Resolver Endpoints (ENIs)",
        price: "$0.125 / ENI / hour",
        details: "Minimum 2 ENIs/IPs required per inbound or outbound endpoint.",
      },
      {
        label: "Resolver DNS Queries",
        price: "$0.40 / million",
        details: "First 1B queries/month ($0.20/M over 1B). Local VPC resolution is free.",
      },
      {
        label: "Resolver on Outposts",
        price: "$0.65 / Resolver / hour",
        details: "Applies to 2nd-generation Outposts racks (1st-gen included).",
      },
    ],
  },
  {
    id: "pc-global-resolver",
    title: "Global Resolver",
    summary: "30-day free trial (first 2 Regions with DNS filtering + up to 1B queries).",
    rows: [
      {
        label: "First 2 AWS Regions (Bundled)",
        price: "$5.00 / hour",
        details: "$4.50/hour without DNS filtering.",
      },
      {
        label: "Additional Regions",
        price: "$1.50 / region / hour",
        details: "$0.75/hour per region without DNS filtering.",
      },
      {
        label: "Query Volume Over 1B / month",
        price: "$1.50 / million queries",
        details: "Beyond the first 1 billion queries per deployment per month.",
      },
    ],
  },
  {
    id: "pc-domains",
    title: "Domains",
    summary: "Annual domain registration and renewal pricing varies by top-level domain (TLD).",
    rows: [
      {
        label: "Domain Registration & Renewal",
        price: "Varies by TLD (annual)",
        details: "Default quota 20 domains/account; no volume discounts; Promotional Credits not applicable.",
      },
    ],
  },
  {
    id: "pc-profiles",
    title: "Route 53 Profiles",
    summary: "Share private hosted zones, Resolver rules, and DNS Firewall groups across VPCs.",
    rows: [
      {
        label: "Up to 100 Profile-VPC Associations",
        price: "$0.75 / hour / account / Region",
        details: "Covers up to 100 VPC associations in an AWS Region.",
      },
      {
        label: "Beyond 100 Associations",
        price: "$0.0014 / association / hour",
        details: "Hourly charge per additional Profile-VPC association.",
      },
    ],
  },
  {
    id: "pc-dns-firewall",
    title: "Resolver DNS Firewall",
    summary: "Protect VPCs against DNS-based exfiltration and malicious domains.",
    rows: [
      {
        label: "Foundational DNS Queries",
        price: "$0.60 / million",
        details: "First 1B queries/month ($0.40/M over 1B).",
      },
      {
        label: "Custom Domain Lists",
        price: "$0.0005 / domain name / month",
        details: "Prorated hourly. AWS Managed Domain Lists have no storage fee.",
      },
      {
        label: "DNS Firewall Advanced",
        price: "$0.16 / hour / rule group / VPC",
        details: "Applies to rule groups using Advanced threat detection rules.",
      },
    ],
  },
  {
    id: "pc-additional",
    title: "Additional Features",
    summary: "DNSSEC signing and validation carry no additional Route 53 fee.",
    rows: [
      {
        label: "DNSSEC Signing & Validation",
        price: "No Route 53 fee",
        details: "Standard AWS KMS charges apply for key storage and signing requests.",
      },
    ],
  },
];

export const RESOURCE_VIDEOS = [
  {
    title: "Amazon Route 53: A year in review",
    duration: "18 min",
    description: "Explore major Route 53 launches including Global Resolver, Profiles, and DNS Firewall enhancements.",
  },
  {
    title: "Introducing Amazon Route 53 Resolver",
    duration: "12 min",
    description: "Learn how to bridge hybrid DNS resolution between on-premises data centers and Amazon VPCs.",
  },
  {
    title: "Global Traffic Management with Amazon Route 53",
    duration: "24 min",
    description: "Build multi-Region failover, latency-based routing, and Traffic Flow visual policies.",
  },
  {
    title: "What is DNS? Introduction to Domain Name System",
    duration: "8 min",
    description: "Understand authoritative name servers, hosted zones, TTLs, and record types (A, AAAA, CNAME, MX, TXT).",
  },
];

export const RESOURCE_DOCS: FeatureItem[] = [
  {
    id: "doc-devguide",
    title: "Developer Guide",
    body: "Comprehensive conceptual and procedural guide covering public/private hosted zones, DNS record routing policies, health checks, DNSSEC, and Route 53 Resolver.",
  },
  {
    id: "doc-apiref",
    title: "API Reference",
    body: "Complete HTTP/REST API reference for CreateHostedZone, ChangeResourceRecordSets, ListHostedZones, and GetHealthCheckStatus.",
  },
  {
    id: "doc-cli-dns",
    title: "Amazon Route 53 DNS and health checking in the AWS CLI Reference",
    body: "Command-line syntax and JSON batch examples for aws route53 hosted-zone and resource record operations.",
  },
  {
    id: "doc-cli-domains",
    title: "Amazon Route 53 domain registration in the AWS CLI Reference",
    body: "CLI commands for checking domain availability, registering domains, and managing WHOIS contact details.",
  },
  {
    id: "doc-cli-sd",
    title: "Auto naming for service discovery in the AWS CLI Reference",
    body: "Integrate AWS Cloud Map and Route 53 private DNS namespaces for dynamic microservice discovery.",
  },
];

export const RESOURCE_BLOGS = [
  {
    title: "Secure your Amazon VPC DNS resolution with Amazon Route 53 Resolver DNS Firewall",
    date: "AWS Networking & Content Delivery Blog",
    summary: "Step-by-step guide to creating custom and managed domain lists to block malicious outbound DNS queries.",
  },
  {
    title: "Building resilient multi-Region architectures with Route 53 Application Recovery Controller",
    date: "AWS Architecture Blog",
    summary: "Combine Route 53 health checks with routing controls for predictable regional failover.",
  },
  {
    title: "Standardizing hybrid DNS across hundreds of VPCs using Route 53 Profiles",
    date: "AWS Networking & Content Delivery Blog",
    summary: "Share private hosted zones, forwarding rules, and DNS firewall configurations centrally.",
  },
  {
    title: "Optimizing edge latency with IP-based routing and Geoproximity bias",
    date: "AWS Cloud Operations Blog",
    summary: "Route end users based on ISP CIDR blocks or geographic distance to lower round-trip times.",
  },
];

export const RESOURCE_ADDITIONAL = [
  "Sample Code and Libraries",
  "Documentation",
  "Developer Tools",
  "Community Forum",
  "Domain Registration Forum",
  "FAQs",
  "Amazon Web Services Customer Agreement",
  "Service Health Dashboard",
];

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "faq-getting-started",
    title: "Getting Started",
    countLabel: 14,
    items: [
      {
        q: "What is a DNS Service?",
        a: "A Domain Name System (DNS) service translates human-friendly domain names like example.com into numeric IP addresses (such as 192.0.2.1) that computers use to connect over the internet.",
      },
      {
        q: "What is Amazon Route 53?",
        a: "Amazon Route 53 is a highly available and scalable cloud DNS web service, domain registrar, and health-checking platform designed to route end users reliably to internet and private VPC applications.",
      },
      {
        q: "What is the difference between a Domain and a Hosted Zone?",
        a: "A domain is the name you register (e.g., example.com), while a hosted zone is a container for the DNS records (A, AAAA, CNAME, MX, TXT, etc.) that define how traffic is routed for that domain.",
      },
      {
        q: "What is the Amazon Route 53 SLA?",
        a: "Amazon Route 53 is backed by a 100% availability Service Level Agreement (SLA) for authoritative DNS query resolution.",
      },
    ],
  },
  {
    id: "faq-dns",
    title: "Domain Name Systems (DNS)",
    countLabel: 24,
    items: [
      {
        q: "Which DNS record types does Amazon Route 53 support?",
        a: "Route 53 supports A, AAAA, CAA, CNAME, DS, HTTPS, MX, NAPTR, NS, PTR, SOA, SPF, SRV, SSHFP, SVCB, and TXT records, as well as Route 53 Alias records.",
      },
      {
        q: "What is an Alias record?",
        a: "An Alias record is a Route 53 extension to DNS that routes traffic to AWS resources (such as CloudFront distributions, Elastic Load Balancers, or S3 website buckets) at the zone apex without extra query fees.",
      },
      {
        q: "How fast do DNS record changes propagate?",
        a: "Route 53 propagates record updates across its global Anycast name server network typically within 60 seconds; downstream caching depends on each record's TTL in seconds.",
      },
    ],
  },
  {
    id: "faq-routing",
    title: "DNS Routing Policies",
    countLabel: 11,
    items: [
      {
        q: "What routing policies are available?",
        a: "Route 53 supports Simple, Weighted, Latency-Based, Failover, Geolocation, Geoproximity, IP-Based, and Multivalue Answer routing policies.",
      },
      {
        q: "What is the difference between Latency-Based Routing and Geo DNS?",
        a: "Latency-Based Routing routes users to the AWS Region with the lowest measured network latency, whereas Geo DNS routes users strictly based on their geographic location (continent, country, or state).",
      },
    ],
  },
  {
    id: "faq-traffic-flow",
    title: "Traffic Flow",
    countLabel: 10,
    items: [
      {
        q: "What is the difference between a Traffic Policy and a Policy Record?",
        a: "A Traffic Policy is the reusable visual routing configuration you design, while a Policy Record is a live DNS record created from that policy inside a specific hosted zone.",
      },
    ],
  },
  {
    id: "faq-private-dns",
    title: "Private DNS",
    countLabel: 10,
    items: [
      {
        q: "How does Private DNS for Amazon VPC work?",
        a: "You create a Private Hosted Zone and associate it with one or more Amazon VPCs. Only instances inside those associated VPCs can resolve the private DNS records.",
      },
    ],
  },
  {
    id: "faq-health-checks",
    title: "Health Checks and DNS Failover",
    countLabel: 32,
    items: [
      {
        q: "Can Route 53 monitor endpoints outside of AWS?",
        a: "Yes. Route 53 health checkers can monitor any publicly reachable HTTP, HTTPS, or TCP endpoint by IP address or domain name, as well as CloudWatch alarms.",
      },
    ],
  },
  {
    id: "faq-domains",
    title: "Domain Name Registration",
    countLabel: 23,
    items: [
      {
        q: "Does Route 53 include WHOIS privacy protection?",
        a: "Yes, Route 53 enables privacy protection at no additional charge for eligible top-level domains to hide personal contact information from public WHOIS lookups.",
      },
    ],
  },
  {
    id: "faq-vpc-resolver",
    title: "Route 53 VPC Resolver",
    countLabel: 11,
    items: [
      {
        q: "What are Inbound and Outbound Resolver endpoints?",
        a: "Inbound endpoints allow on-premises DNS servers to forward queries into your VPC; Outbound endpoints allow your VPC to forward conditional DNS queries to on-premises resolvers.",
      },
    ],
  },
  {
    id: "faq-dns-firewall",
    title: "Route 53 Resolver DNS Firewall",
    countLabel: 7,
    items: [
      {
        q: "When should I use Route 53 Resolver DNS Firewall?",
        a: "Use DNS Firewall to enforce outbound DNS allowlists or blocklists across your VPCs and prevent DNS tunneling or connections to known malicious domains.",
      },
    ],
  },
  {
    id: "faq-profiles",
    title: "Route 53 Profiles",
    countLabel: 7,
    items: [
      {
        q: "What resources can be added to a Route 53 Profile?",
        a: "You can bundle Private Hosted Zones, Resolver forwarding rules, DNS Firewall rule groups, and DNSSEC settings into a Profile and share it via AWS RAM.",
      },
    ],
  },
  {
    id: "faq-global-resolver",
    title: "Route 53 Global Resolver",
    countLabel: 20,
    items: [
      {
        q: "How does Route 53 Global Resolver differ from VPC Resolver?",
        a: "Global Resolver provides Anycast recursive DNS with DNS filtering and DoH/DoT for remote users, branch offices, and hybrid devices outside a single VPC.",
      },
    ],
  },
];
