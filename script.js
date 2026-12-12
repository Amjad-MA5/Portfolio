const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const languageToggle = document.querySelector(".language-toggle");
const prefersMotion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const germanTranslations = {
  "Muhammed Amjad — AI & Software Engineer": "Muhammed Amjad — KI- & Softwareentwickler",
  "Muhammed Amjad Abdushakkoor — AI & software engineer in Darmstadt. LLM agents, RAG and knowledge graphs in production at ABB; M.Sc. AI & Machine Learning, TU Darmstadt. Available full-time from April 2027.": "Muhammed Amjad Abdushakkoor — KI- und Softwareentwickler in Darmstadt. LLM-Agenten, RAG und Wissensgraphen im Produktiveinsatz bei ABB; M.Sc. KI und Machine Learning, TU Darmstadt. Ab April 2027 in Vollzeit verfügbar.",
  "I turn research-grade AI into products people actually use. Agentic LLM systems, RAG, knowledge graphs and full-stack product engineering.": "Ich mache aus KI aus der Forschung Produkte, die Menschen wirklich nutzen. Agentische LLM-Systeme, RAG, Wissensgraphen und Full-Stack-Produktentwicklung.",
  "Skip to content": "Zum Inhalt springen",
  "Main navigation": "Hauptnavigation",
  "Amjad Abdushakkoor, home": "Amjad Abdushakkoor, Startseite",
  "Switch language to German": "Sprache auf Deutsch umstellen",
  "Switch language to English": "Sprache auf Englisch umstellen",
  "Toggle navigation": "Navigation öffnen oder schließen",
  "Expertise": "Kompetenzen",
  "Work": "Projekte",
  "About": "Über mich",
  "Resume": "Lebenslauf",
  "Let’s talk": "Lass uns sprechen",
  "Available full-time from April 2027 for AI & software engineering roles": "Ab April 2027 in Vollzeit verfügbar – für Stellen in KI und Softwareentwicklung",
  "Making": "KI, die",
  "intelligence": "Menschen",
  "useful.": "begeistert.",
  "human.": "menschlich.",
  "simple.": "einfach.",
  "grounded.": "fundiert.",
  "I’m Muhammed Amjad, an AI & software engineer who turns research-grade AI into products people actually use. I recently completed my Master’s thesis at": "Ich bin Muhammed Amjad, KI- und Softwareentwickler. Ich mache aus KI aus der Forschung Produkte, die Menschen wirklich nutzen. Kürzlich habe ich meine Masterarbeit bei",
  ", where I built agentic LLM systems grounded in knowledge graphs. I’ve since returned to extend its product-passport framework and run it on Microsoft Azure.": " abgeschlossen. Dort habe ich agentische LLM-Systeme auf Basis von Wissensgraphen entwickelt. Inzwischen bin ich zurück, erweitere das Produktpass-Framework und betreibe es auf Microsoft Azure.",
  "See my work": "Meine Projekte",
  "Download CV": "Lebenslauf herunterladen",
  "Quick facts": "Auf einen Blick",
  "Based in": "Standort",
  "Darmstadt, Germany": "Darmstadt, Deutschland",
  "Degree": "Abschluss",
  "M.Sc. AI & ML, TU Darmstadt": "M.Sc. KI & ML, TU Darmstadt",
  "Languages": "Sprachen",
  "English (C2) · German (B1)": "Englisch (C2) · Deutsch (B1)",
  "Abstract illustration of connected ideas": "Abstrakte Illustration vernetzter Ideen",
  "RESEARCH → REALITY": "VON DER FORSCHUNG IN DIE PRAXIS",
  "CURIOUS BY DESIGN": "NEUGIER ALS ANTRIEB",
  "AI systems": "KI-Systeme",
  "People-first": "Der Mensch im Fokus",
  "products": "Produkte",
  "SCROLL TO EXPLORE": "SCROLLEN ZUM ENTDECKEN",
  "Highlights": "Highlights",
  "3 roles in industrial AI since 2025": "3 Stationen im Bereich industrielle KI seit 2025",
  "1st place at hackathons in 2026": "1. Platz bei Hackathons 2026",
  "TEDx registrations, via a site I led": "TEDx-Anmeldungen über eine von mir geleitete Website",
  "Members in a community I founded": "Mitglieder in einer von mir gegründeten Community",
  "WHAT I BRING": "WAS I EINBRINGE",
  "Three things": "Drei Dinge,",
  "I do well.": "die ich gut kann.",
  "Where I can add value to your team from day one, and where I’ve already done it.": "So kann ich dein Team vom ersten Tag an unterstützen – und habe es bereits getan.",
  "LLM systems that stay grounded": "LLM-Systeme mit fundierter Basis",
  "Agentic orchestration, retrieval-augmented generation and knowledge graphs that give answers you can trace back to real data.": "Agentische Orchestrierung, Retrieval-Augmented Generation und Wissensgraphen liefern Antworten, die sich auf echte Daten zurückführen lassen.",
  "Orchestrator-based agentic framework at ABB": "Agentisches Framework mit Orchestrator bei ABB",
  "Neo4j knowledge graph for an LLM-enhanced AAS": "Neo4j-Wissensgraph für eine LLM-erweiterte AAS",
  "Natural-language → G-code machine control": "Maschinensteuerung per natürlicher Sprache und G-Code",
  "Products people actually use": "Produkte, die Menschen wirklich nutzen",
  "Full-stack engineering with a designer’s eye, from the first Figma frame to an interface a team relies on every day.": "Full-Stack-Entwicklung mit Designblick – vom ersten Figma-Entwurf bis zu einer Oberfläche, auf die sich Teams täglich verlassen.",
  "Product-passport framework on Azure, used by ABB’s automation team": "Produktpass-Framework auf Azure, genutzt vom ABB-Automatisierungsteam",
  "TEDx website that drove 250 registrations": "TEDx-Website mit 250 Anmeldungen",
  "Open-source privacy extension for Chrome & Firefox": "Open-Source-Datenschutz-Erweiterung für Chrome & Firefox",
  "Research that ships": "Forschung, die in die Praxis kommt",
  "Comfortable reading the paper, running the experiment and then making it fast, stable and useful in practice.": "Ich lese Fachpublikationen, führe Experimente durch und mache die Ergebnisse schnell, stabil und praktisch nutzbar.",
  "Faster long-form video moment retrieval": "Schnellere Moment-Suche in langen Videos",
  "Federated learning for IoT health & power systems": "Federiertes Lernen für IoT, Gesundheit und Energiesysteme",
  "SELECTED WORK": "AUSGEWÄHLTE PROJEKTE",
  "Ideas, put": "Ideen, die",
  "into motion.": "Wirklichkeit werden.",
  "Applied AI, research and products built for people. Open any project for the full story.": "Angewandte KI, Forschung und Produkte für Menschen. Öffne ein Projekt für die ganze Geschichte.",
  "Filter projects": "Projekte filtern",
  "All work": "Alle Projekte",
  "AI & research": "KI & Forschung",
  "Products": "Produkte",
  "Which drives need maintenance this month?": "Welche Antriebe müssen diesen Monat gewartet werden?",
  "ORCHESTRATOR": "ORCHESTRATOR",
  "plans · routes · aggregates": "plant · leitet weiter · fasst zusammen",
  "Documents": "Dokumente",
  "GROUNDED ANSWER": "FUNDIERTE ANTWORT",
  "3 sources cited": "3 Quellen zitiert",
  "ABB / THESIS": "ABB / MASTERARBEIT",
  "AGENTIC AI · MASTER’S THESIS · COMPLETED": "AGENTISCHE KI · MASTERARBEIT · ABGESCHLOSSEN",
  "Grounded answers for industrial assets": "Fundierte Antworten zu Industrieanlagen",
  "An orchestrator-based agentic framework that links multiple data sources, backed by a Neo4j knowledge graph, to give grounded, aggregated answers inside an LLM-enhanced Asset Administration Shell.": "Ein agentisches Framework mit Orchestrator verknüpft mehrere Datenquellen und nutzt einen Neo4j-Wissensgraphen, um fundierte, zusammengeführte Antworten in einer LLM-erweiterten Asset Administration Shell bereitzustellen.",
  "Read case study": "Fallstudie ansehen",
  "LONG-FORM VIDEO": "LANGFORMAT-VIDEO",
  "BRANCH 01": "ZWEIG 01",
  "BRANCH 02": "ZWEIG 02",
  "BRANCH 03": "ZWEIG 03",
  "VIDEO UNDERSTANDING · EFFICIENT INFERENCE": "VIDEOANALYSE · EFFIZIENTE INFERENZ",
  "Making long-form video moment retrieval faster and more stable by combining parallel scaling, training-free prompting and speculative decoding.": "Schnellere und stabilere Moment-Suche in langen Videos durch die Kombination aus parallelem Scaling, Prompting ohne Training und Speculative Decoding.",
  "How can I help?": "Wie kann ich helfen?",
  "Meet Norra, your smart receptionist": "Lerne Norra kennen – deine smarte Empfangsassistentin",
  "A bilingual robot app for check-in, appointments, deliveries and wayfinding, backed by Microsoft 365 calendar and email.": "Eine zweisprachige Roboter-App für Empfang, Termine, Lieferungen und Wegweisung – mit Microsoft-365-Kalender und E-Mail.",
  "PRODUCT PASSPORT": "DIGITALER PRODUKTPASS",
  "Built for a": "Für einen",
  "better lifecycle.": "nachhaltigeren Lebenszyklus.",
  "CIRCULARITY SCORE": "KREISLAUFWERT",
  "Materials": "Materialien",
  "Impact": "Auswirkung",
  "Repair": "Reparatur",
  "A clearer view of a product’s life": "Ein klarer Blick auf den Produktlebenszyklus",
  "The digital framework behind an Asset Administration Shell product passport, deployed on Microsoft Azure, used by ABB’s automation team and still growing.": "Das digitale Framework hinter einem Produktpass auf Basis der Asset Administration Shell – auf Microsoft Azure bereitgestellt, vom ABB-Automatisierungsteam genutzt und in stetiger Weiterentwicklung.",
  "INDUSTRIAL ASSISTANT": "INDUSTRIEASSISTENT",
  "Prepare a 20mm aluminum plate": "Eine 20-mm-Aluminiumplatte vorbereiten",
  "Here’s a safe starting point.": "Hier ist ein sicherer Ausgangspunkt.",
  "TOOLPATH": "WERKZEUGPFAD",
  "◉  PREVIEW READY": "◉  VORSCHAU BEREIT",
  "Talk to the machine": "Sprich mit der Maschine",
  "An LLM-based assistant for an industrial machine’s HMI: natural-language control through generated G-code, plus retrieval of machine information.": "Ein LLM-basierter Assistent für die Bedienoberfläche einer Industriemaschine: Steuerung in natürlicher Sprache über generierten G-Code sowie Abruf von Maschineninformationen.",
  "SPRING SEMESTER": "SOMMERSEMESTER",
  "MON": "MO",
  "TUE": "DI",
  "WED": "MI",
  "THU": "DO",
  "FRI": "FR",
  "Seat open in CMPS 405": "Platz in CMPS 405 frei",
  "A calmer way to plan a semester": "Entspannter durchs Semester",
  "A course registration and study-planning tool with streamlined scheduling, real-time alerts and course & instructor reviews.": "Ein Tool zur Kursanmeldung und Studienplanung mit einfacher Terminplanung, Echtzeit-Benachrichtigungen sowie Bewertungen von Kursen und Lehrenden.",
  "Learning together, keeping data private": "Gemeinsam lernen, Daten schützen",
  "Federated learning for arrhythmia detection in IoT devices and for small-signal stability analysis in power systems.": "Federiertes Lernen zur Erkennung von Herzrhythmusstörungen auf IoT-Geräten und zur Kleinsignal-Stabilitätsanalyse in Energiesystemen.",
  "More code on": "Mehr Code auf",
  "ask me about any of these": "oder frag mich nach einem dieser Projekte",
  "Things I work on": "Woran ich arbeite",
  "Applied AI": "Angewandte KI",
  "LLM agents": "LLM-Agenten",
  "Knowledge graphs": "Wissensgraphen",
  "Video understanding": "Videoanalyse",
  "Federated learning": "Federiertes Lernen",
  "Human–machine interaction": "Mensch-Maschine-Interaktion",
  "Product design": "Produktdesign",
  "BUILT AROUND PEOPLE · CURIOUS BY DESIGN ·": "MENSCHEN IM FOKUS · NEUGIER ALS ANTRIEB ·",
  "A LITTLE ABOUT ME": "EIN WENIG ÜBER MICH",
  "Curious about": "Neugierig auf",
  "in-between.": "das Dazwischen.",
  "The space between a promising idea and something people can actually use? That’s where I like to work.": "Der Raum zwischen einer vielversprechenden Idee und etwas, das Menschen wirklich nutzen können? Genau dort arbeite ich gern.",
  "My work spans AI research, full-stack product development and industrial technology. I’m in the final stretch of my Master’s in Artificial Intelligence and Machine Learning at TU Darmstadt, with my thesis at ABB on next-generation industrial AI already complete.": "Meine Arbeit verbindet KI-Forschung, Full-Stack-Produktentwicklung und Industrietechnologie. Ich bin auf der Zielgeraden meines Masters in Artificial Intelligence and Machine Learning an der TU Darmstadt – meine Masterarbeit bei ABB zu industrieller KI der nächsten Generation ist bereits abgeschlossen.",
  "Beyond the code, I love bringing people together. I founded a writers’ community of around 300 members at university, and I led IT and operations for TEDxTUDarmstadt.": "Neben dem Programmieren bringe ich gern Menschen zusammen. An der Universität habe ich eine Schreib-Community mit rund 300 Mitgliedern gegründet und IT und Betrieb für TEDxTUDarmstadt geleitet.",
  "Grounded": "Fundiert",
  "If an AI answer can’t be traced, it isn’t done.": "Eine KI-Antwort ist erst fertig, wenn sie nachvollziehbar ist.",
  "Human-first": "Der Mensch zuerst",
  "The best interface is the one nobody has to learn.": "Die beste Oberfläche ist die, die niemand erst lernen muss.",
  "Collaborative": "Teamorientiert",
  "Cross-functional by habit: research, design, ops.": "Abteilungsübergreifende Zusammenarbeit: Forschung, Design und Betrieb.",
  "THE PATH SO FAR": "MEIN BISHERIGER WEG",
  "Experience": "Berufserfahrung",
  "with intention.": "mit Wirkung.",
  "Different teams, big questions and a common thread: making technology work better for people.": "Unterschiedliche Teams, große Fragen und ein roter Faden: Technologie soll Menschen besser unterstützen.",
  "Thesis Student Worker": "Masterand",
  "Completed my Master’s thesis: built an orchestrator-based agentic framework that links multiple data sources for grounded, aggregated answers, and designed the Neo4j knowledge graph behind it, served through a Python FastAPI backend. Part of an LLM-enhanced Asset Administration Shell, developed with Azure DevOps.": "Meine Masterarbeit ist abgeschlossen: Ich habe ein agentisches Framework mit Orchestrator entwickelt, das mehrere Datenquellen für fundierte, zusammengeführte Antworten verknüpft, und den zugrunde liegenden Neo4j-Wissensgraphen entworfen, bereitgestellt über ein Python-FastAPI-Backend. Teil einer LLM-erweiterten Asset Administration Shell, entwickelt mit Azure DevOps.",
  "Student Assistant · Software Engineer": "Studentische Hilfskraft · Softwareentwickler",
  "Back on the product-passport framework after my thesis, adding new features for ABB’s automation team and industrial design experts. I deploy and maintain it on Microsoft Azure (App Service, Storage Account, Azure OpenAI) with FastAPI and TypeScript, integrating different data sources.": "Nach meiner Masterarbeit arbeite ich wieder am Produktpass-Framework und erweitere es um neue Funktionen für das ABB-Automatisierungsteam und Fachleute aus dem Industriedesign. Ich stelle die Anwendung auf Microsoft Azure (App Service, Storage Account, Azure OpenAI) mit FastAPI und TypeScript bereit, betreue sie und binde verschiedene Datenquellen an.",
  "Designed, built and deployed the digital framework for an AAS-based product passport on Microsoft Azure, supporting sustainable machine development; now used by ABB’s automation team. Worked across teams to align interaction design with Industry 4.0 and sustainability standards.": "Ich habe das digitale Framework eines AAS-basierten Produktpasses für eine nachhaltige Maschinenentwicklung entworfen, umgesetzt und auf Microsoft Azure bereitgestellt. Es wird heute vom ABB-Automatisierungsteam genutzt. Teamübergreifend habe ich die Bedienung an Industrie-4.0- und Nachhaltigkeitsstandards ausgerichtet.",
  "HIWI · LLM Development": "Studentische Hilfskraft · LLM-Entwicklung",
  "Developed an LLM-based assistant for an industrial machine’s HMI, enabling natural-language control through generated G-code and retrieval of machine information for end users.": "Ich habe einen LLM-basierten Assistenten für die Bedienoberfläche einer Industriemaschine entwickelt. Er ermöglicht die Steuerung in natürlicher Sprache über generierten G-Code und den Abruf von Maschineninformationen.",
  "IT & Operations Team Lead": "Teamleitung IT & Betrieb",
  "Led the website redesign, which drove 250 registrations for the November 2025 event, and ran IT operations from system administration to on-site event tech.": "Ich leitete die Neugestaltung der Website, über die sich 250 Personen für die Veranstaltung im November 2025 anmeldeten, und verantwortete den IT-Betrieb – von der Systemadministration bis zur Veranstaltungstechnik.",
  "Research Assistant": "Wissenschaftliche Hilfskraft",
  "Built a mobile and web HMI for a smart converter using Firebase Realtime Database and MQTT, and contributed to research papers on AI, ML and federated learning.": "Ich entwickelte eine mobile und webbasierte Bedienoberfläche für einen intelligenten Umrichter mit Firebase Realtime Database und MQTT und wirkte an Forschungsarbeiten zu KI, Machine Learning und föderiertem Lernen mit.",
  "Earlier experience & community": "Frühere Erfahrung & Community",
  "Full Stack Developer": "Full-Stack-Entwickler",
  "SkillUp · Built the React Native mobile app and React web app for an online course platform, enabling instructors to publish and manage their own courses.": "SkillUp · Entwicklung der React-Native-App und React-Web-App für eine Online-Lernplattform, auf der Lehrende eigene Kurse veröffentlichen und verwalten konnten.",
  "Founder & Club President": "Gründer & Clubpräsident",
  "Qatar University Writers’ Club · Grew a community of around 300 members and organized workshops with writers and partners including the US Embassy in Qatar.": "Qatar University Writers’ Club · Aufbau einer Community mit rund 300 Mitgliedern und Organisation von Workshops mit Autorinnen und Autoren sowie Partnern wie der US-Botschaft in Katar.",
  "THE FOUNDATION": "DAS FUNDAMENT",
  "Always": "Immer",
  "learning.": "am Lernen.",
  "1st place": "1. Platz",
  "Certifications": "Zertifikate",
  "MY TOOLKIT": "MEIN WERKZEUGKASTEN",
  "AI & machine learning": "KI & Machine Learning",
  "Generative AI & LLMs": "Generative KI & LLMs",
  "Multi-agent orchestration": "Multi-Agenten-Orchestrierung",
  "Prompt engineering": "Prompt Engineering",
  "Vector databases": "Vektordatenbanken",
  "Computer vision (YOLO)": "Computer Vision (YOLO)",
  "Frontend & mobile": "Frontend & Mobile",
  "Browser extensions": "Browser-Erweiterungen",
  "Databases": "Datenbanken",
  "Testing & ways of working": "Tests & Arbeitsweisen",
  "Unit & end-to-end testing": "Unit- & End-to-End-Tests",
  "Industry standards": "Industriestandards",
  "Industry 4.0": "Industrie 4.0",
  "Spoken languages": "Sprachkenntnisse",
  "English (C2)": "Englisch (C2)",
  "German (B1)": "Deutsch (B1)",
  "Cross-functional teams": "Interdisziplinäre Teams",
  "YOUR TURN": "DU BIST DRAN",
  "Hiring for": "Du suchst Verstärkung für",
  "AI or software?": "KI oder Software?",
  "I’m looking for my next full-time role in AI, ML or software engineering, starting April 2027. If your team is building something ambitious, I’d love to hear about it.": "Ich suche meine nächste Vollzeitstelle in KI, Machine Learning oder Softwareentwicklung – ab April 2027. Wenn dein Team an etwas Ambitioniertem arbeitet, freue ich mich, von dir zu hören.",
  "Copy email": "E-Mail kopieren",
  "Digital card": "Digitale Visitenkarte",
  "CARD": "KARTE",
  "Résumé": "Lebenslauf",
  "Download PDF": "PDF herunterladen",
  "Profile": "Profil",
  "Code": "Code",
  "Next step": "Nächster Schritt",
  "Start a conversation": "Gespräch beginnen",
  "ENGLISH (C2) · GERMAN (B1)": "ENGLISCH (C2) · DEUTSCH (B1)",
  "DESIGNED & BUILT WITH CURIOSITY · ©": "MIT NEUGIER ENTWORFEN & ENTWICKELT · ©",
  "LINKEDIN": "LINKEDIN",
  "GITHUB": "GITHUB",
  "BACK TO TOP ↑": "NACH OBEN ↑",
  "Close case study": "Fallstudie schließen",
  "RESEARCH · VIDEO UNDERSTANDING": "FORSCHUNG · VIDEOANALYSE",
  "Disjoint Temporal Branching": "Disjoint Temporal Branching",
  "Research on making Video Moment Retrieval (VMR) more efficient and scalable for long-form video understanding.": "Forschung zur effizienteren und skalierbaren Video-Moment-Suche (VMR) für die Analyse langer Videos.",
  "The challenge": "Die Herausforderung",
  "Long videos are expensive to reason over. Finding the right moment is slow, and predictions can be unstable.": "Die Analyse langer Videos ist aufwendig. Die Suche nach dem richtigen Moment dauert und Vorhersagen können instabil sein.",
  "Approach": "Ansatz",
  "A framework combining Video Parallel Scaling (VPS), Chrono (training-free prompting) and speculative decoding": "Ein Framework, das Video Parallel Scaling (VPS), Chrono (Prompting ohne Training) und Speculative Decoding kombiniert",
  "Goal: lower inference latency while improving prediction stability": "Ziel: geringere Inferenzlatenz und stabilere Vorhersagen",
  "Status": "Status",
  "Faster, steadier moment retrieval makes long videos practical to search.": "Schnellere und stabilere Moment-Suche macht lange Videos praktisch durchsuchbar.",
  "Ask me about this": "Frag mich danach",
  "View on GitHub": "Auf GitHub ansehen",
  "Code on GitHub": "Code auf GitHub",
  "Raven code on GitHub": "Raven-Code auf GitHub",
  "Norra code on GitHub": "Norra-Code auf GitHub",
  "Desvio code on GitHub": "Desvio-Code auf GitHub",
  "Semester planner code on GitHub": "Code des Semesterplaners auf GitHub",
  " · Microsoft Summer Mini-Hackathon 2026": " · Microsoft Summer Mini-Hackathon 2026",
  "A Neo4j knowledge graph as the project’s knowledge base, served through a Python FastAPI backend": "Ein Neo4j-Wissensgraph als Wissensbasis des Projekts, bereitgestellt über ein Python-FastAPI-Backend",
  "An LLM on its own can’t be trusted with industrial asset data. Answers need to come from real sources, often several at once.": "Ein LLM allein ist für Daten zu Industrieanlagen nicht verlässlich genug. Antworten müssen aus echten Quellen stammen – oft aus mehreren zugleich.",
  "Contributions to an LLM-enhanced Asset Administration Shell (AAS) environment, developed with Azure DevOps": "Beiträge zu einer LLM-erweiterten Asset Administration Shell (AAS), entwickelt mit Azure DevOps",
  "Completed as my Master’s thesis at ABB.": "Abgeschlossen als Masterarbeit bei ABB.",
  "RESEARCH": "FORSCHUNG",
  "PRODUCT": "PRODUKT",
  "INDUSTRY": "INDUSTRIE",
  "INDUSTRY 4.0 · SUSTAINABILITY · SHIPPED": "INDUSTRIE 4.0 · NACHHALTIGKEIT · EINGEFÜHRT",
  "ROBOTICS · CONVERSATIONAL AI": "ROBOTIK · KONVERSATIONELLE KI",
  "LLM · HUMAN–MACHINE INTERACTION": "LLM · MENSCH-MASCHINE-INTERAKTION",
  "WEB & MOBILE · STUDENT TOOLS": "WEB & MOBILE · STUDIERENDEN-TOOLS",
  "PRIVACY · DECENTRALIZED ML": "DATENSCHUTZ · DEZENTRALES ML",
  "PTW · TU DARMSTADT": "PTW · TU DARMSTADT",
  "AGENTIC AI": "AGENTISCHE KI",
  "MASTER’S THESIS": "MASTERARBEIT",
  "COMPLETED": "ABGESCHLOSSEN",
  "IN PROGRESS": "IN ARBEIT",
  "SHIPPED": "EINGEFÜHRT",
  "PRODUCT · ROBOTICS": "PRODUKT · ROBOTIK",
  "PRODUCT · WEB & MOBILE": "PRODUKT · WEB & MOBILE",
  "VIDEO UNDERSTANDING": "VIDEOANALYSE",
  "INDUSTRIAL AI": "INDUSTRIELLE KI",
  "PRODUCT DEVELOPMENT": "PRODUKTENTWICKLUNG",
  "RESEARCH & DEVELOPMENT": "FORSCHUNG & ENTWICKLUNG",
  "LEADERSHIP": "FÜHRUNG",
  "Back to top": "Nach oben",
  "· Microsoft Summer Mini-Hackathon 2026": "· Microsoft Summer Mini-Hackathon 2026",
  "“Wild Track” challenge": "„Wild Track“-Challenge",
  "“Eyes in the Sky” challenge": "„Eyes in the Sky“-Challenge",
  "Career Essentials in Generative AI": "Career Essentials in Generative AI",
  "Career Essentials in Software Development": "Career Essentials in Software Development",
  "RAG and Agentic AI Professional Certificate": "RAG and Agentic AI Professional Certificate",
  "Machine Learning Specialization": "Machine Learning Specialization",
  "Google AI Essentials Specialization": "Google AI Essentials Specialization",
  "IT Leadership": "IT Leadership",
  "Foundations of Cybersecurity": "Foundations of Cybersecurity",
  "B.Sc. Computer Science": "B.Sc. Informatik",
  "M.Sc. Artificial Intelligence & Machine Learning": "M.Sc. Artificial Intelligence & Machine Learning",
  "Qatar University · Doha, Qatar": "Qatar University · Doha, Katar",
  "Technische Universität Darmstadt · Darmstadt, Germany": "Technische Universität Darmstadt · Darmstadt, Deutschland",
  "GPA 3.41 / 4 · 4× Dean’s List · 1× Vice President’s List": "GPA 3,41 / 4 · 4× Dean’s List · 1× Vice President’s List",
  "DARMSTADT, GERMANY · CET": "DARMSTADT, DEUTSCHLAND · MEZ",
  "RESEARCH · QATAR UNIVERSITY": "FORSCHUNG · QATAR UNIVERSITY",
  "ABB · MASTER’S THESIS · APR — SEP 2026 · COMPLETED": "ABB · MASTERARBEIT · APR — SEP 2026 · ABGESCHLOSSEN",
  "NOV 2026 — NOW": "NOV 2026 — HEUTE",
  "· CURRENT": "· AKTUELL",
  "· INDUSTRIAL AI": "· INDUSTRIELLE KI",
  "· PRODUCT DEVELOPMENT": "· PRODUKTENTWICKLUNG",
  "· RESEARCH": "· FORSCHUNG",
  "· LEADERSHIP": "· FÜHRUNG",
  "· RESEARCH & DEVELOPMENT": "· FORSCHUNG & ENTWICKLUNG",
  "APR — SEP 2026": "APR — SEP 2026",
  "APR 2025 — MAR 2026": "APR 2025 — MÄR 2026",
  "OCT 2024 — MAR 2025": "OKT 2024 — MÄR 2025",
  "AUG 2024 — DEC 2025": "AUG 2024 — DEZ 2025",
  "OCT 2023 — APR 2024": "OKT 2023 — APR 2024",
  "JUL — OCT 2023": "JUL — OKT 2023",
  "AUG 2021 — JAN 2023": "AUG 2021 — JAN 2023",
  "2019 — 2023": "2019 — 2023",
  "2024 — 2027": "2024 — 2027",
  "A bilingual (German / English) receptionist app for the Orionstar GreetingBot Nova robot.": "Eine zweisprachige Empfangs-App für den Orionstar GreetingBot Nova.",
  "What it does": "Funktionen",
  "Visitor check-in, appointment booking, package delivery, badge printing and robot-guided wayfinding.": "Besucheranmeldung, Terminbuchung, Paketannahme, Ausweisdruck und Wegführung durch den Roboter.",
  "What I built": "Meine Umsetzung",
  "A FastAPI backend integrating Microsoft 365 calendars and email for scheduling and host notifications": "Ein FastAPI-Backend mit Microsoft-365-Kalender- und E-Mail-Integration für Terminplanung und Gastgeber-Benachrichtigungen",
  "AgentOS speech capabilities combined with local rule-based intent recognition for resilient interactions": "AgentOS-Spracherkennung kombiniert mit lokaler, regelbasierter Absichtserkennung für zuverlässige Interaktionen",
  "Why it matters": "Warum das wichtig ist",
  "Everyday front-desk tasks, in two languages, with a hybrid speech design built for reliability.": "Alltägliche Empfangsaufgaben in zwei Sprachen – mit einem hybriden Sprachkonzept für zuverlässige Abläufe.",
  "ABB · SINCE APR 2025 · SHIPPED": "ABB · SEIT APR 2025 · EINGEFÜHRT",
  "The digital framework for an Asset Administration Shell (AAS) based product passport that supports sustainable machine development.": "Das digitale Framework für einen Produktpass auf Basis der Asset Administration Shell (AAS), der eine nachhaltige Maschinenentwicklung unterstützt.",
  "Lifecycle and sustainability data is rich but hard to read. It needed an interface people would actually open.": "Lebenszyklus- und Nachhaltigkeitsdaten sind umfangreich, aber schwer verständlich. Dafür brauchte es eine Oberfläche, die Menschen gern nutzen.",
  "What I did": "Mein Beitrag",
  "Designed, developed and deployed the product-passport framework": "Entwurf, Entwicklung und Bereitstellung des Produktpass-Frameworks",
  "Run it on Microsoft Azure with App Service, Storage Account and Azure OpenAI, using FastAPI and TypeScript": "Betrieb auf Microsoft Azure mit App Service, Storage Account und Azure OpenAI, umgesetzt mit FastAPI und TypeScript",
  "Collaborated with cross-functional teams on intuitive interaction design": "Zusammenarbeit mit interdisziplinären Teams an einer intuitiven Bedienung",
  "Aligned the experience with Industry 4.0 and sustainability standards": "Ausrichtung an Industrie-4.0- und Nachhaltigkeitsstandards",
  "Outcome": "Ergebnis",
  "Now used by ABB’s automation team. Since November 2026, I’ve been adding new features for the automation team and industrial design experts, and integrating more data sources.": "Wird heute vom Automatisierungsteam bei ABB genutzt. Seit November 2026 ergänze ich neue Funktionen für das Automatisierungsteam und Fachleute aus dem Industriedesign und binde weitere Datenquellen an.",
  "PTW, TU DARMSTADT · OCT 2024 — MAR 2025": "PTW, TU DARMSTADT · OKT 2024 — MÄR 2025",
  "An LLM-based assistant for the HMI of an industrial machine, so operators can work in plain language.": "Ein LLM-basierter Assistent für die Bedienoberfläche einer Industriemaschine, damit Bedienende in natürlicher Sprache arbeiten können.",
  "Machine control usually means specialist G-code and dense manuals. That’s a barrier for many end users.": "Maschinensteuerung erfordert meist Fachkenntnisse in G-Code und umfangreiche Handbücher. Das ist für viele Nutzende eine Hürde.",
  "Natural-language control of the machine through generated G-code": "Steuerung der Maschine in natürlicher Sprache über generierten G-Code",
  "Retrieval of machine information for end users": "Abruf von Maschineninformationen für Nutzende",
  "It lowers the expertise needed to operate industrial equipment safely.": "So sinken die Fachkenntnisse, die für den sicheren Betrieb von Industrieanlagen nötig sind.",
  "A course registration and study-planning tool for university students, on web and mobile.": "Ein Tool für Kursanmeldung und Studienplanung an Hochschulen – für Web und Mobilgeräte.",
  "Features": "Funktionen",
  "Streamlined scheduling with real-time alerts": "Einfache Terminplanung mit Echtzeit-Benachrichtigungen",
  "A course and instructor review system, laying the groundwork for future personalization": "Ein Bewertungssystem für Kurse und Lehrende als Grundlage für künftige Personalisierung",
  "How it’s built": "Technische Umsetzung",
  "Web app in React, mobile app in Kotlin": "Web-App mit React, mobile App mit Kotlin",
  "Rule-based AI to support planning decisions": "Regelbasierte KI als Unterstützung bei der Planung",
  "Registration is stressful. Good tooling makes it predictable.": "Die Kursanmeldung ist oft stressig. Gute Werkzeuge machen sie planbarer.",
  "Two research tracks on federated learning, where models learn across devices without centralizing sensitive data.": "Zwei Forschungsprojekte zu föderiertem Lernen, bei dem Modelle geräteübergreifend lernen, ohne sensible Daten zentral zu speichern.",
  "Arrhythmia detection": "Erkennung von Herzrhythmusstörungen",
  "Explored federated learning for arrhythmia detection in IoT devices, improving cardiac health monitoring while protecting patient privacy.": "Untersuchung föderierten Lernens zur Erkennung von Herzrhythmusstörungen auf IoT-Geräten – für bessere Herzüberwachung bei geschützter Privatsphäre.",
  "Power systems": "Energiesysteme",
  "Studied federated learning for small-signal stability analysis, plus a comparative analysis of ML models with practical recommendations for model selection.": "Untersuchung föderierten Lernens zur Kleinsignal-Stabilitätsanalyse sowie Vergleich von Machine-Learning-Modellen mit praktischen Empfehlungen zur Modellauswahl.",
  "Takeaway": "Fazit",
  "Privacy and performance don’t have to be a trade-off.": "Datenschutz und Leistung müssen kein Kompromiss sein.",
  "Read the case study: Grounded answers for industrial assets": "Fallstudie ansehen: Fundierte Antworten zu Industrieanlagen",
  "Read the case study: Disjoint Temporal Branching": "Fallstudie ansehen: Disjoint Temporal Branching",
  "Read the case study: Norra, the smart receptionist": "Fallstudie ansehen: Norra, die smarte Empfangsassistentin",
  "Read the case study: ABB product passport": "Fallstudie ansehen: ABB-Produktpass",
  "Read the case study: Talk to the machine": "Fallstudie ansehen: Sprich mit der Maschine",
  "Read the case study: Course registration and semester planner": "Fallstudie ansehen: Kursanmeldung und Semesterplanung",
  "Read the case study: Federated learning research": "Fallstudie ansehen: Forschung zu föderiertem Lernen",
  "Read the case study: Desvio, an integrity workbench for construction bills": "Fallstudie ansehen: Desvio, eine Prüf-Workbench für Leistungsverzeichnisse",
  "BILL OF QUANTITIES": "LEISTUNGSVERZEICHNIS",
  "ITEM": "POSITION",
  "QTY": "MENGE",
  "RATE": "EP",
  "AMOUNT": "GP",
  "Concrete C30/37": "Beton C30/37",
  "Rebar B500": "Betonstahl B500",
  "Formwork": "Schalung",
  "Subtotal": "Zwischensumme",
  "ARITHMETIC CHECK": "RECHENPRÜFUNG",
  "Expected 3920 · found 4120": "Erwartet 3920 · gefunden 4120",
  "DOCUMENT EXTRACTION · CONSTRUCTION": "DOKUMENTENEXTRAKTION · BAUWESEN",
  "Desvio: catching errors in construction bills": "Desvio: Fehler in Leistungsverzeichnissen finden",
  "A web app that checks bills of quantities for errors across Excel, CSV, GAEB, Word and scanned PDFs, with evidence behind every finding and a reviewer workflow to confirm, correct and export them.": "Eine Web-App, die Leistungsverzeichnisse in Excel, CSV, GAEB, Word und gescannten PDFs auf Fehler prüft – mit Belegen für jeden Befund und einem Review-Workflow zum Bestätigen, Korrigieren und Exportieren.",
  "Document extraction": "Dokumentenextraktion",
  "PRODUCT · CONSTRUCTION · TEAM PROJECT": "PRODUKT · BAUWESEN · TEAMPROJEKT",
  "An integrity workbench that checks construction bills of quantities for errors, whatever format they arrive in.": "Eine Prüf-Workbench, die Leistungsverzeichnisse auf Fehler prüft – egal, in welchem Format sie ankommen.",
  "Bills of quantities come as Excel, CSV, GAEB, Word and even scanned PDFs. Checking their arithmetic, totals and units by hand is slow and easy to get wrong.": "Leistungsverzeichnisse kommen als Excel, CSV, GAEB, Word oder sogar als gescannte PDFs. Rechenwege, Summen und Einheiten von Hand zu prüfen, ist langsam und fehleranfällig.",
  "The document extraction pipeline across Excel, CSV, GAEB, Word and scanned PDF files": "Die Pipeline zur Dokumentenextraktion für Excel-, CSV-, GAEB-, Word- und gescannte PDF-Dateien",
  "Validation checks for arithmetic, totals, units and duplicates, with evidence for each finding": "Prüfungen von Rechenwegen, Summen, Einheiten und Duplikaten – mit Belegen für jeden Befund",
  "The reviewer workflow (FastAPI, React / TypeScript) to confirm, correct and export findings": "Den Review-Workflow (FastAPI, React / TypeScript) zum Bestätigen, Korrigieren und Exportieren von Befunden",
  "Every flag comes with the evidence behind it, so reviewers stay in control of the final call.": "Jeder Hinweis kommt mit seinem Beleg – so behalten Prüfende die letzte Entscheidung.",
  "Read the case study: Raven, drone-based billing for road construction": "Fallstudie ansehen: Raven, drohnenbasierte Abrechnung im Straßenbau",
  "DRONE SURVEY · ROAD SITE": "DROHNENBEFLIEGUNG · STRASSENBAUSTELLE",
  "SURVEY 01": "BEFLIEGUNG 01",
  "SURVEY 02": "BEFLIEGUNG 02",
  "+412 m² PAVED": "+412 m² ASPHALTIERT",
  "INTERIM INVOICE": "ABSCHLAGSRECHNUNG",
  "15 / 15 checks passed": "15 / 15 Prüfungen bestanden",
  "1ST PLACE HACKATHON · DRONES · COMPUTER VISION": "1. PLATZ BEIM HACKATHON · DROHNEN · COMPUTER VISION",
  "Raven: billing road works from the air": "Raven: Straßenbau aus der Luft abrechnen",
  "A web app that turns two drone surveys of a road site into an interim invoice that German public clients can verify. It runs 15 checks before anything is billed and exports GAEB, PDF and CSV.": "Eine Web-App, die aus zwei Drohnenbefliegungen einer Straßenbaustelle eine Abschlagsrechnung erstellt, die öffentliche Auftraggeber in Deutschland prüfen können. Vor jeder Abrechnung laufen 15 Prüfungen; exportiert wird als GAEB, PDF und CSV.",
  "COMPUTER VISION · CONSTRUCTION · 1ST PLACE HACKATHON": "COMPUTER VISION · BAUWESEN · 1. PLATZ BEIM HACKATHON",
  "A web app that turns two drone surveys of a road site into an interim invoice that German public clients can verify.": "Eine Web-App, die aus zwei Drohnenbefliegungen einer Straßenbaustelle eine Abschlagsrechnung erstellt, die öffentliche Auftraggeber in Deutschland prüfen können.",
  "Interim invoices on a road site depend on how much work was done since the last survey. Public clients need to check every billed quantity against the contract.": "Abschlagsrechnungen auf einer Straßenbaustelle hängen davon ab, wie viel seit der letzten Befliegung gebaut wurde. Öffentliche Auftraggeber müssen jede abgerechnete Menge mit dem Vertrag abgleichen können.",
  "The React / TypeScript front end, which imports GeoTIFF drone flights and GAEB contract bills": "Das React-/TypeScript-Frontend, das GeoTIFF-Drohnenflüge und GAEB-Leistungsverzeichnisse importiert",
  "15 checks that run before anything is billed, plus exports to GAEB, PDF and CSV": "15 Prüfungen, die vor jeder Abrechnung laufen, sowie Exporte als GAEB, PDF und CSV",
  "The HTTP API linking the browser to a GPU service that runs YOLO object detection": "Die HTTP-API, die den Browser mit einem GPU-Dienst für YOLO-Objekterkennung verbindet",
  "The invoice is built from what the drone actually saw and checked before it goes out, so the client can verify it instead of taking it on trust.": "Die Rechnung basiert auf dem, was die Drohne tatsächlich erfasst hat, und wird vor dem Versand geprüft – so kann der Auftraggeber sie nachvollziehen, statt ihr einfach vertrauen zu müssen.",
  "Computer vision": "Computer Vision",
  "Agentic AI": "Agentische KI",
  "Agents": "Agenten",
  "An orchestrator-based agentic framework that routes questions across data sources and aggregates the results": "Ein agentisches Framework mit Orchestrator, das Fragen an verschiedene Datenquellen weiterleitet und die Ergebnisse zusammenführt",
  "Industrial data lives in many places. My thesis gave engineers one place to ask, and answers that are aggregated and grounded in the actual sources.": "Industriedaten liegen an vielen verschiedenen Orten. Meine Masterarbeit bietet Ingenieurinnen und Ingenieuren eine zentrale Anlaufstelle mit zusammengeführten Antworten aus verlässlichen Quellen.",
  "Conversational AI": "Konversations-KI",
  "Healthcare AI": "Gesundheits-KI",
  "Industrial AI": "Industrielle KI",
  "Inference": "Inferenz",
  "Machine learning": "Machine Learning",
  "Mobile": "Mobilgeräte",
  "Neo4j graph": "Neo4j-Graph",
  "Rule-based AI": "Regelbasierte KI",
  "Speculative decoding": "Speculative Decoding",
  "M.Sc. AI & Machine Learning, TU Darmstadt": "M.Sc. KI & Machine Learning, TU Darmstadt",
  "the": "das",
  "· or": "· oder",
  "PTW, TU Darmstadt": "PTW, TU Darmstadt",
  // Crisis Graph
  "CALL": "ANRUF",
  "CRISIS PICTURE · 08:40": "LAGEBILD · 08:40",
  "SUBSTATION FIRE": "BRAND IM UMSPANNWERK",
  "GRID OPS": "NETZBETRIEB",
  "CRISIS CENTRE": "KRISENZENTRUM",
  "CONTROL ROOM": "LEITSTELLE",
  "FIRE BRIGADE": "FEUERWEHR",
  "INFORMED": "INFORMIERT",
  "NOT TOLD": "NICHT INFORMIERT",
  "URGENT · 08:36": "DRINGEND · 08:36",
  "Fire brigade may not know": "Feuerwehr nicht informiert?",
  "KNOWLEDGE GRAPHS · LLM EXTRACTION": "WISSENSGRAPHEN · LLM-EXTRAKTION",
  "Crisis Graph: one picture of a grid crisis": "Crisis Graph: ein gemeinsames Lagebild in der Netzkrise",
  "Built at Elia Group’s Grid Infrastructure Hackathon: merges e-mails, calls and chats from a grid crisis into one shared picture, with a source behind every fact.": "Entstanden beim Grid Infrastructure Hackathon der Elia Group: führt E-Mails, Anrufe und Chats aus einer Netzkrise zu einem gemeinsamen Lagebild zusammen – mit einer Quelle hinter jedem Fakt.",
  "Read the case study: Crisis Graph, crisis response intelligence for grid operators": "Fallstudie ansehen: Crisis Graph, Krisenlagebild für Netzbetreiber",
  "Crisis Graph code on GitHub": "Crisis-Graph-Code auf GitHub",
  "KNOWLEDGE GRAPHS · ELIA GROUP HACKATHON · TEAM PROJECT": "WISSENSGRAPHEN · HACKATHON DER ELIA GROUP · TEAMPROJEKT",
  "When the power grid is in trouble, everyone talks at once: e-mails, calls and chats, in three languages. Crisis Graph merges them into one shared picture, with a source behind every fact.": "Wenn das Stromnetz in Schwierigkeiten ist, reden alle gleichzeitig: per E-Mail, Anruf und Chat, in drei Sprachen. Crisis Graph führt alles zu einem gemeinsamen Lagebild zusammen – mit einer Quelle hinter jedem Fakt.",
  "In a crisis the information is usually there, but not everybody has it. One team works with a figure that another corrected half an hour ago, and someone who should have been told never is.": "In einer Krise sind die Informationen meist vorhanden, aber nicht alle haben sie. Ein Team arbeitet mit einer Zahl, die ein anderes vor einer halben Stunde korrigiert hat, und wer informiert werden müsste, erfährt es nie.",
  "Designed the Neo4j knowledge graph of time-stamped facts at the heart of the app": "Entwurf des Neo4j-Wissensgraphen mit zeitgestempelten Fakten, der das Herzstück der App bildet",
  "Used it to flag outdated figures and people who were never told": "Damit werden veraltete Zahlen und nicht informierte Personen markiert",
  "Co-developed the app around it: a FastAPI backend and a React / TypeScript map, with LLM extraction in English, Dutch and French": "Gemeinsame Entwicklung der App drumherum: ein FastAPI-Backend und eine React-/TypeScript-Karte, mit LLM-Extraktion auf Englisch, Niederländisch und Französisch",
  "It informs and people decide. Every warning links back to the original message, so the crisis team can check it before acting.": "Die App informiert, Menschen entscheiden. Jede Warnung verweist auf die Originalnachricht, damit der Krisenstab sie prüfen kann, bevor er handelt.",
  // Red-Flagger
  "SIGN UP · FREE TRIAL": "REGISTRIERUNG · GRATIS-TEST",
  "⚑ 3 RED FLAGS": "⚑ 3 WARNSIGNALE",
  "Auto-renews": "Auto-Verlängerung",
  "No court": "Kein Gericht",
  "May sell data": "Datenverkauf möglich",
  "Start your free trial": "Starte deinen Gratis-Test",
  "Your plan": "Dein Abo",
  "renews automatically": "verlängert sich automatisch",
  "each month until you cancel.": "jeden Monat, bis du kündigst.",
  "Continue": "Weiter",
  "PRIVATE": "PRIVAT",
  "Runs on your device": "Läuft auf deinem Gerät",
  "BROWSER EXTENSION · ON-DEVICE AI": "BROWSER-ERWEITERUNG · KI AUF DEM GERÄT",
  "Red-Flagger: the fine print, in plain English": "Red-Flagger: das Kleingedruckte in verständlicher Sprache",
  "An open-source extension for Chrome and Firefox that reads signup pages and their linked policies and flags risky clauses, like auto-renewals, arbitration and data selling, all on your device.": "Eine Open-Source-Erweiterung für Chrome und Firefox, die Anmeldeseiten und die verlinkten Bedingungen liest und riskante Klauseln wie automatische Verlängerungen, Schiedsklauseln und Datenverkauf markiert – komplett auf deinem Gerät.",
  "Read the case study: Red-Flagger, a privacy-first browser extension": "Fallstudie ansehen: Red-Flagger, eine datenschutzfreundliche Browser-Erweiterung",
  "Red-Flagger code on GitHub": "Red-Flagger-Code auf GitHub",
  "PRODUCT · BROWSER EXTENSION · OPEN SOURCE": "PRODUKT · BROWSER-ERWEITERUNG · OPEN SOURCE",
  "A privacy-first browser extension for Chrome and Firefox that tells you what you’d be agreeing to before you sign up or pay.": "Eine datenschutzfreundliche Browser-Erweiterung für Chrome und Firefox, die dir zeigt, worauf du dich einlässt, bevor du dich anmeldest oder bezahlst.",
  "Almost nobody reads the terms. Auto-renewals, arbitration clauses and data selling hide in long policies linked from the signup page.": "Kaum jemand liest die AGB. Automatische Verlängerungen, Schiedsklauseln und Datenverkauf verstecken sich in langen Bedingungen, die auf der Anmeldeseite verlinkt sind.",
  "An extension that reads signup pages and the policies they link to, and flags risky clauses in plain English": "Eine Erweiterung, die Anmeldeseiten und die verlinkten Bedingungen liest und riskante Klauseln in verständlicher Sprache markiert",
  "Regex rules combined with an on-device embedding model, which caught about 70% of the reworded clauses the rules missed, with no false alarms": "Regex-Regeln kombiniert mit einem Embedding-Modell auf dem Gerät, das rund 70 % der umformulierten Klauseln erkannte, die den Regeln entgingen – ohne Fehlalarme",
  "Everything runs on the user’s device, so nothing is sent to a server": "Alles läuft auf dem Gerät der Nutzenden, nichts wird an einen Server gesendet",
  "You see what matters before you agree, and your browsing stays private.": "Du siehst das Wichtige, bevor du zustimmst – und dein Surfverhalten bleibt privat.",
  "Browser extension": "Browser-Erweiterung",
  "Privacy": "Datenschutz",
};

