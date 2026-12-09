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

#### Phishing through time (`OER · CC BY 4.0`)

A cybersecurity education intervention on Portal Sophia-CT. A short course with historical storytelling, hands-on activities and phishing simulations mapped to MITRE ATT&CK — 9.5 committee grade and a poster accepted at VESPAS' Con 26.

[Travel through phishing time](https://thales-salata.dev/phishing/) · [Read research (PDF)](https://thales-salata.dev/assets/TCC_Thales_Sgarbi_Salata_corrigido_revisado-1.pdf)

#### Shark challenge (`Open source · MIT`)

A game with five pairs of links where you spot the fake one. From typosquatting to masked links, every round explains the technique behind it. Built for the VESPAS booth at Tecnológica 2026.

[Play the shark challenge](https://thales-salata.dev/phishing/desafio/)

#### AInjection (`Playable online`)

A CTF challenge on prompt injection in LLM applications. Levels with an AI assistant, exploring trust boundaries and the OWASP GenAI Top 10, built for the VESPAS 2026 CTF, with a practice version playable online.

[Play AInjection](https://thales-salata.dev/ainjection/) · [View showcase entry](https://thales-salata.dev/#project-ainjection)

### Personal

#### Guide2Achieve (`Open source · MIT`)

Every Steam achievement becomes a trophy, on top of the game. Reads the files Steam writes, without injecting code into games; global rarity decides bronze, silver or gold. Runs on Linux with X11 (not yet on Wayland or Windows; v0.2.0 pre-release).

[See it on GitHub](https://github.com/Taresu/Guide2Achieve)

#### VeriPkg (`Open source · MIT`)

Verifies files downloaded outside the package manager. Checks them against trusted sources — an OpenPGP signature or a pinned hash — with no runtime dependencies, and reports the trust tier each check actually proved.

[Open page & simulator](https://veripkg.thales-salata.dev/) · [Code on GitHub](https://github.com/Taresu/veripkg)

### For organizations

#### Preço Afiado (`Public site`)

Independent, sourced guides and analyses of whey protein and creatine, built at Possamai Software Studio. Uses data only from the label or official sources, with lab-report status, side-by-side comparison and a real-cost calculator — live, with 239 products analyzed.

[Visit Preço Afiado](https://precoafiado.com.br/)

#### UTFPR Portal (`Public site`)

Restructuring of the university's institutional portal. Built Volto / Plone 6 components on the Gov.br Design System, migrated deprecated code and maintained GitLab CI/CD.

[Visit the portal](https://www.utfpr.edu.br/)

#### VoIP migration (`Internal`)

Automating the migration of the Curitiba City Council's VoIP phones. A Python web-scraping bot using Selenium, and requests with session cookies, migrated ~370 VoIP phones from static IP to DHCP.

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

## License

Code in this repository is released under the [MIT License](LICENSE). Educational content of the phishing journey (`phishing/`) and the questions of the shark challenge are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
