# Thales Sgarbi Salata

**Infra · DevSecOps · Cybersecurity · AI Agents**<br>
Curitiba, Brazil

Infrastructure Engineer at Magalu Cloud, on the Identity and Access Management (IAM) team. Infrastructure as code, security as habit.

[Portfolio](https://thales-salata.dev/) · [GitHub](https://github.com/Taresu) · [LinkedIn](https://www.linkedin.com/in/thales-sgarbi-salata/) · [Email](mailto:thales.salata@gmail.com)

## Profile

B.Sc. in Information Systems from [UTFPR](https://www.utfpr.edu.br/) and **Infrastructure Engineer** at [Magalu Cloud](https://magalu.cloud/), on the Identity and Access Management (IAM) team. My focus is **DevSecOps**: bringing development, operations and security together from the start of the application lifecycle, with defense in depth, layered like a cyber onion (each layer costs a night of sleep, but it's worth it).

Previously, I was a [DevOps Intern at Curitiba City Council](https://thales-salata.dev/#exp-cmc), where I worked with Ansible and automated the migration of ~370 VoIP phones from static IP to DHCP (nobody had to set up phones one by one by hand; you're welcome). I was also an [Information Security Intern at Volkswagen do Brasil](https://thales-salata.dev/#exp-vw) (no pentesting autonomous cars, though: principle of least privilege) and a [Full Stack Developer on the UTFPR Portal](https://thales-salata.dev/#exp-utfpr) (where I ended up acting as the portal's de facto maintainer).

On the side, I co-founded Possamai Software Studio, where I built [Preço Afiado](https://thales-salata.dev/#project-precoafiado). I'm also a volunteer member at [V.E.S.P.A.S](https://utfpr.curitiba.br/vespas/) (Vanguarda de Estudos em Segurança, Privacidade e Ameaças em Sistemas), UTFPR's cybersecurity group, where I handle the security alerts channel, help maintain the group's website and Notion, and mentor members in **Blue Team**.

## Selected work

### Academic & outreach

#### The evolution of phishing (`OER · CC BY 4.0`)

A cybersecurity education intervention on Portal Sophia-CT. A short course with historical storytelling, hands-on activities and phishing simulations mapped to MITRE ATT&CK — 9.5 committee grade and a poster accepted at VESPAS' Con 26.

[Travel through phishing time](https://thales-salata.dev/phishing/) · [Read research (PDF)](https://thales-salata.dev/assets/TCC_Thales_Sgarbi_Salata_corrigido_revisado-1.pdf)

#### Anti-Phishing Challenge (`Open source · MIT`)

*(Watch out, the ~~shark~~ phishing will get you)*

An interactive game with five rounds where you tell the legitimate link from the fake one — covering typosquatting, suspicious subdomains, misleading parameters and masked links, with an instant explanation of each technique. Built for the VESPAS booth at Tecnológica 2026.

[Play Anti-Phishing Challenge](https://thales-salata.dev/phishing/desafio/)

#### AInjection (`Playable online`)

Prompt injection CTF built for VESPAS CTF 2026 in the theme of Vila do Chaves. Levels starring MadrugaBot test system prompt leaks, role-playing overrides and trust boundaries from the OWASP GenAI Top 10, with a practice version playable online.

[Play AInjection](https://thales-salata.dev/ainjection/) · [View showcase entry](https://thales-salata.dev/#project-ainjection)

### Personal

#### VagaXcore (`Open source · MIT`)

Free, no-login, local-first job aggregator for Brazil that gathers public postings, strips hidden text and prompt-injection attempts, scores resume Fit (`0–100`) with transparent, deterministic criteria, flags scope creep and out-of-level listings, and includes a local Kanban board (`v1.0.0`).

[Open site & download](https://vagaxcore.thales-salata.dev/) · [Code on GitHub](https://github.com/Taresu/vagaxcore)

#### VeriPkg (`Open source · MIT`)

Verifies installers downloaded outside the package manager (`curl | bash`, `.deb`, binaries). Checks them against trusted sources — OpenPGP signatures or pinned SHA-256 hashes — with no runtime dependencies, enforces minimum trust tiers and reports why each check passed or failed. Includes an interactive WASM playground on its page.

[Open page & simulator](https://veripkg.thales-salata.dev/) · [Code on GitHub](https://github.com/Taresu/veripkg)

#### Guide2Achieve (`Open source · MIT`)

Every Steam achievement becomes a PlayStation-style floating trophy on top of your game. Reads Steam state files with no game injection, classifies rarity into Bronze, Silver, Gold or Platinum, and provides a configuration panel and 3D Trophy Room. Runs on Linux with X11 and Windows (not yet on Wayland; v0.2.0 pre-release).

[See it on GitHub](https://github.com/Taresu/Guide2Achieve)

### For organizations

#### Preço Afiado (`Public site`)

Independent, sourced guides and analyses of whey protein and creatine, built at Possamai Software Studio. Uses data only from the label or official sources — no brand pays to appear — with lab-report status, side-by-side comparison and a real-cost calculator (239 products analyzed).

[Visit Preço Afiado](https://precoafiado.com.br/)

#### UTFPR Portal components (`Public site`)

Components and ongoing maintenance I built for the university's institutional portal, as a student developer on the ASport team that runs it. Dynamic, responsive Volto / Plone 6 blocks on the Gov.br Design System (UTFPR em Números, Grid Buttons and the Form editor), deprecated-code migration and GitLab CI/CD pipelines; I served as a day-to-day portal maintainer.

[Visit the portal](https://www.utfpr.edu.br/)

#### VoIP migration (`Internal`)

Mapping and automated migration of the Curitiba City Council's Fanvil VoIP phones from static IP to DHCP. I inventoried the devices (IPs, owners) with ping checks, read Fanvil manuals and the Chinese web-UI source to work around default locks, built a Python web-scraping bot (Selenium login plus session cookies in requests) and rolled it out in phased batches before scaling to ~370 VoIP phones in production.

[View showcase entry](https://thales-salata.dev/#project-voip)

## Capabilities

- **Development:** React, TypeScript, React Native, Expo, NestJS, Plone, Volto, Python, Go, PostgreSQL, Prisma
- **DevSecOps:** GitLab CI/CD, Git, Docker, Ansible, Vagrant, Molecule, AWS S3/CloudFront
- **Offensive security:** CTF, penetration testing, phishing simulation, OWASP Top 10, MITRE ATT&CK, LLM risks
- **Defense and detection:** IAM, Active Directory, SOC operations, vulnerability management, Axur, Prisma Cloud, ISO 27001
- **AI-assisted engineering:** Anthropic API, MCP, multi-agent orchestration, generative AI tooling

## Public resources

- [TCC / final paper](https://thales-salata.dev/assets/TCC_Thales_Sgarbi_Salata_corrigido_revisado-1.pdf)
- [Machine-readable portfolio](https://thales-salata.dev/index.md)

The linked documents are intentionally public portfolio material. Local screenshots, tool sessions, plans, installers, environments, and keys are excluded from the repository and deployment.

## Run locally

Requires Node.js.

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
npm run verify:static
npm run test:security
npm run test:seo
npm run test:hygiene
npm run test:hooks
```

To capture reference screenshots while the server is running:

```bash
npm run screenshot -- http://localhost:3000 portfolio
```

## Deploy

The site is a zero-build static portfolio with a Cloudflare Worker for response headers and Markdown content negotiation. `wrangler.toml` points Cloudflare at the repository root, while `.assetsignore` publishes only the website assets and discovery files.

```bash
npm run build:pages
npm run deploy:cloudflare
```

## Repository map

```text
index.html       Portfolio interface, styles, translations, and browser logic
index.md         Machine-readable portfolio profile
assets/          Published documents, media, logos, icons, and vendor assets
worker.js        Cloudflare response headers and Markdown negotiation
serve.mjs        Loopback development server
test/            Security, SEO, hook, and repository-hygiene tests
wrangler.toml    Cloudflare deployment configuration
package.json     Development commands and tooling
```

## Contributors

Designed, directed and reviewed by **Thales Sgarbi Salata** ([@Taresu](https://github.com/Taresu)), who coordinated AI coding agents in parallel, each with its own share of the work:

- **[Claude Code](https://claude.com/claude-code)** (Anthropic)
- **[Codex](https://openai.com/codex/)** (OpenAI)
- **[Google Antigravity](https://antigravity.google/)** (Google)

Every change was reviewed and validated with the test suites before shipping.

## License

Code in this repository is released under the [MIT License](LICENSE). Educational content of the phishing journey (`phishing/`) and the questions of the shark challenge are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