const languageCopy = {
  en: { copy: "Copy email", copied: "Copied ✓", toast: "Email copied to clipboard" },
  de: { copy: "E-Mail kopieren", copied: "Kopiert ✓", toast: "E-Mail in die Zwischenablage kopiert" },
};
let currentLanguage = "en";
let updateRotatingWord = () => {};
const originalTextNodes = new WeakMap();
const originalAttributes = new WeakMap();
const originalMetaContent = new WeakMap();
const normalizeText = (value) => value.replace(/\s+/g, " ").trim();

function applyLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement?.closest("script, style")) continue;
    const original = originalTextNodes.get(node) ?? node.nodeValue ?? "";
    originalTextNodes.set(node, original);
    const normalized = normalizeText(original);
    const leading = original.match(/^\s*/)?.[0] ?? "";
    const trailing = original.match(/\s*$/)?.[0] ?? "";
    const skillHeading = node.parentElement?.closest(".skills-block") && normalized === "Languages";
    const translated = skillHeading ? "Programmiersprachen" : germanTranslations[normalized] ?? normalized;
    node.nodeValue = leading + (language === "de" ? translated : normalized) + trailing;
  }

  document.querySelectorAll("[aria-label], [title]").forEach((element) => {
    let originals = originalAttributes.get(element);
    if (!originals) {
      originals = new Map();
      originalAttributes.set(element, originals);
    }
    ["aria-label", "title"].forEach((attribute) => {
      if (!element.hasAttribute(attribute)) return;
      const original = originals.get(attribute) ?? element.getAttribute(attribute);
      originals.set(attribute, original);
      element.setAttribute(attribute, language === "de" ? germanTranslations[original] ?? original : original);
    });
  });

  document.querySelectorAll("meta[name='description'], meta[property='og:title'], meta[property='og:description']").forEach((meta) => {
    const original = originalMetaContent.get(meta) ?? meta.content;
    originalMetaContent.set(meta, original);
    meta.content = language === "de" ? germanTranslations[original] ?? original : original;
  });
  document.title = language === "de" ? germanTranslations["Muhammed Amjad — AI & Software Engineer"] : "Muhammed Amjad — AI & Software Engineer";

  if (languageToggle) {
    languageToggle.textContent = language === "de" ? "EN" : "DE";
    languageToggle.setAttribute("aria-label", language === "de" ? "Switch language to English" : "Switch language to German");
    languageToggle.setAttribute("aria-pressed", String(language === "de"));
  }
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.textContent = button.dataset.copying === "true" ? languageCopy[language].copied : languageCopy[language].copy;
  });
  const toast = document.querySelector(".toast");
  if (toast?.classList.contains("is-visible")) toast.textContent = languageCopy[language].toast;
  updateRotatingWord();
}

