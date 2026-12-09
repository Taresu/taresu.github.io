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

### Education against phishing

From research to the public: my final paper (9.5) produced a phishing MOOC told as history, now featured on Portal Sophia, a poster accepted for VESPAS' Con 26, and a phishing challenge I built for the VESPAS booth at Tecnológica 2026.

[Take the time-travel journey](https://thales-salata.dev/phishing/) · [Play the shark challenge](https://thales-salata.dev/phishing/desafio/)

### UTFPR Portal

React and Volto interfaces integrated with Plone 6, aligned with the Gov.br Design System and supported by GitLab CI/CD.

[Visit UTFPR](https://www.utfpr.edu.br/)

### Preço Afiado

Supplement guides and comparison built at Possamai Software Studio: whey protein and creatine analyzed from official labels, certifications and published lab reports, with real-cost calculators per 25 g of protein or 3 g dose, on an Astro site with Cloudflare Workers.

[Visit Preço Afiado](https://precoafiado.com.br/)

### VeriPkg

A dependency-free Go CLI for honest verification of downloaded packages using OpenPGP signatures, pinned hashes, and explicit trust levels.

[Visit landing page](https://veripkg.thales-salata.dev/) · [View repository](https://github.com/Taresu/veripkg)

### VESPAS

Cybersecurity alerts, CTF labs, and security research through UTFPR’s VESPAS extension program. I coordinate the Alerts Channel and mentor members in Blue Team. For the 2026 CTF I built AInjection, a prompt injection challenge for LLM applications.

[Play AInjection](https://thales-salata.dev/ainjection/) · [View organization](https://github.com/vespas-utfpr)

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

## License

The project is released under the [MIT License](LICENSE).
