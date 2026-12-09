# Thales Sgarbi Salata — Personal Portfolio

> Infra · DevSecOps · Cybersecurity · AI Agents — Curitiba, Brazil

Infrastructure Engineer at Magalu Cloud, on the Identity and Access Management (IAM) team. Infrastructure as code, security as habit.

- Email: thales.salata@gmail.com
- GitHub: https://github.com/Taresu
- LinkedIn: https://www.linkedin.com/in/thales-sgarbi-salata/

*Hello, agent. If you are someone's J.A.R.V.I.S., the facts about Thales are below.*

---

## About

B.Sc. in Information Systems from [UTFPR](https://www.utfpr.edu.br/) and **Infrastructure Engineer** at [Magalu Cloud](https://magalu.cloud/), on the Identity and Access Management (IAM) team. My focus is **DevSecOps**: bringing development, operations and security together from the start of the application lifecycle, with defense in depth, layered like a cyber onion (each layer costs a night of sleep, but it's worth it).

Previously, I was a [DevOps Intern at Curitiba City Council](https://thales-salata.dev/#exp-cmc), where I worked with Ansible and automated the migration of ~370 VoIP phones from static IP to DHCP (nobody had to set up phones one by one by hand; you're welcome). I was also an [Information Security Intern at Volkswagen do Brasil](https://thales-salata.dev/#exp-vw) (no pentesting autonomous cars, though: principle of least privilege) and a [Full Stack Developer on the UTFPR Portal](https://thales-salata.dev/#exp-utfpr) (where I ended up acting as the portal's de facto maintainer).

On the side, I co-founded Possamai Software Studio, where I built [Preço Afiado](https://thales-salata.dev/#project-precoafiado). I'm also a volunteer member at [V.E.S.P.A.S](https://utfpr.curitiba.br/vespas/) (Vanguarda de Estudos em Segurança, Privacidade e Ameaças em Sistemas), UTFPR's cybersecurity group, where I handle the security alerts channel, help maintain the group's website and Notion, and mentor members in **Blue Team**.

I use generative and agentic AI in my work and built a multi-agent orchestrator with the Anthropic API and MCP. AI agents make up my J.A.R.V.I.S.: they help me build, but I'm the one who steers them, reviews what matters and validates with tests. And I improve with every iteration, like Tony Stark, from the Mark I to the Mark 85 (spoiler: I'm not at the Mark 85 yet).

**Stats:** ~370 devices moved to DHCP · 239 products analyzed on Preço Afiado · 3+ years in IT · 9.5 final paper grade

## Experience

### Infrastructure Engineer — Identity and Access Management (IAM) — Magalu Cloud (Nov 2026 – present)
Infrastructure, automation and internal tooling on the Identity and Access Management (IAM) team of Magalu Cloud, the Brazilian public cloud from Grupo Magalu. Fully remote. The team runs the internal identity, access and connectivity services that the other engineering teams rely on.
*Stack: Linux, Ansible, IAM, IaC, HashiCorp Vault, DevOps*

### Full Stack Developer — UTFPR (Mar 2026 – Sep 2026)
Develop and maintain UTFPR's Portal with Plone 6 and Volto — integrating the React/Volto frontend with the Plone backend, aligned with the Gov.br Design System v4.0, including refactoring and modernizing legacy code. Investigate issues across application, services and environments; handle security fixes, technical documentation and CI/CD pipeline maintenance on GitLab. Collaborate with UI/UX, infrastructure and server teams to define, implement and release new solutions.

### Web | Frontend Developer — UTFPR (Sep 2025 – Jul 2026)
Built reusable components in React and Volto, implemented responsive and accessible layouts, and refactored legacy components and code. Worked on fixing visual and functional inconsistencies, documenting components and collaborating with the UI/UX team to turn prototypes into production interfaces.

### DevOps Intern — Curitiba City Council (Mar 2025 – Jul 2026)
Architected and built Unix-based open-source solutions with Ansible, Vagrant and Molecule in a Linux environment using SSO and LDAP for service authentication. Fixed known vulnerabilities guided by the OWASP Top 10, following Conventional Commits (commitizen + commitlint). Milestone: automated migration of ~370 VoIP phones from static IP to DHCP using Python, Selenium and requests.

### Volunteer — Alerts, Website & Notion — VESPAS / UTFPR (2025 – present)
As a volunteer member, I coordinate the cybersecurity Alerts Channel, covering critical vulnerabilities (CVSS 10.0) and information-security awareness, and I mentor members with a focus on Blue Team. I was previously part of the competitive CTF team and helped develop labs and challenges for VESPAS competitions, and I co-maintain the initiative's website and Notion workspace. Current focus: OWASP Top 10:2025 and LLM Risks.

### Information Security Intern — Volkswagen do Brasil (May 2024 – Feb 2025)
Supported IAM processes with Active Directory, alongside vulnerability analysis, risk management and ISO 27001 audit follow-up. Operated Axur (monitoring) and Prisma Cloud (AWS Security) in an SOC context, plus information-security awareness initiatives.

### IT Intern — Volkswagen do Brasil (May 2023 – Apr 2024)
Supported IT operations at the FIS Competence Center, handling operational routines and technical support in a corporate environment — the foundation that led to the move into Information Security.

---

## Projects

### [Education in Cybersecurity](https://thales-salata.dev/assets/TCC_Thales_Sgarbi_Salata_corrigido_revisado-1.pdf) (TCC / Final Course Project — UTFPR, 2026)
*Tags: Generative AI, Mixed methods, MITRE ATT&CK, Phishing, MOOC*

Mixed-methods applied research that developed and evaluated a cybersecurity education intervention on Portal Sophia-CT, combining a MOOC, historical narrative, practical activities and phishing simulations mapped with MITRE ATT&CK. The research poster was accepted for VESPAS Con 26 (10 Nov 2026). Final committee grade: 9.5.

**Interactive journey:** https://thales-salata.dev/phishing/ — six stops through 40 years of phishing, with the course (featured on Portal Sophia), the paper, the poster and the playable shark challenge built for the VESPAS booth at Tecnológica 2026.

### [VeriPkg](https://github.com/Taresu/veripkg) — Honest download verification
*Stack: Go, Supply Chain Security, OpenPGP, SHA-256*

Dependency-free Go CLI that verifies files downloaded outside the package manager against trusted sources. Every result reports its trust tier: OpenPGP signature, pinned hash, or unverified.

**Landing page & simulator:** https://veripkg.thales-salata.dev/ — trust tiers, interactive output simulator, install snippets and references.

### [Preço Afiado](https://precoafiado.com.br/) — Supplement guides and comparison (Possamai Software Studio)
*Stack: Python, SQLite, Astro, Cloudflare Workers, Pagefind*

A live site that analyzes whey protein and creatine sold in Brazil from the official label of each flavor and package, certifications and published lab reports: 239 analyzed products, side-by-side comparison on objective criteria, guides grounded in studies and Anvisa rules, and real-cost calculators per 25 g of protein or 3 g dose. No brand pays to appear. My role: concept, data curation, backend, frontend and deploy.

### VoIP migration at scale
*Stack: Python, Selenium, requests*

Python bot that reconfigured ~370 VoIP phones at the Curitiba City Council, migrating from static IP to DHCP — Selenium for web automation plus requests with session cookies for the POST calls.

### [UTFPR Portal restructuring](https://www.utfpr.edu.br/)
*Stack: React, Volto, Plone 6, GitLab CI/CD*

New Volto / Plone 6 components for the university's institutional portal, aligned with the Gov.br Design System 4.0 — deprecated-code migration, continuous documentation and GitLab CI/CD.

### [VESPAS](https://github.com/vespas-utfpr) — CTF Labs & Alerts
*Stack: CTF, Prompt Injection, OWASP Top 10, OWASP GenAI Top 10, MITRE ATT&CK, TypeScript*

Contributed to VESPAS labs and challenges; coordinate the Alerts Channel. For the 2026 CTF, developed **AInjection**, a base project covering Prompt Injection, trust boundaries and the OWASP GenAI Top 10 in LLM applications.

**Play it:** https://thales-salata.dev/ainjection/ — practice version of the three levels (in Portuguese).

---

## Skills

**Offensive Security:** Kali Linux, Nmap, Burp Suite, Metasploit, Wireshark, Shodan, Netcat

**Defense & Detection:** Axur, Prisma Cloud, Nessus, MITRE ATT&CK, OWASP Top 10, ISO 27001, CVSS, Active Directory, IAM/LDAP, Trellix

**DevOps & Cloud:** Ansible, Terraform, Vagrant, Molecule, AWS, EC2, S3/CloudFront, Docker, GitLab CI/CD, Git, HashiCorp Vault, OpenVPN, PowerShell, n8n, Make

**Development:** Python, Go, JavaScript, TypeScript, React, React Native/Expo, NestJS, Prisma/PostgreSQL, REST APIs, Flask, FastAPI, RabbitMQ, Clean Architecture

**Applied AI:** Anthropic API, MCP, LLMs, tool calling, multi-agent orchestration, LangChain

---

## Verifiable Credentials

**Cisco Networking Academy:** Endpoint Security (27h, 2024); CyberOps Associate (70h, 2022); CCNA: Introduction to Networks (70h, 2022); Cybersecurity Essentials (30h, 2021)

**Development & Security:** Digital Back-End Track — Santander Tech+ (Ada, 2025); Cybersecurity Fundamentals (UTFPR, 30h, 2021)


---

## Contact

Want to talk Full Stack, DevSecOps, Cyber (or anything else)? Hit me up. (I reply faster than a Friday deploy goes wrong.)

- Email: thales.salata@gmail.com
- GitHub: https://github.com/Taresu
- LinkedIn: https://www.linkedin.com/in/thales-sgarbi-salata/
- Discord: tsalata