languageToggle?.addEventListener("click", () => applyLanguage(currentLanguage === "en" ? "de" : "en"));

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navLinks?.classList.toggle("is-open", !isExpanded);
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("is-open");
  });
});

// Project filters
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    projectCards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

// Case study dialogs
let lastTrigger = null;
document.querySelectorAll(".read-more[href^='#case-']").forEach((link) => {
  const dialog = document.querySelector(link.getAttribute("href"));
  if (!(dialog instanceof HTMLDialogElement)) return;
  link.addEventListener("click", (event) => {
    event.preventDefault();
    lastTrigger = link;
    dialog.showModal();
  });
});

document.querySelectorAll("dialog.case").forEach((dialog) => {
  dialog.querySelector(".case-close")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => lastTrigger?.focus());
});

// Copy email
const toast = document.querySelector(".toast");
let toastTimer;
const showToast = (message) => {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
};

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.dataset.copying = "true";
      button.textContent = languageCopy[currentLanguage].copied;
      showToast(languageCopy[currentLanguage].toast);
      window.setTimeout(() => {
        button.dataset.copying = "false";
        button.textContent = languageCopy[currentLanguage].copy;
      }, 2200);
    } catch {
      window.location.href = `mailto:${button.dataset.copy}`;
    }
  });
});

