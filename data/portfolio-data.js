/**
 * ============================================================================
 * EDITABLE PORTFOLIO DATA CONFIGURATION
 * ============================================================================
 * Update this single file anytime to keep your portfolio current:
 *  - Add new certificates under `certificates`
 *  - Add or update internships under `experience`
 *  - Add new cybersecurity projects under `projects`
 *  - Update your name, university, bio, skills, resume link, and booking link
 *
 * TIP: You can also press "Edit Data" in the footer (or Ctrl+Shift+E)
 *      to edit content and add certificates visually, then export this file.
 * ============================================================================
 */

window.PORTFOLIO_DATA = {
  meta: {
    siteTitle: "Arpit Kumar — Cybersecurity Engineering Portfolio",
    monogram: "AK", // Two-letter initials shown in the top-left badge
    copyrightYear: "2026",
  },

  profile: {
    name: "Arpit Kumar",
    // Year of study — change these three lines when you move to the next year
    roleLabel: "FIRST-YEAR CYBERSECURITY STUDENT",
    academicYear: "First-Year Undergraduate",
    headline: "Securing what’s next.",
    heroSummary:
      "First-year university student pursuing cybersecurity engineering—building practical skills across network defense, log analysis, and secure systems.",
    university: "Netaji Shubhas University",
    degree: "[B.S. / B.Tech in Cybersecurity or Computer Science — Placeholder]",
    location: "Jamshedpur, India",
    availability: "Open to Entry-Level Security Internships",
    heroBgUrl: "./assets/hero-bg-3d.webp", // 3D background image visible across all sections

    // YOUR PHOTO — shown in the small circle on the intro screen.
    // 1. Save your photo as:  assets/portrait.jpg  (square photos look best)
    // 2. Set the line below to: portraitUrl: "./assets/portrait.jpg",
    // Leave it empty ("") to show your initials instead.
    portraitUrl: "",
    portraitAlt: "Portrait of Arpit Kumar",
    bio: [
      "I am a first-year university student working toward a career in cybersecurity engineering. My focus is on understanding how networks, operating systems, and web applications fail—and how thoughtful engineering reduces risk before incidents happen.",
      "Through academic coursework, a hands-on entry-level internship, and self-directed home labs, I am building a foundation in defensive monitoring, vulnerability assessment, and security automation."
    ],
    highlights: [
      {
        label: "Academic Track",
        value: "[Year 1 · Cybersecurity / CS — Placeholder]",
        detail: "Coursework in networking, operating systems, and security fundamentals."
      },
      {
        label: "Practical Experience",
        value: "Entry-Level Internship & Labs",
        detail: "Early exposure to security documentation, log review, and team workflows."
      },
      {
        label: "Primary Interests",
        value: "Blue Team & AppSec Engineering",
        detail: "Network segmentation, SIEM log triage, and secure configuration baselines."
      },
      {
        label: "Home Lab Focus",
        value: "Virtual Lab & Scripting",
        detail: "Testing firewall rules, Python log parsers, and OWASP lab remediation."
      }
    ]
  },

  actions: {
    resumeUrl: "./assets/resume-placeholder.html", // Replace with "./assets/your-resume.pdf" when ready
    resumeDownloadName: "Arpit_Kumar_Cybersecurity_Resume.html",
    bookingUrl: "", // Optional: e.g. "https://cal.com/your-handle/15min" (empty opens built-in booking modal)
    bookingNote:
      "Placeholder scheduling view — connect your Cal.com, Calendly, or university email link in data/portfolio-data.js."
  },

  skills: [
    {
      category: "Security",
      focusLevel: 68,
      indicator: "Coursework & Lab Practice",
      description: "Core defensive concepts, basic assessment workflows, and security hygiene.",
      items: [
        "Network Defense Fundamentals",
        "Vulnerability Assessment Basics",
        "OWASP Top 10 Concepts",
        "Security Log Triage",
        "Phishing & Social Engineering Awareness",
        "Least-Privilege Access Principles"
      ]
    },
    {
      category: "Networking",
      focusLevel: 72,
      indicator: "Academic & Home Lab",
      description: "Protocol behavior, traffic inspection, and segmented lab topologies.",
      items: [
        "TCP/IP & OSI Model",
        "DNS, HTTP/S & TLS Basics",
        "VLAN Segmentation (Lab)",
        "Firewall Rule Design",
        "Packet Capture Inspection",
        "SSH & VPN Tunneling"
      ]
    },
    {
      category: "Programming",
      focusLevel: 64,
      indicator: "Foundational Scripting",
      description: "Writing readable scripts for parsing logs, automation, and coursework.",
      items: [
        "Python (Automation & Parsing)",
        "Bash / Shell Scripting",
        "SQL Fundamentals",
        "HTML / CSS / JavaScript",
        "C / Systems Basics (Coursework)",
        "Regular Expressions"
      ]
    },
    {
      category: "Tools",
      focusLevel: 70,
      indicator: "Hands-On Familiarity",
      description: "Operating systems, virtualization, and standard inspection utilities.",
      items: [
        "Linux (Ubuntu / Debian)",
        "Wireshark & tcpdump",
        "Nmap (Lab Discovery)",
        "Git & GitHub",
        "VirtualBox / VMware / Docker",
        "Burp Suite (Community / Labs)"
      ]
    }
  ],

  /**
   * PERFORMANCE & LEARNING METRICS (Editable Sample Data)
   * Drives the Performance & Lab Activity graph. Updates live when edited.
   */
  performance: {
    isPlaceholder: true,
    note: "Editable sample learning & lab activity metrics — updates automatically as you edit your info.",
    timeline: [
      { period: "Jul", labs: 3, hours: 18 },
      { period: "Aug", labs: 5, hours: 24 },
      { period: "Sep", labs: 6, hours: 28 },
      { period: "Oct", labs: 8, hours: 34 },
      { period: "Nov", labs: 9, hours: 38 },
      { period: "Dec", labs: 11, hours: 42 }
    ]
  },

  /**
   * CERTIFICATES & TRAINING
   * Add new certificates here over time. Keep `isPlaceholder: true` on sample items
   * until you replace them with your real earned credentials.
   */
  certificates: [
    {
      id: "cert-sample-1",
      title: "[Sample Certificate: Network Security Fundamentals]",
      issuer: "[Issuing Organization — Placeholder]",
      date: "[Month YYYY — Placeholder]",
      status: "Sample Entry",
      category: "Networking",
      credentialId: "[CREDENTIAL-ID-001]",
      verifyUrl: "",
      notes: "Replace this sample entry with a real certificate, course completion, or lab badge you have earned.",
      isPlaceholder: true
    },
    {
      id: "cert-sample-2",
      title: "[Sample Certificate: Introduction to SOC & Log Analysis]",
      issuer: "[Training Platform — Placeholder]",
      date: "[Month YYYY — Placeholder]",
      status: "In Progress (Sample)",
      category: "Blue Team",
      credentialId: "[CREDENTIAL-ID-002]",
      verifyUrl: "",
      notes: "Track active certifications or completed modules here as you progress through your degree.",
      isPlaceholder: true
    },
    {
      id: "cert-sample-3",
      title: "[Sample Certificate: Linux Command Line & Hardening]",
      issuer: "[Course Provider — Placeholder]",
      date: "[Month YYYY — Placeholder]",
      status: "Sample Entry",
      category: "Systems",
      credentialId: "[CREDENTIAL-ID-003]",
      verifyUrl: "",
      notes: "Add verification links whenever your credential issuer provides a public badge URL.",
      isPlaceholder: true
    }
  ],

  /**
   * EXPERIENCE
   * Editable entry-level internship and academic experience entries.
   */
  experience: [
    {
      id: "exp-sample-internship",
      role: "Cybersecurity Intern (Entry-Level)",
      organization: "[Sample Organization / Security Team — Placeholder]",
      dates: "[May 2026 – Aug 2026 · Sample Dates]",
      location: "[Hybrid / Remote — Placeholder]",
      type: "Internship · Sample Data",
      isPlaceholder: true,
      summary:
        "Editable placeholder representing an entry-level internship focused on foundational security operations, documentation, and collaborative learning alongside senior engineers.",
      responsibilities: [
        "[Placeholder] Assisted team members with reviewing routine system alerts and documenting initial triage notes.",
        "[Placeholder] Helped maintain internal security checklists, asset inventories, and configuration baselines.",
        "[Placeholder] Collaborated with mentors to reproduce non-production lab findings and draft remediation summaries.",
        "[Placeholder] Participated in team standups and security awareness sessions to learn real-world engineering workflows."
      ],
      tags: ["Alert Triage (Assisted)", "Documentation", "Security Baselines", "Team Collaboration"]
    }
  ],

  /**
   * PROJECTS
   * Editable cybersecurity projects with realistic starter samples.
   */
  projects: [
    {
      id: "proj-homelab",
      category: "Network Defense",
      title: "Segmented Home Lab Topology",
      summary:
        "Designed a multi-subnet virtual lab separating management, workstation, and vulnerable test targets behind stateful firewall rules.",
      tags: ["VirtualBox", "pfSense / Firewall", "VLANs", "Wireshark"],
      demoUrl: "",
      repoUrl: "https://github.com/username/segmented-homelab-placeholder",
      caseStudy: {
        overview:
          "Sample project documenting how an isolated virtual environment prevents test traffic from reaching host networks while allowing controlled packet inspection.",
        approach: [
          "Defined separate subnets for management, internal clients, and isolated target VMs.",
          "Authored default-deny inter-VLAN rules and logged blocked connection attempts.",
          "Captured sample traffic flows in Wireshark to verify segmentation behavior."
        ],
        outcome: "Reusable lab blueprint for safely practicing network analysis and hardening exercises."
      },
      isPlaceholder: true
    },
    {
      id: "proj-log-analyzer",
      category: "Security Tooling",
      title: "Auth & Security Log Analyzer",
      summary:
        "Lightweight Python CLI tool that parses Linux authentication logs to flag repeated failed SSH attempts, unusual timestamps, and source IP summaries.",
      tags: ["Python", "Regex", "Linux Logs", "CLI"],
      demoUrl: "",
      repoUrl: "https://github.com/username/auth-log-analyzer-placeholder",
      caseStudy: {
        overview:
          "Sample scripting project built to practice turning raw `/var/log/auth.log` lines into structured, readable summaries for quick review.",
        approach: [
          "Parsed timestamp, user, source IP, and authentication status using regular expressions.",
          "Grouped failed login bursts above configurable thresholds into JSON and terminal tables.",
          "Added sample synthetic log fixtures so the parser can be tested reproducibly."
        ],
        outcome: "Clear, zero-dependency CLI utility demonstrating defensive log parsing fundamentals."
      },
      isPlaceholder: true
    },
    {
      id: "proj-vuln-lab",
      category: "AppSec Labs",
      title: "Web Vulnerability Assessment Lab",
      summary:
        "Structured walkthrough of common OWASP Top 10 weaknesses in local training targets, paired with root-cause notes and secure code fixes.",
      tags: ["OWASP", "Burp Suite", "HTTP/Cookies", "Remediation"],
      demoUrl: "",
      repoUrl: "https://github.com/username/web-vuln-notes-placeholder",
      caseStudy: {
        overview:
          "Sample study repository focused on understanding why input validation, session handling, and access-control bugs happen and how developers fix them.",
        approach: [
          "Tested intentionally vulnerable local lab apps (e.g., OWASP Juice Shop) in an offline VM.",
          "Documented request/response behavior, impact, and defensive code patterns for each finding.",
          "Organized findings into concise developer-friendly remediation checklists."
        ],
        outcome: "Practical reference guide bridging offensive testing concepts with secure coding."
      },
      isPlaceholder: true
    },
    {
      id: "proj-phishing-kit",
      category: "Awareness",
      title: "Phishing Header Analysis & Awareness Kit",
      summary:
        "Educational toolkit covering email header inspection (SPF, DKIM, DMARC) and beginner-friendly phishing recognition guides for student peers.",
      tags: ["SPF / DKIM / DMARC", "Email Headers", "Documentation", "Security Awareness"],
      demoUrl: "",
      repoUrl: "https://github.com/username/phishing-awareness-kit-placeholder",
      caseStudy: {
        overview:
          "Sample awareness project translating technical email authentication checks into clear visual indicators for non-technical users.",
        approach: [
          "Analyzed anonymized sample email headers to trace sender relays and authentication results.",
          "Created a concise checklist covering domain lookalikes, urgency cues, and link inspection.",
          "Packaged sample training slides and verification steps for peer workshops."
        ],
        outcome: "Accessible security communication materials suitable for campus or entry-level team onboarding."
      },
      isPlaceholder: true
    }
  ],

  /**
   * CYBERSECURITY GUIDE & LEARNING ROADMAP SLIDES
   * Interactive slides explaining core cybersecurity concepts and how to approach the field.
   */
  cyberGuide: {
    eyebrow: "Cybersecurity Field Notes",
    heading: "Understanding Cybersecurity & How to Start",
    subheading:
      "A concise 3-slide overview of what cybersecurity engineering covers, how beginners can approach it step by step, and the habits that matter most.",
    slides: [
      {
        id: "slide-foundations",
        number: "01",
        tabLabel: "What Is Cyber",
        title: "What Cybersecurity Actually Protects",
        lead:
          "Cybersecurity is the engineering discipline of protecting systems, networks, and data from unauthorized access, tampering, and disruption—balanced around the CIA Triad and real-world architecture.",
        layout: "foundations",
        triad: [
          {
            letter: "C",
            title: "Confidentiality",
            detail: "Keeping sensitive data accessible only to authorized people and services via encryption and access controls."
          },
          {
            letter: "I",
            title: "Integrity",
            detail: "Ensuring code, logs, and records cannot be silently altered or forged in transit or at rest."
          },
          {
            letter: "A",
            title: "Availability",
            detail: "Keeping critical systems reliable and recoverable even under misconfiguration, outages, or attacks."
          }
        ],
        domains: [
          {
            name: "Network & Infrastructure Defense",
            summary: "Firewalls, VLAN segmentation, DNS/TLS inspection, and monitoring traffic anomalies."
          },
          {
            name: "Application Security (AppSec)",
            summary: "Preventing authentication flaws, injection bugs, and insecure defaults before code ships."
          },
          {
            name: "Security Operations (Blue Team)",
            summary: "Collecting logs, triaging alerts, investigating incidents, and building detection rules."
          },
          {
            name: "Ethical Testing & Hardening",
            summary: "Authorized vulnerability assessment to uncover weak configurations and verify fixes."
          }
        ]
      },
      {
        id: "slide-approach",
        number: "02",
        tabLabel: "How to Approach It",
        title: "A Practical 5-Step Path Into Cybersecurity",
        lead:
          "Strong security engineers build fundamentals before chasing advanced exploit tools. You cannot reliably defend—or safely test—a system until you understand how it normally works.",
        layout: "roadmap",
        steps: [
          {
            step: "01",
            title: "Master Operating Systems & Linux",
            detail: "Get comfortable with the Linux command line, file permissions, users/groups, processes, and systemd services alongside Windows basics."
          },
          {
            step: "02",
            title: "Learn Networking Inside Out",
            detail: "Understand TCP/IP, subnetting, DNS, HTTP/HTTPS, ports, and TLS handshakes. Inspect real packets with Wireshark until traffic feels readable."
          },
          {
            step: "03",
            title: "Build Scripting & Code Fluency",
            detail: "Use Python and Bash to parse logs, automate repetitive checks, and understand how web apps handle sessions, inputs, and databases."
          },
          {
            step: "04",
            title: "Practice Safely in Isolated Labs",
            detail: "Set up local VMs (VirtualBox/VMware) and practice on legal platforms like TryHackMe, OverTheWire, or offline OWASP Juice Shop targets."
          },
          {
            step: "05",
            title: "Document Everything You Learn",
            detail: "Turn every lab into clean architecture notes, GitHub repositories, or remediation write-ups—proof of work matters more than tool lists."
          }
        ]
      },
      {
        id: "slide-mindset",
        number: "03",
        tabLabel: "Mindset & Ethics",
        title: "Mindset, Ethics & Starter Habits",
        lead:
          "Tools evolve every year, while engineering discipline, curiosity, and ethical judgment stay constant throughout a cybersecurity career.",
        layout: "mindset",
        principles: [
          {
            tag: "Ethics First",
            title: "Authorized Testing Only",
            detail: "Only scan, probe, or test systems you personally own or have explicit written permission to assess. Respect scope and responsible disclosure."
          },
          {
            tag: "Builder Lens",
            title: "Understand Both Sides",
            detail: "Pair every attack concept you study with its defensive fix—knowing why a patch works turns curiosity into real engineering skill."
          },
          {
            tag: "Consistency",
            title: "Small Weekly Labs Beat Cramming",
            detail: "One focused lab a week—reading an auth log, writing a firewall rule, or fixing an OWASP bug—compounds faster than passive video marathons."
          },
          {
            tag: "Communication",
            title: "Write Clearly for Humans",
            detail: "Security findings only reduce risk when developers and teams understand the impact and the exact steps to remediate."
          }
        ],
        starterResources: [
          "OverTheWire (Bandit)",
          "TryHackMe Pre-Security",
          "OWASP Top 10 & Juice Shop",
          "Wireshark Sample Captures",
          "Local Multi-VM Home Lab",
          "Python & Bash Log Scripting"
        ]
      }
    ]
  },

  contact: {
    heading: "Let’s connect.",
    subheading:
      "Open to entry-level cybersecurity internships, student research collaborations, and conversations with security engineers.",
    email: "your.email@university.edu",
    formAction: "", // Optional: e.g. Formspree endpoint. Leave empty to use built-in confirmation + mailto fallback.
    profiles: [
      {
        label: "GitHub",
        handle: "github.com/your-handle",
        url: "https://github.com/"
      },
      {
        label: "LinkedIn",
        handle: "linkedin.com/in/your-handle",
        url: "https://www.linkedin.com/"
      },
      {
        label: "TryHackMe",
        handle: "tryhackme.com/p/your-handle",
        url: "https://tryhackme.com/"
      }
    ]
  }
};

