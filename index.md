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

### Academic & outreach

#### [The evolution of phishing](https://thales-salata.dev/phishing/) (Final paper · MOOC · UTFPR, 2026 · OER · CC BY 4.0)
*Tags: Phishing, MOOC, MITRE ATT&CK, Generative AI, Mixed methods*

A cybersecurity education intervention on Portal Sophia-CT. A short course with historical storytelling, hands-on activities and phishing simulations mapped to MITRE ATT&CK. The research poster was accepted at VESPAS' Con 26 (10 Nov 2026). Final committee grade: 9.5.

**Links:** [Interactive journey](https://thales-salata.dev/phishing/) · [Research PDF](https://thales-salata.dev/assets/TCC_Thales_Sgarbi_Salata_corrigido_revisado-1.pdf) · [Short course (Sophia-CT login)](https://sophia.ct.utfpr.edu.br/course/view.php?id=118)

#### [Anti-Phishing Challenge](https://thales-salata.dev/phishing/desafio/) (Game · VESPAS · Open source · MIT)
*Tags: Phishing, Typosquatting, JavaScript*

*(Watch out, the ~~shark~~ phishing will get you)*

An interactive game with five rounds where you tell the legitimate link from the fake one — covering typosquatting, suspicious subdomains, misleading parameters and masked links, with an instant explanation of each technique. Built for the VESPAS booth at Tecnológica 2026, the UTFPR course fair.

**Play it:** https://thales-salata.dev/phishing/desafio/

#### [AInjection](https://thales-salata.dev/ainjection/) (CTF · VESPAS · Playable online)
*Tags: CTF, Prompt Injection, OWASP Top 10, OWASP GenAI Top 10, Trust Boundaries, MITRE ATT&CK, TypeScript, GitHub*

Prompt injection CTF built for VESPAS CTF 2026 (UTFPR) in the theme of Vila do Chaves. Levels starring MadrugaBot test system prompt leaks, role-playing overrides and trust boundaries from the OWASP GenAI Top 10, with a practice version you can play online.

**Showcase & play:** https://thales-salata.dev/#project-ainjection · https://thales-salata.dev/ainjection/

### Personal

#### [VagaXcore](https://vagaxcore.thales-salata.dev/) (Python · Local-First · Open source · MIT)
*Tags: Python, Flask, Docker, GitHub*

Free, no-login, local-first job aggregator for Brazil that gathers public postings (Gupy, Sólides, Quickin, public LinkedIn and more), strips hidden text and prompt-injection attempts, computes a transparent, deterministic Fit score (`0–100`, transparent criteria), flags scope creep and out-of-level listings, and tracks applications in a local Kanban board (`v1.0.0`).

**Landing page & download:** https://vagaxcore.thales-salata.dev/ · **Repository:** https://github.com/Taresu/vagaxcore

#### [VeriPkg](https://veripkg.thales-salata.dev/) (Go · CLI · Open source · MIT)
*Tags: Go, Supply Chain Security, OpenPGP, SHA-256*

Verifies installers downloaded outside the package manager (`curl | bash`, `.deb`, binaries). Checks them against trusted sources — OpenPGP signatures or pinned SHA-256 hashes — with no runtime dependencies, enforces minimum trust tiers and reports why each check passed or failed. Includes an interactive WASM playground on its page.

**Landing page & simulator:** https://veripkg.thales-salata.dev/ · **Repository:** https://github.com/Taresu/veripkg

#### [Guide2Achieve](https://github.com/Taresu/Guide2Achieve) (Python · Linux & Windows · Open source · MIT)
*Tags: Python, Linux, X11, Windows*

Every Steam achievement becomes a PlayStation-style floating trophy on top of your game. Reads Steam state files with no game injection, classifies rarity into Bronze, Silver, Gold or Platinum, and provides a configuration panel and 3D Trophy Room. Runs on Linux with X11 and Windows (not yet on Wayland; v0.2.0 pre-release).

**Repository:** https://github.com/Taresu/Guide2Achieve

### For organizations

#### [Preço Afiado](https://precoafiado.com.br/) (Possamai Software Studio · Public site)
*Tags: Python, SQLite, Astro, Cloudflare Workers, Pagefind*

Independent, sourced guides and analyses of whey protein and creatine. Uses data only from the label or official sources — no brand pays to appear — with lab-report status, side-by-side comparison and a real-cost calculator (239 products analyzed). My role: concept, data curation, backend, frontend and deploy.

**Site:** https://precoafiado.com.br/

#### [UTFPR Portal components](https://www.utfpr.edu.br/) (Volto · Plone 6 · Public site)
*Tags: Volto, Plone 6, React, GitLab*

Components and ongoing maintenance I built for the university's institutional portal, as a student developer on the ASport team that runs it: Dynamic, responsive Volto / Plone 6 blocks on the Gov.br Design System (UTFPR em Números, Grid Buttons and the Form editor), deprecated-code migration and GitLab CI/CD pipelines. I served as a day-to-day portal maintainer, evolving shared modules without disrupting operations.

**Portal:** https://www.utfpr.edu.br/ · **Showcase:** https://thales-salata.dev/#project-portal

#### [VoIP migration](https://thales-salata.dev/#project-voip) (Curitiba City Council · Internal)
*Tags: Python, Selenium, Web Scraping, Fanvil, GitHub*

Mapping and automated migration of the Council's Fanvil VoIP phones from static IP to DHCP: device inventory (IPs, owners) with ping checks, Fanvil manuals and Chinese web-UI source read to work around default locks, a Python web-scraping bot (Selenium login plus session cookies in requests), and phased batch tests before scaling to ~370 VoIP phones in production.

**Showcase:** https://thales-salata.dev/#project-voip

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