// Scroll reveals
const revealTargets = document.querySelectorAll(
  ".section-heading, .expertise-card, .project-card, .about-stamp, .about-copy, .timeline-entry, .earlier-experience, .education-block, .skills-block, .contact-inner > .eyebrow, .contact-inner > h2, .contact-inner > .contact-copy, .contact-email-row, .contact-cards, .contact-bottom",
);

if ("IntersectionObserver" in window && prefersMotion) {
  document.body.classList.add("has-motion");
  revealTargets.forEach((target, index) => {
    target.dataset.reveal = "";
    if (target.matches(".project-card, .timeline-entry, .expertise-card")) {
      target.style.setProperty("--reveal-delay", `${(index % 3) * 90}ms`);
    }
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
}

// Scroll progress bar
let scrollUpdatePending = false;
const updateScrollProgress = () => {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  document.documentElement.style.setProperty("--scroll-progress", `${progress}%`);
  scrollUpdatePending = false;
};

window.addEventListener(
  "scroll",
  () => {
    if (!scrollUpdatePending) {
      scrollUpdatePending = true;
      window.requestAnimationFrame(updateScrollProgress);
    }
  },
  { passive: true },
);
updateScrollProgress();

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

// Highlight the nav link for the section in view.
const navSections = [...document.querySelectorAll("#expertise, #work, #about, #experience, #contact")];
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks?.querySelectorAll("a").forEach((link) => {
          link.classList.toggle("is-current", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  navSections.forEach((section) => sectionObserver.observe(section));
}

if (prefersMotion) {
  // Cycle the serif word in the hero headline.
  const rotator = document.querySelector(".word-rotator");
  const words = {
    en: ["useful.", "human.", "simple.", "grounded."],
    de: ["begeistert.", "unterstützt.", "entlastet.", "verbindet."],
  };
  let wordIndex = 0;
  const renderWord = (word) => {
    rotator.replaceChildren(
      ...[...word].map((character, index) => {
        const letter = document.createElement("span");
        letter.textContent = character;
        letter.style.setProperty("--i", index);
        return letter;
      }),
    );
  };
  if (rotator) {
    updateRotatingWord = () => {
      wordIndex = 0;
      renderWord(words[currentLanguage][wordIndex]);
    };
    updateRotatingWord();
    window.setTimeout(() => {
      window.setInterval(() => {
        if (document.hidden) return;
        rotator.classList.add("is-leaving");
        window.setTimeout(() => {
          wordIndex = (wordIndex + 1) % words[currentLanguage].length;
          rotator.classList.remove("is-leaving");
          renderWord(words[currentLanguage][wordIndex]);
        }, 480);
      }, 2800);
    }, 1400);
  }

  // Count up numeric highlights once they scroll into view.
  document.querySelectorAll("[data-count]").forEach((element) => {
    const target = Number(element.dataset.count);
    const prefix = element.textContent.trim().startsWith("~") ? "~" : "";
    const countObserver = new IntersectionObserver((entries, observer) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / 1400, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = `${prefix}${Math.round(target * eased)}`;
        if (progress < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    });
    countObserver.observe(element);
  });
}

if (prefersMotion && finePointer) {
  // Hero art drifts with the cursor.
  const hero = document.querySelector(".hero");
  hero?.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty("--px", ((event.clientX - rect.left) / rect.width - 0.5) * 2);
    hero.style.setProperty("--py", ((event.clientY - rect.top) / rect.height - 0.5) * 2);
  });
  hero?.addEventListener("pointerleave", () => {
    hero.style.setProperty("--px", 0);
    hero.style.setProperty("--py", 0);
  });

  // Project art tilts toward the cursor with a soft spotlight. The card's stretched
  // case-study link sits on top of the art, so listen on the card and measure the art.
  document.querySelectorAll(".project-art").forEach((art) => {
    const card = art.closest(".project-card") ?? art;
    const glare = document.createElement("span");
    glare.className = "card-glare";
    glare.setAttribute("aria-hidden", "true");
    art.append(glare);

    const resetTilt = () => {
      art.classList.remove("is-tilting");
      art.style.setProperty("--rx", "0deg");
      art.style.setProperty("--ry", "0deg");
    };
    card.addEventListener("pointermove", (event) => {
      const rect = art.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) {
        resetTilt();
        return;
      }
      art.classList.add("is-tilting");
      art.style.setProperty("--ry", `${(x - 0.5) * 6}deg`);
      art.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
      art.style.setProperty("--mx", `${x * 100}%`);
      art.style.setProperty("--my", `${y * 100}%`);
    });
    card.addEventListener("pointerleave", resetTilt);
  });

  // Buttons lean toward the cursor.
  document.querySelectorAll(".hero-actions .button, .nav-contact, .copy-button").forEach((button) => {
    button.classList.add("magnetic");
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--mag-x", `${(event.clientX - rect.left - rect.width / 2) * 0.22}px`);
      button.style.setProperty("--mag-y", `${(event.clientY - rect.top - rect.height / 2) * 0.35}px`);
    });
    button.addEventListener("pointerleave", () => {
      button.style.setProperty("--mag-x", "0px");
      button.style.setProperty("--mag-y", "0px");
    });
  });
}
