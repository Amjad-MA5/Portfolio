const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const languageToggle = document.querySelector(".language-toggle");
const themeToggle = document.querySelector(".theme-toggle");
const prefersMotion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const germanTranslations = {
  "Muhammed Amjad | AI & Software Engineer": "Muhammed Amjad | KI- & Softwareentwickler",
  "Muhammed Amjad Abdushakkoor, AI & software engineer in Darmstadt. LLM agents, RAG and knowledge graphs in production at ABB. M.Sc. AI & Machine Learning, TU Darmstadt. Available full-time from April 2027.": "Muhammed Amjad Abdushakkoor, KI- und Softwareentwickler in Darmstadt. LLM-Agenten, RAG und Wissensgraphen im Produktiveinsatz bei ABB. M.Sc. KI und Machine Learning, TU Darmstadt. Ab April 2027 in Vollzeit verfügbar.",
  "I’m an AI & software engineer in Darmstadt. I build LLM agents, knowledge graphs and the web apps around them.": "Ich bin KI- und Softwareentwickler in Darmstadt. Ich baue LLM-Agenten, Wissensgraphen und die Web-Apps dazu.",
  "Skip to content": "Zum Inhalt springen",
  "Main navigation": "Hauptnavigation",
  "Light theme": "Helles Design",
  "Amjad Abdushakkoor, home": "Amjad Abdushakkoor, Startseite",
  "Switch language to German": "Sprache auf Deutsch umstellen",
  "Switch language to English": "Sprache auf Englisch umstellen",
  "Toggle navigation": "Navigation öffnen oder schließen",
  "Expertise": "Kompetenzen",
  "Work": "Projekte",
  "About": "Über mich",
  "Resume": "Lebenslauf",
  "Let’s talk": "Lass uns sprechen",
  "Available full-time from April 2027 for AI & software engineering roles": "Ab April 2027 in Vollzeit verfügbar, für Stellen in KI und Softwareentwicklung",
  "I built": "Ich baue",
  "AI for": "KI für",
  "power grids.": "Stromnetze.",
  "power grids, engineers, CNC machines, drone surveys and fine print.": "Stromnetze, Ingenieurteams, CNC-Maschinen, Drohnenbilder und Kleingedrucktes.",
  "I’m Muhammed Amjad, an AI & software engineer. For my Master’s thesis at": "Ich bin Muhammed Amjad, KI- und Softwareentwickler. Für meine Masterarbeit bei",
  "I built a team of LLM agents that answers engineers’ questions from a knowledge graph and other data sources. Now I’m back there, adding to the product passport app I built earlier and running it on Microsoft Azure.": "habe ich ein Team aus LLM-Agenten gebaut, das Fachfragen anhand eines Wissensgraphen und weiterer Datenquellen beantwortet. Jetzt bin ich wieder dort, erweitere die Produktpass-App, die ich vorher gebaut habe, und betreibe sie auf Microsoft Azure.",
  "See my work": "Meine Projekte",
  "Quick facts": "Auf einen Blick",
  "Based in": "Standort",
  "Darmstadt, Germany": "Darmstadt, Deutschland",
  "Degree": "Abschluss",
  "M.Sc. AI & ML, TU Darmstadt": "M.Sc. KI & ML, TU Darmstadt",
  "Languages": "Sprachen",
  "Highlights": "Highlights",
  "3 roles in industrial AI since 2025": "3 Stationen im Bereich industrielle KI seit 2025",
  "1st place at hackathons in 2026": "1. Platz bei Hackathons 2026",
  "1.0": "1,0",
  "Thesis at ABB, the top grade in Germany": "Masterarbeit bei ABB, die Bestnote",
  "Members in the writers’ club I founded": "Mitglieder im Schreibclub, den ich gegründet habe",
  "LLM answers you can check": "LLM-Antworten, die man prüfen kann",
  "I set up agents, retrieval and knowledge graphs so that an answer can be traced back to the data it came from.": "Ich baue Agenten, Retrieval und Wissensgraphen so auf, dass sich eine Antwort bis zu ihren Daten zurückverfolgen lässt.",
  "Multi-agent system for my thesis at ABB": "Multi-Agenten-System für meine Masterarbeit bei ABB",
  "The Neo4j knowledge graph behind it": "Der Neo4j-Wissensgraph dahinter",
  "Web apps, front to back": "Web-Apps, vom Entwurf bis zum Betrieb",
  "I design in Figma, write the front end in React and the back end in FastAPI, then deploy it and keep it running.": "Ich entwerfe in Figma, schreibe das Frontend in React und das Backend in FastAPI, bringe alles online und halte es am Laufen.",
  "Product passport on Azure, used by ABB’s automation team": "Produktpass auf Azure, genutzt vom ABB-Automatisierungsteam",
  "TEDxTUDarmstadt website, 250 registrations for the 2025 event": "Website von TEDxTUDarmstadt, 250 Anmeldungen für das Event 2025",
  "Red-Flagger, an open-source extension for Chrome & Firefox": "Red-Flagger, eine Open-Source-Erweiterung für Chrome & Firefox",
  "Applied research": "Angewandte Forschung",
  "I read the papers, run the experiments and try to get the result fast and stable enough to use.": "Ich lese Paper, mache Experimente und versuche, das Ergebnis so schnell und stabil zu bekommen, dass man es benutzen kann.",
  "Finding moments in long videos, faster": "Momente in langen Videos schneller finden",
  "Federated learning for heart data and power systems": "Föderiertes Lernen für Herzdaten und Energiesysteme",
  "Twelve projects from the last few years. Seven of them have their code on GitHub.": "Zwölf Projekte aus den letzten Jahren. Von sieben liegt der Code auf GitHub.",
  "Filter projects": "Projekte filtern",
  "All work": "Alle Projekte",
  "AI & research": "KI & Forschung",
  "Products": "Produkte",
  "Which drives need maintenance this month?": "Welche Antriebe müssen diesen Monat gewartet werden?",
  "ORCHESTRATOR": "ORCHESTRATOR",
  "plans · routes · aggregates": "plant · leitet weiter · fasst zusammen",
  "Documents": "Dokumente",
  "ANSWER": "ANTWORT",
  "3 sources cited": "3 Quellen zitiert",
  "One place to ask about industrial assets": "Eine Anlaufstelle für Fragen zu Industrieanlagen",
  "An orchestrator passes each question to agents that search a Neo4j knowledge graph and documents, then puts what they find into one answer with its sources. Part of an LLM-enhanced Asset Administration Shell.": "Ein Orchestrator gibt jede Frage an Agenten weiter, die einen Neo4j-Wissensgraphen und Dokumente durchsuchen, und macht aus ihren Funden eine Antwort mit Quellen. Teil einer LLM-erweiterten Asset Administration Shell.",
  "Read case study": "Fallstudie ansehen",
  "LONG-FORM VIDEO": "LANGFORMAT-VIDEO",
  "BRANCH 01": "ZWEIG 01",
  "BRANCH 02": "ZWEIG 02",
  "BRANCH 03": "ZWEIG 03",
  "Research on finding a specific moment in a long video. It combines parallel scaling, training-free prompting and speculative decoding to get there faster and with more stable predictions.": "Forschung dazu, wie man einen bestimmten Moment in einem langen Video findet. Paralleles Scaling, Prompting ohne Training und Speculative Decoding sollen die Suche schneller und die Vorhersagen stabiler machen.",
  "How can I help?": "Wie kann ich helfen?",
  "Norra, a robot receptionist": "Norra, ein Roboter am Empfang",
  "A bilingual robot app for check-in, appointments, deliveries and wayfinding, backed by Microsoft 365 calendar and email.": "Eine zweisprachige Roboter-App für Empfang, Termine, Lieferungen und Wegweisung, angebunden an Kalender und E-Mail von Microsoft 365.",
  "PRODUCT PASSPORT": "DIGITALER PRODUKTPASS",
  "Electric motor": "Elektromotor",
  "7.5 kW": "7,5 kW",
  "CIRCULARITY SCORE": "KREISLAUFWERT",
  "Materials": "Materialien",
  "Impact": "Auswirkung",
  "Repair": "Reparatur",
  "Digital product passport at ABB": "Digitaler Produktpass bei ABB",
  "A web app for product passports, based on the Asset Administration Shell. ABB’s automation team uses it, and I’m still adding to it.": "Eine Web-App für Produktpässe auf Basis der Asset Administration Shell. Das Automatisierungsteam von ABB nutzt sie, und ich entwickle sie weiter.",
  "INDUSTRIAL ASSISTANT": "INDUSTRIEASSISTENT",
  "Prepare a 20mm aluminum plate": "Eine 20-mm-Aluminiumplatte vorbereiten",
  "Millimeters, XY plane, absolute.": "Millimeter, XY-Ebene, absolut.",
  "TOOLPATH": "WERKZEUGPFAD",
  "◉ PREVIEW READY": "◉ VORSCHAU BEREIT",
  "Talk to the machine": "Sprich mit der Maschine",
  "An LLM-based assistant for an industrial machine’s HMI: natural-language control through generated G-code, plus retrieval of machine information.": "Ein LLM-basierter Assistent für die Bedienoberfläche einer Industriemaschine: Steuerung in natürlicher Sprache über generierten G-Code sowie Abruf von Maschineninformationen.",
  "SPRING SEMESTER": "SOMMERSEMESTER",
  "MON": "MO",
  "TUE": "DI",
  "WED": "MI",
  "THU": "DO",
  "FRI": "FR",
  "Seat open in CMPS 405": "Platz in CMPS 405 frei",
  "Course and semester planner": "Kurs- und Semesterplaner",
  "Course registration and study planning in one tool, with real-time alerts and reviews of courses and instructors.": "Kursanmeldung und Studienplanung in einem Tool, mit Echtzeit-Benachrichtigungen und Bewertungen von Kursen und Lehrenden.",
  "Research at Qatar University: detecting arrhythmia on IoT devices and analyzing small-signal stability in power systems, without pooling the data in one place.": "Forschung an der Qatar University: Herzrhythmusstörungen auf IoT-Geräten erkennen und die Kleinsignalstabilität von Energiesystemen analysieren, ohne die Daten an einem Ort zu sammeln.",
  "More code on": "Mehr Code auf",
  "ask me about any of these": "frag mich nach einem dieser Projekte",
  "LLM agents": "LLM-Agenten",
  "Knowledge graphs": "Wissensgraphen",
  "Video understanding": "Videoanalyse",
  "Federated learning": "Föderiertes Lernen",
  "I studied computer science in Doha and came to Darmstadt in 2024 for a Master’s in AI and machine learning.": "Ich habe in Doha Informatik studiert und bin 2024 für einen Master in KI und Machine Learning nach Darmstadt gekommen.",
  "My thesis is done, and I finish the degree in March 2027. What I enjoy most is taking an idea from a paper and turning it into something people can open and use.": "Die Masterarbeit ist fertig, im März 2027 schließe ich das Studium ab. Am liebsten nehme ich eine Idee aus einem Paper und mache daraus etwas, das man öffnen und benutzen kann.",
  "At Qatar University I founded a writers’ club that grew to around 300 members. I still make things up: the": "An der Qatar University habe ich einen Schreibclub gegründet, der auf rund 300 Mitglieder gewachsen ist. Geschichten erfinde ich immer noch: Die",
  "is a fictional world I’m building, with its own nations, history and hymn. I also led IT and operations for TEDxTUDarmstadt until the end of 2025.": "ist eine fiktive Welt, an der ich baue, mit eigenen Nationen, eigener Geschichte und eigener Hymne. Außerdem habe ich bis Ende 2025 IT und Betrieb bei TEDxTUDarmstadt geleitet.",
  "Experience": "Berufserfahrung",
  "Thesis Student Worker": "Masterand",
  "My Master’s thesis, graded 1.0, the top grade in Germany. I built an orchestrator-based agent framework that combines multiple data sources into one answer, and designed the Neo4j knowledge graph behind it, served through a Python FastAPI backend. Part of an LLM-enhanced Asset Administration Shell, developed with Azure DevOps.": "Meine Masterarbeit, bewertet mit der Bestnote 1,0. Ich habe ein Agenten-Framework mit Orchestrator gebaut, das mehrere Datenquellen zu einer Antwort zusammenführt, und den Neo4j-Wissensgraphen dahinter entworfen, bereitgestellt über ein Python-FastAPI-Backend. Teil einer LLM-erweiterten Asset Administration Shell, entwickelt mit Azure DevOps.",
  "Back on the product-passport framework after my thesis, adding new features for ABB’s automation team and industrial design experts. I deploy and maintain it on Microsoft Azure (App Service, Storage Account, Azure OpenAI) with FastAPI and TypeScript, integrating different data sources.": "Nach meiner Masterarbeit arbeite ich wieder am Produktpass-Framework und erweitere es um neue Funktionen für das ABB-Automatisierungsteam und Fachleute aus dem Industriedesign. Ich stelle die Anwendung auf Microsoft Azure (App Service, Storage Account, Azure OpenAI) mit FastAPI und TypeScript bereit, betreue sie und binde verschiedene Datenquellen an.",
  "Designed, built and deployed the digital framework for an AAS-based product passport on Microsoft Azure, supporting sustainable machine development; now used by ABB’s automation team. Worked across teams to align interaction design with Industry 4.0 and sustainability standards.": "Ich habe das digitale Framework eines AAS-basierten Produktpasses für eine nachhaltige Maschinenentwicklung entworfen, umgesetzt und auf Microsoft Azure bereitgestellt. Es wird heute vom ABB-Automatisierungsteam genutzt. Teamübergreifend habe ich die Bedienung an Industrie-4.0- und Nachhaltigkeitsstandards ausgerichtet.",
  "Developed an LLM-based assistant for an industrial machine’s HMI, enabling natural-language control through generated G-code and retrieval of machine information for end users.": "Ich habe einen LLM-basierten Assistenten für die Bedienoberfläche einer Industriemaschine entwickelt. Er ermöglicht die Steuerung in natürlicher Sprache über generierten G-Code und den Abruf von Maschineninformationen.",
  "IT & Operations Team Lead": "Teamleitung IT & Betrieb",
  "Led the website redesign, which drove 250 registrations for the November 2025 event, and ran IT operations from system administration to on-site event tech.": "Ich leitete die Neugestaltung der Website, über die sich 250 Personen für die Veranstaltung im November 2025 anmeldeten, und verantwortete den IT-Betrieb von der Systemadministration bis zur Veranstaltungstechnik.",
  "Research Assistant": "Wissenschaftliche Hilfskraft",
  "Built a mobile and web HMI for a smart converter using Firebase Realtime Database and MQTT, and contributed to research papers on AI, ML and federated learning.": "Ich entwickelte eine mobile und webbasierte Bedienoberfläche für einen intelligenten Umrichter mit Firebase Realtime Database und MQTT und wirkte an Forschungsarbeiten zu KI, Machine Learning und föderiertem Lernen mit.",
  "Earlier experience & community": "Frühere Erfahrung & Community",
  "Full Stack Developer": "Full-Stack-Entwickler",
  "SkillUp. Built the React Native mobile app and React web app for an online course platform, enabling instructors to publish and manage their own courses.": "SkillUp. Entwicklung der React-Native-App und React-Web-App für eine Online-Lernplattform, auf der Lehrende eigene Kurse veröffentlichen und verwalten konnten.",
  "Founder & Club President": "Gründer & Clubpräsident",
  "Qatar University Writers’ Club. Grew a community of around 300 members and organized workshops with writers and partners including the US Embassy in Qatar.": "Qatar University Writers’ Club. Aufbau einer Community mit rund 300 Mitgliedern und Organisation von Workshops mit Autorinnen und Autoren sowie Partnern wie der US-Botschaft in Katar.",
  "1st place": "1. Platz",
  "Certifications": "Zertifikate",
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
  "I’m looking for a full-time job in AI, ML or software engineering from April 2027. If you have something that fits, or just a question about one of the projects, write to me.": "Ich suche ab April 2027 eine Vollzeitstelle in KI, Machine Learning oder Softwareentwicklung. Wenn du etwas Passendes hast oder einfach eine Frage zu einem der Projekte, schreib mir.",
  "Copy email": "E-Mail kopieren",
  "Digital card": "Digitale Visitenkarte",
  "Download PDF": "PDF herunterladen",
  "Profile": "Profil",
  "Code": "Code",
  "Email": "E-Mail",
  "Write to me": "Schreib mir",
  "Close case study": "Fallstudie schließen",
  "Disjoint Temporal Branching": "Disjoint Temporal Branching",
  "Video Moment Retrieval (VMR) means finding the moment in a video that matches a description. This research is about doing that efficiently on long videos.": "Video Moment Retrieval (VMR) heißt, in einem Video den Moment zu finden, der zu einer Beschreibung passt. In dieser Forschung geht es darum, das bei langen Videos effizient zu tun.",
  "The problem": "Das Problem",
  "Running a model over a long video is expensive. Finding the right moment is slow, and predictions can be unstable.": "Ein Modell über ein langes Video laufen zu lassen, ist teuer. Die Suche nach dem richtigen Moment dauert, und die Vorhersagen können instabil sein.",
  "Approach": "Ansatz",
  "A framework combining Video Parallel Scaling (VPS), Chrono (training-free prompting) and speculative decoding": "Ein Framework, das Video Parallel Scaling (VPS), Chrono (Prompting ohne Training) und Speculative Decoding kombiniert",
  "Goal: lower inference latency while improving prediction stability": "Ziel: geringere Inferenzlatenz und stabilere Vorhersagen",
  "Status": "Status",
  "Ask me about this": "Frag mich danach",
  "View on GitHub": "Auf GitHub ansehen",
  "Code on GitHub": "Code auf GitHub",
  "Raven code on GitHub": "Raven-Code auf GitHub",
  "Norra code on GitHub": "Norra-Code auf GitHub",
  "Desvio code on GitHub": "Desvio-Code auf GitHub",
  "Semester planner code on GitHub": "Code des Semesterplaners auf GitHub",
  " · Microsoft Summer Mini-Hackathon 2026": " · Microsoft Summer Mini-Hackathon 2026",
  "A Neo4j knowledge graph as the project’s knowledge base, served through a Python FastAPI backend": "Ein Neo4j-Wissensgraph als Wissensbasis des Projekts, bereitgestellt über ein Python-FastAPI-Backend",
  "An LLM on its own can’t be trusted with industrial asset data. Answers need to come from real sources, often several at once.": "Ein LLM allein ist für Daten zu Industrieanlagen nicht verlässlich genug. Antworten müssen aus echten Quellen stammen, oft aus mehreren zugleich.",
  "Contributions to an LLM-enhanced Asset Administration Shell (AAS) environment, developed with Azure DevOps": "Beiträge zu einer LLM-erweiterten Asset Administration Shell (AAS), entwickelt mit Azure DevOps",
  "Completed as my Master’s thesis at ABB and graded 1.0, the top grade in Germany.": "Abgeschlossen als Masterarbeit bei ABB und mit der Bestnote 1,0 bewertet.",
  "AGENTIC AI": "AGENTISCHE KI",
  "MASTER’S THESIS": "MASTERARBEIT",
  "COMPLETED": "ABGESCHLOSSEN",
  "IN PROGRESS": "IN ARBEIT",
  "SHIPPED": "EINGEFÜHRT",
  "VIDEO UNDERSTANDING": "VIDEOANALYSE",
  "INDUSTRIAL AI": "INDUSTRIELLE KI",
  "PRODUCT DEVELOPMENT": "PRODUKTENTWICKLUNG",
  "RESEARCH & DEVELOPMENT": "FORSCHUNG & ENTWICKLUNG",
  "LEADERSHIP": "FÜHRUNG",
  "Back to top": "Nach oben",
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
  "A bilingual (German / English) receptionist app for the Orionstar GreetingBot Nova robot.": "Eine zweisprachige Empfangs-App für den Orionstar GreetingBot Nova.",
  "What it does": "Funktionen",
  "Visitor check-in, appointment booking, package delivery, badge printing and robot-guided wayfinding.": "Besucheranmeldung, Terminbuchung, Paketannahme, Ausweisdruck und Wegführung durch den Roboter.",
  "What I built": "Meine Umsetzung",
  "A FastAPI backend integrating Microsoft 365 calendars and email for scheduling and host notifications": "Ein FastAPI-Backend mit Microsoft-365-Kalender- und E-Mail-Integration für Terminplanung und Gastgeber-Benachrichtigungen",
  "Speech through AgentOS, combined with local rule-based intent recognition to make it more reliable": "Sprache über AgentOS, kombiniert mit lokaler, regelbasierter Absichtserkennung für mehr Zuverlässigkeit",
  "Who decides": "Wer entscheidet",
  "A web app for product passports based on the Asset Administration Shell (AAS), built to support sustainable machine development.": "Eine Web-App für Produktpässe auf Basis der Asset Administration Shell (AAS), die eine nachhaltige Maschinenentwicklung unterstützt.",
  "There is plenty of lifecycle and sustainability data, but it is hard to read. It needed a clear interface.": "Daten zu Lebenszyklus und Nachhaltigkeit gibt es genug, aber sie sind schwer zu lesen. Es fehlte eine klare Oberfläche.",
  "What I did": "Mein Beitrag",
  "Designed, developed and deployed the product-passport framework": "Entwurf, Entwicklung und Bereitstellung des Produktpass-Frameworks",
  "Run it on Microsoft Azure with App Service, Storage Account and Azure OpenAI, using FastAPI and TypeScript": "Betrieb auf Microsoft Azure mit App Service, Storage Account und Azure OpenAI, umgesetzt mit FastAPI und TypeScript",
  "Worked with other teams on the interaction design": "Zusammenarbeit mit anderen Teams am Interaktionsdesign",
  "Aligned it with Industry 4.0 and sustainability standards": "Ausrichtung an Industrie-4.0- und Nachhaltigkeitsstandards",
  "Outcome": "Ergebnis",
  "Now used by ABB’s automation team. Since November 2026, I’ve been adding new features for the automation team and industrial design experts, and integrating more data sources.": "Wird heute vom Automatisierungsteam bei ABB genutzt. Seit November 2026 ergänze ich neue Funktionen für das Automatisierungsteam und Fachleute aus dem Industriedesign und binde weitere Datenquellen an.",
  "An LLM-based assistant for the HMI of an industrial machine, so operators can work in plain language.": "Ein LLM-basierter Assistent für die Bedienoberfläche einer Industriemaschine, damit Bedienende in natürlicher Sprache arbeiten können.",
  "Controlling a machine usually means knowing G-code and reading thick manuals. That keeps many people from using it.": "Wer eine Maschine steuern will, muss meist G-Code können und dicke Handbücher lesen. Das hält viele davon ab.",
  "Natural-language control of the machine through generated G-code": "Steuerung der Maschine in natürlicher Sprache über generierten G-Code",
  "Retrieval of machine information for end users": "Abruf von Maschineninformationen für Nutzende",
  "A course registration and study-planning tool for university students, on web and mobile.": "Ein Tool für Kursanmeldung und Studienplanung an Hochschulen, für Web und Mobilgeräte.",
  "Features": "Funktionen",
  "Semester scheduling with real-time alerts": "Semesterplanung mit Echtzeit-Benachrichtigungen",
  "Reviews of courses and instructors": "Bewertungen von Kursen und Lehrenden",
  "How it’s built": "Technische Umsetzung",
  "Web app in React, mobile app in Kotlin": "Web-App mit React, mobile App mit Kotlin",
  "Rule-based AI that helps with the planning": "Regelbasierte KI, die bei der Planung hilft",
  "Two research projects on federated learning, where a model learns across many devices and the data stays on them.": "Zwei Forschungsprojekte zu föderiertem Lernen: Ein Modell lernt über viele Geräte hinweg, und die Daten bleiben auf ihnen.",
  "Arrhythmia detection": "Erkennung von Herzrhythmusstörungen",
  "Detecting arrhythmia on IoT devices without collecting the patients’ data in one place.": "Herzrhythmusstörungen auf IoT-Geräten erkennen, ohne die Patientendaten an einem Ort zu sammeln.",
  "Power systems": "Energiesysteme",
  "Small-signal stability analysis with federated learning, plus a comparison of ML models with recommendations on which to use.": "Kleinsignal-Stabilitätsanalyse mit föderiertem Lernen, dazu ein Vergleich von Machine-Learning-Modellen mit Empfehlungen, welches sich eignet.",
  "Read the case study: One place to ask about industrial assets": "Fallstudie ansehen: Eine Anlaufstelle für Fragen zu Industrieanlagen",
  "Read the case study: Disjoint Temporal Branching": "Fallstudie ansehen: Disjoint Temporal Branching",
  "Read the case study: Norra, a robot receptionist": "Fallstudie ansehen: Norra, ein Roboter am Empfang",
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
  "Desvio checks construction bills for errors": "Desvio prüft Leistungsverzeichnisse auf Fehler",
  "A web app that reads bills of quantities as Excel, CSV, GAEB, Word or scanned PDF. It shows the evidence for each finding, and a reviewer confirms or corrects it before the export.": "Eine Web-App, die Leistungsverzeichnisse als Excel, CSV, GAEB, Word oder gescanntes PDF einliest. Zu jedem Befund zeigt sie den Beleg, und vor dem Export bestätigt oder korrigiert ihn ein Mensch.",
  "Document extraction": "Dokumentenextraktion",
  "A web app that checks construction bills of quantities for errors, whatever format they arrive in.": "Eine Web-App, die Leistungsverzeichnisse auf Fehler prüft, egal in welchem Format sie ankommen.",
  "Bills of quantities come as Excel, CSV, GAEB, Word and even scanned PDFs. Checking their arithmetic, totals and units by hand is slow and easy to get wrong.": "Leistungsverzeichnisse kommen als Excel, CSV, GAEB, Word oder sogar als gescannte PDFs. Rechenwege, Summen und Einheiten von Hand zu prüfen, ist langsam und fehleranfällig.",
  "The document extraction pipeline across Excel, CSV, GAEB, Word and scanned PDF files": "Die Pipeline zur Dokumentenextraktion für Excel-, CSV-, GAEB-, Word- und gescannte PDF-Dateien",
  "Validation checks for arithmetic, totals, units and duplicates, with evidence for each finding": "Prüfungen von Rechenwegen, Summen, Einheiten und Duplikaten, mit einem Beleg für jeden Befund",
  "The reviewer workflow (FastAPI, React / TypeScript) to confirm, correct and export findings": "Den Review-Workflow (FastAPI, React / TypeScript) zum Bestätigen, Korrigieren und Exportieren von Befunden",
  "Read the case study: Raven, drone-based billing for road construction": "Fallstudie ansehen: Raven, drohnenbasierte Abrechnung im Straßenbau",
  "DRONE SURVEY · ROAD SITE": "DROHNENBEFLIEGUNG · STRASSENBAUSTELLE",
  "SURVEY 01": "BEFLIEGUNG 01",
  "SURVEY 02": "BEFLIEGUNG 02",
  "+412 m² PAVED": "+412 m² ASPHALTIERT",
  "INTERIM INVOICE": "ABSCHLAGSRECHNUNG",
  "15 / 15 checks passed": "15 / 15 Prüfungen bestanden",
  "Raven: billing road works from the air": "Raven: Straßenbau aus der Luft abrechnen",
  "A web app that turns two drone surveys of a road site into an interim invoice that German public clients can verify. It runs 15 checks before anything is billed and exports GAEB, PDF and CSV.": "Eine Web-App, die aus zwei Drohnenbefliegungen einer Straßenbaustelle eine Abschlagsrechnung erstellt, die öffentliche Auftraggeber in Deutschland prüfen können. Vor jeder Abrechnung laufen 15 Prüfungen; exportiert wird als GAEB, PDF und CSV.",
  "A web app that turns two drone surveys of a road site into an interim invoice that German public clients can verify.": "Eine Web-App, die aus zwei Drohnenbefliegungen einer Straßenbaustelle eine Abschlagsrechnung erstellt, die öffentliche Auftraggeber in Deutschland prüfen können.",
  "Interim invoices on a road site depend on how much work was done since the last survey. Public clients need to check every billed quantity against the contract.": "Abschlagsrechnungen auf einer Straßenbaustelle hängen davon ab, wie viel seit der letzten Befliegung gebaut wurde. Öffentliche Auftraggeber müssen jede abgerechnete Menge mit dem Vertrag abgleichen können.",
  "The React / TypeScript front end, which imports GeoTIFF drone flights and GAEB contract bills": "Das React-/TypeScript-Frontend, das GeoTIFF-Drohnenflüge und GAEB-Leistungsverzeichnisse importiert",
  "15 checks that run before anything is billed, plus exports to GAEB, PDF and CSV": "15 Prüfungen, die vor jeder Abrechnung laufen, sowie Exporte als GAEB, PDF und CSV",
  "The HTTP API linking the browser to a GPU service that runs YOLO object detection": "Die HTTP-API, die den Browser mit einem GPU-Dienst für YOLO-Objekterkennung verbindet",
  "Computer vision": "Computer Vision",
  "Agentic AI": "Agentische KI",
  "Agents": "Agenten",
  "An orchestrator that sends each question to the right agents and combines what they find": "Ein Orchestrator, der jede Frage an die passenden Agenten gibt und ihre Ergebnisse zusammenführt",
  "Industrial data is spread over many systems. My thesis gave engineers one place to ask, with answers that come from the actual sources.": "Industriedaten sind über viele Systeme verteilt. Mit meiner Masterarbeit gibt es eine Stelle, an der man fragen kann, und die Antworten kommen aus den tatsächlichen Quellen.",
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
  "Crisis Graph: one picture of a grid crisis": "Crisis Graph: ein gemeinsames Lagebild in der Netzkrise",
  "Built at Elia Group’s Grid Infrastructure Hackathon. It merges e-mails, calls and chats from a grid crisis into one shared picture, with a source behind every fact.": "Entstanden beim Grid Infrastructure Hackathon der Elia Group. Die App führt E-Mails, Anrufe und Chats aus einer Netzkrise zu einem gemeinsamen Lagebild zusammen, mit einer Quelle zu jedem Fakt.",
  "Read the case study: Crisis Graph, crisis response intelligence for grid operators": "Fallstudie ansehen: Crisis Graph, Krisenlagebild für Netzbetreiber",
  "Crisis Graph code on GitHub": "Crisis-Graph-Code auf GitHub",
  "When the power grid is in trouble, everyone talks at once: e-mails, calls and chats, in three languages. Crisis Graph merges them into one shared picture, with a source behind every fact.": "Wenn das Stromnetz in Schwierigkeiten ist, reden alle gleichzeitig: per E-Mail, Anruf und Chat, in drei Sprachen. Crisis Graph führt alles zu einem gemeinsamen Lagebild zusammen, mit einer Quelle zu jedem Fakt.",
  "In a crisis the information is usually there, but not everybody has it. One team works with a figure that another corrected half an hour ago, and someone who should have been told never is.": "In einer Krise sind die Informationen meist vorhanden, aber nicht alle haben sie. Ein Team arbeitet mit einer Zahl, die ein anderes vor einer halben Stunde korrigiert hat, und wer informiert werden müsste, erfährt es nie.",
  "Designed the Neo4j knowledge graph, which stores every fact with its time": "Entwurf des Neo4j-Wissensgraphen, der jeden Fakt mit seiner Uhrzeit speichert",
  "Used it to flag outdated figures and people who were never told": "Damit werden veraltete Zahlen und nicht informierte Personen markiert",
  "Co-developed the app around it: a FastAPI backend and a React / TypeScript map, with LLM extraction in English, Dutch and French": "Gemeinsame Entwicklung der App drumherum: ein FastAPI-Backend und eine React-/TypeScript-Karte, mit LLM-Extraktion auf Englisch, Niederländisch und Französisch",
  "The crisis team, not the app. Every warning links back to the original message, so they can check it before acting.": "Der Krisenstab, nicht die App. Jede Warnung verweist auf die Originalnachricht, damit er sie prüfen kann, bevor er handelt.",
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
  "Red-Flagger reads the terms for you": "Red-Flagger liest die AGB für dich",
  "An open-source extension for Chrome and Firefox that reads signup pages and their linked policies and flags risky clauses, like auto-renewals, arbitration and data selling, all on your device.": "Eine Open-Source-Erweiterung für Chrome und Firefox, die Anmeldeseiten und die verlinkten Bedingungen liest und riskante Klauseln wie automatische Verlängerungen, Schiedsklauseln und Datenverkauf markiert. Alles läuft auf deinem Gerät.",
  "Read the case study: Red-Flagger, a privacy-first browser extension": "Fallstudie ansehen: Red-Flagger, eine datenschutzfreundliche Browser-Erweiterung",
  "Red-Flagger code on GitHub": "Red-Flagger-Code auf GitHub",
  "A browser extension for Chrome and Firefox that tells you what you’d be agreeing to before you sign up or pay.": "Eine Browser-Erweiterung für Chrome und Firefox, die dir zeigt, worauf du dich einlässt, bevor du dich anmeldest oder bezahlst.",
  "Almost nobody reads the terms. Auto-renewals, arbitration clauses and data selling hide in long policies linked from the signup page.": "Kaum jemand liest die AGB. Automatische Verlängerungen, Schiedsklauseln und Datenverkauf verstecken sich in langen Bedingungen, die auf der Anmeldeseite verlinkt sind.",
  "An extension that reads signup pages and the policies they link to, and flags risky clauses in plain English": "Eine Erweiterung, die Anmeldeseiten und die verlinkten Bedingungen liest und riskante Klauseln in verständlicher Sprache markiert",
  "Regex rules combined with an on-device embedding model, which caught about 70% of the reworded clauses the rules missed, with no false alarms": "Regex-Regeln kombiniert mit einem Embedding-Modell auf dem Gerät, das ohne Fehlalarme rund 70 % der umformulierten Klauseln erkannte, die den Regeln entgingen",
  "Everything runs on the user’s device, so nothing is sent to a server": "Alles läuft auf dem Gerät der Nutzenden, nichts wird an einen Server gesendet",
  "Browser extension": "Browser-Erweiterung",
  // Tether
  "SESSION ON THE PC": "SITZUNG AUF DEM PC",
  "Fix the failing test": "Repariere den fehlgeschlagenen Test",
  "Read parser.ts": "parser.ts gelesen",
  "Edited parser.ts": "parser.ts bearbeitet",
  "Waiting for you": "Wartet auf dich",
  "Allow Bash?": "Bash erlauben?",
  "Deny": "Ablehnen",
  "Allow once": "Erlauben",
  "Send a prompt": "Prompt senden",
  "ENCRYPTED": "VERSCHLÜSSELT",
  "Paired by QR code": "Per QR-Code gekoppelt",
  "Android app, developer tools": "Android-App, Entwicklertools",
  "Tether: Claude Code from your phone": "Tether: Claude Code vom Handy aus",
  "An open-source Android app for following AI coding sessions that run on a PC. You can read along, send prompts and approve actions from the phone.": "Eine Open-Source-App für Android, mit der man KI-Coding-Sitzungen auf dem PC verfolgt. Vom Handy aus kann man mitlesen, Prompts senden und Aktionen freigeben.",
  "Read the case study: Tether, an Android remote for Claude Code sessions": "Fallstudie ansehen: Tether, eine Android-Fernbedienung für Claude-Code-Sitzungen",
  "Tether code on GitHub": "Tether-Code auf GitHub",
  "Open-source Android app": "Open-Source-App für Android",
  "An Android app to follow the Claude Code sessions on your computer, send them prompts and approve what they want to do.": "Eine Android-App, mit der du die Claude-Code-Sitzungen auf deinem Computer verfolgst, ihnen Prompts schickst und freigibst, was sie tun wollen.",
  "An AI coding session can work on its own for a while, then it stops and asks for permission. If you’re not at the computer, it waits.": "Eine KI-Coding-Sitzung arbeitet eine Weile allein, dann hält sie an und bittet um Erlaubnis. Wer nicht am Computer sitzt, lässt sie warten.",
  "The Android app in Kotlin and Jetpack Compose, to read sessions live, send prompts and approve or refuse actions": "Die Android-App in Kotlin und Jetpack Compose, um Sitzungen live mitzulesen, Prompts zu senden und Aktionen freizugeben oder abzulehnen",
  "A Node.js / TypeScript bridge on the Claude Agent SDK, which runs on the PC and streams the sessions over WebSockets": "Eine Bridge in Node.js / TypeScript auf Basis des Claude Agent SDK, die auf dem PC läuft und die Sitzungen über WebSockets überträgt",
  "A secured connection with QR-code pairing, certificate pinning and token authentication": "Eine gesicherte Verbindung mit Kopplung per QR-Code, Certificate Pinning und Token-Authentifizierung",
  "Released on GitHub with a signed APK.": "Auf GitHub veröffentlicht, mit signierter APK.",
  "Privacy": "Datenschutz",
  "Skills": "Kenntnisse",
  "What I do": "Was ich mache",
  "Selected work": "Ausgewählte Projekte",
  "About me": "Über mich",
  "Education": "Ausbildung",
  "Hiring for AI or software?": "Du suchst Verstärkung für KI oder Software?",
  "Interactive graph of projects and the tools behind them": "Interaktiver Graph der Projekte und der eingesetzten Technologien",
  "Semester planner": "Semesterplaner",
  "Product passport": "Produktpass",
  "or": "oder",
  "Agentic AI, Master’s thesis graded 1.0": "Agentische KI, Masterarbeit mit Note 1,0",
  "Computer vision, hackathon winner": "Computer Vision, Hackathon-Sieger",
  "Knowledge graphs, LLM extraction": "Wissensgraphen, LLM-Extraktion",
  "Browser extension, on-device AI": "Browser-Erweiterung, KI auf dem Gerät",
  "Video understanding, efficient inference": "Videoanalyse, effiziente Inferenz",
  "Robotics, conversational AI": "Robotik, Konversations-KI",
  "Industry 4.0, in use at ABB": "Industrie 4.0, bei ABB im Einsatz",
  "LLMs, human–machine interaction": "LLMs, Mensch-Maschine-Interaktion",
  "Document extraction, construction": "Dokumentenextraktion, Bauwesen",
  "Web and mobile, student tools": "Web und Mobile, Studierenden-Tools",
  "Privacy, decentralized ML": "Datenschutz, dezentrales ML",
  "Master’s thesis at ABB, Apr – Sep 2026": "Masterarbeit bei ABB, Apr. – Sep. 2026",
  "Computer vision for construction, 1st place at a hackathon": "Computer Vision für das Bauwesen, 1. Platz beim Hackathon",
  "Team project, Elia Group hackathon": "Teamprojekt, Hackathon der Elia Group",
  "Open-source browser extension": "Open-Source-Browser-Erweiterung",
  "Video understanding research": "Forschung zur Videoanalyse",
  "Robotics product": "Robotik-Produkt",
  "ABB, since Apr 2025": "ABB, seit Apr. 2025",
  "PTW, TU Darmstadt, Oct 2024 – Mar 2025": "PTW, TU Darmstadt, Okt. 2024 – März 2025",
  "Team project for construction": "Teamprojekt für das Bauwesen",
  "Web and mobile product": "Web- und Mobile-Produkt",
  "Research at Qatar University": "Forschung an der Qatar University",
  "Nov 2026 – now": "Nov. 2026 – heute",
  "Apr – Sep 2026": "Apr. – Sep. 2026",
  "Apr 2025 – Mar 2026": "Apr. 2025 – März 2026",
  "Oct 2024 – Mar 2025": "Okt. 2024 – März 2025",
  "Aug 2024 – Dec 2025": "Aug. 2024 – Dez. 2025",
  "Oct 2023 – Apr 2024": "Okt. 2023 – Apr. 2024",
  "Jul – Oct 2023": "Juli – Okt. 2023",
  "Aug 2021 – Jan 2023": "Aug. 2021 – Jan. 2023",
  "2024 – 2027": "2024 – 2027",
  "2019 – 2023": "2019 – 2023",
  "Current role": "Aktuelle Stelle",
  "Product development": "Produktentwicklung",
  "Research": "Forschung",
  "Leadership": "Führung",
  "Research and development": "Forschung und Entwicklung",
  "Student Assistant, Software Engineer": "Studentische Hilfskraft, Softwareentwickler",
  "Student Assistant, LLM Development": "Studentische Hilfskraft, LLM-Entwicklung",
  "English (C2), German (B1)": "Englisch (C2), Deutsch (B1)",
  "Darmstadt, Germany (CET)": "Darmstadt, Deutschland (MEZ)",
  "Technische Universität Darmstadt, Germany": "Technische Universität Darmstadt, Deutschland",
  "Qatar University, Doha, Qatar": "Qatar University, Doha, Katar",
  "GPA 3.41 / 4, 4× Dean’s List, 1× Vice President’s List": "GPA 3,41 / 4, 4× Dean’s List, 1× Vice President’s List",
  "Machine control in plain language": "Maschinensteuerung in normaler Sprache",
  "Download resume": "Lebenslauf herunterladen",
  "LinkedIn": "LinkedIn",
  "GitHub": "GitHub",
  // Agentic development
  "My current focus: agentic development": "Mein aktueller Fokus: agentische Entwicklung",
  "The orchestrator works like a project manager. It hands tasks to specialist agents, goes through what they bring back and sums it up.": "Der Orchestrator arbeitet wie ein Projektmanager. Er verteilt Aufgaben an spezialisierte Agenten, wertet ihre Ergebnisse aus und fasst sie zusammen.",
  "How the agents answer a question": "So beantworten die Agenten eine Frage",
  "Question": "Frage",
  "Orchestrator": "Orchestrator",
  "Plans": "Plant",
  "Delegates": "Delegiert",
  "Reasons": "Wertet aus",
  "Summarizes": "Fasst zusammen",
  "Knowledge graph agent": "Wissensgraph-Agent",
  "Follows links in Neo4j": "Folgt Verknüpfungen in Neo4j",
  "RAG agent": "RAG-Agent",
  "Retrieves the right documents": "Findet die passenden Dokumente",
  "Visualization agent": "Visualisierungs-Agent",
  "Turns the findings into a chart": "Macht aus den Ergebnissen ein Diagramm",
  "Answer": "Antwort",
  "One summary, with a chart": "Eine Zusammenfassung mit Diagramm",
  "See the agentic framework I built at ABB": "Mein Framework bei ABB ansehen",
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
  // First Light and the Francosphere open in the language chosen here, and the other way round.
  try {
    window.sessionStorage.setItem("language", language);
  } catch { /* private browsing: the choice simply is not kept */ }
  document.querySelectorAll(".nav-first-light, .nav-francosphere").forEach((link) => {
    link.search = language === "de" ? "?lang=de" : "";
  });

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
    // The heading says "Berufserfahrung"; the navigation has no room for it.
    const navExperience = node.parentElement?.closest(".nav-links") && normalized === "Experience";
    const translated = skillHeading ? "Programmiersprachen" : navExperience ? "Erfahrung" : germanTranslations[normalized] ?? normalized;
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
  document.title = language === "de" ? germanTranslations["Muhammed Amjad | AI & Software Engineer"] : "Muhammed Amjad | AI & Software Engineer";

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
projectCards.forEach((card, index) => card.style.setProperty("view-transition-name", `project-${index}`));

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    const showMatches = () => {
      projectCards.forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.category !== filter;
      });
      const row = document.querySelector(".project-grid");
      row?.scrollTo({ left: 0, behavior: "instant" });
      row?.dispatchEvent(new Event("scroll"));
    };
    // Let the cards glide to their new places where the browser can do it.
    if (prefersMotion && document.startViewTransition) {
      document.startViewTransition(showMatches).ready.catch(() => {});
    } else {
      showMatches();
    }
  });
});

// On phones the cards are swiped sideways: show which one of how many is in view.
document.querySelectorAll(".swipe-count").forEach((count) => {
  const row = count.previousElementSibling;
  const update = () => {
    const total = [...row.children].filter((card) => !card.hidden).length;
    const range = row.scrollWidth - row.clientWidth;
    const at = range > 0 ? Math.min(1, Math.max(0, row.scrollLeft / range)) : 0;
    count.style.setProperty("--at", at);
    count.style.setProperty("--of", total);
    count.textContent = `${Math.round(at * (total - 1)) + 1} / ${total}`;
  };
  let frame = 0;
  row.addEventListener("scroll", () => {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(update);
  }, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(update).observe(row);
  else update();
  // Tabbing to a card brings the whole card into view, not just its link.
  row.addEventListener("focusin", (event) => {
    if (row.scrollWidth <= row.clientWidth || !event.target.matches(":focus-visible")) return;
    const card = [...row.children].find((child) => child.contains(event.target));
    const offset = card.getBoundingClientRect().left - row.getBoundingClientRect().left - parseFloat(getComputedStyle(row).paddingLeft);
    row.scrollTo({ left: row.scrollLeft + offset, behavior: "instant" });
  });
});

// On phones each role in the timeline opens on tap; the current one starts open.
const phone = window.matchMedia("(max-width: 760px)");
const roleTitles = document.querySelectorAll(".timeline-entry h3");
const setRoleToggles = () => {
  roleTitles.forEach((title, index) => {
    const toggle = title.querySelector(".timeline-toggle");
    if (phone.matches === Boolean(toggle)) return;
    if (toggle) {
      toggle.replaceWith(...toggle.childNodes);
      return;
    }
    const text = title.closest(".timeline-content").querySelector(":scope > p");
    text.id ||= `role-${index}`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "timeline-toggle";
    button.setAttribute("aria-expanded", String(index === 0));
    button.setAttribute("aria-controls", text.id);
    button.append(...title.childNodes);
    button.addEventListener("click", () => button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") !== "true")));
    title.append(button);
  });
};
setRoleToggles();
phone.addEventListener("change", setRoleToggles);

// Case study dialogs
let lastTrigger = null;
const openCase = (dialog, trigger = null) => {
  lastTrigger = trigger;
  dialog.showModal();
};
document.querySelectorAll(".read-more[href^='#case-'], .case-link").forEach((link) => {
  const dialog = document.querySelector(link.getAttribute("href"));
  if (!(dialog instanceof HTMLDialogElement)) return;
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openCase(dialog, link);
  });
});

document.querySelectorAll("dialog.case").forEach((dialog) => {
  dialog.querySelector(".case-close")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (window.location.hash === `#${dialog.id}`) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    lastTrigger?.focus();
  });
});
// A link such as /#case-raven opens that case study, with its card behind it.
const openLinkedCase = () => {
  const dialog = window.location.hash.startsWith("#case-") && document.getElementById(window.location.hash.slice(1));
  if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;
  const link = document.querySelector(`.read-more[href="#${dialog.id}"]`);
  link?.scrollIntoView({ block: "center", inline: "start", behavior: "instant" });
  openCase(dialog, link);
};
openLinkedCase();
window.addEventListener("hashchange", openLinkedCase);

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

// Agent run illustration, see agent-run.js.
const agentRun = document.querySelector(".run");
if (agentRun) createAgentRun(agentRun, { animate: prefersMotion });

// Theme. Dark unless the visitor chose light; index.html applies that choice before the first paint.
const currentTheme = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const showTheme = () => {
  themeToggle?.setAttribute("aria-pressed", String(currentTheme() === "light"));
  document.querySelector("meta[name='theme-color']").content = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();
};
const setTheme = (theme) => {
  if (theme === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  try {
    window.localStorage.setItem("theme", theme);
  } catch { /* private browsing: the choice simply is not kept */ }
  graph?.setTheme(theme);
  showTheme();
};
showTheme();
themeToggle?.addEventListener("click", () => {
  const root = document.documentElement;
  const theme = currentTheme() === "light" ? "dark" : "light";
  if (!prefersMotion || !document.startViewTransition) {
    setTheme(theme);
    return;
  }
  // The new colours spread out from the button, just far enough to reach the furthest corner.
  const { left, top, width, height } = themeToggle.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  root.style.setProperty("--theme-x", `${x}px`);
  root.style.setProperty("--theme-y", `${y}px`);
  root.style.setProperty("--theme-reach", `${Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))}px`);
  root.classList.add("is-switching-theme");
  const change = document.startViewTransition(() => setTheme(theme));
  change.ready.catch(() => {});
  change.finished.finally(() => root.classList.remove("is-switching-theme"));
});

// Hero graph, see hero-graph.js. Clicking a project opens the same case study as its card.
const graphCanvas = document.querySelector(".hero-art canvas");
const graph =
  graphCanvas &&
  createHeroGraph(graphCanvas, {
    animate: prefersMotion,
    theme: currentTheme(),
    translate: (name) => (currentLanguage === "de" ? germanTranslations[name] ?? name : name),
    onOpen: (id) => openCase(document.getElementById(id)),
  });
if (graph && !prefersMotion) {
  graph.feature("case-crisis");
  updateRotatingWord = graph.redraw;
}

if (prefersMotion && "IntersectionObserver" in window) {
  document.body.classList.add("has-motion");

  let heroVisible = true;
  const hero = document.querySelector(".hero");
  if (hero && graph) {
    new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      if (heroVisible) graph.play();
      else graph.pause();
    }).observe(hero);
    // The whole graph leans a little toward the cursor.
    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const rect = graphCanvas.getBoundingClientRect();
      graph.lean({ x: (event.clientX - rect.left) / rect.width - 0.5, y: (event.clientY - rect.top) / rect.height - 0.5 });
    });
    hero.addEventListener("pointerleave", () => graph.lean(null));
  }

  // Cycle the serif word in the headline. The graph turns to the project behind each word.
  const rotator = document.querySelector(".word-rotator");
  const words = {
    en: ["power grids.", "engineers.", "CNC machines.", "drone surveys.", "fine print."],
    de: ["Stromnetze.", "Ingenieurteams.", "CNC-Maschinen.", "Drohnenbilder.", "Kleingedrucktes."],
  };
  const wordProjects = ["case-crisis", "case-agentic", "case-hmi", "case-raven", "case-flagger"];
  let wordIndex = 0;
  // A long word shrinks a little rather than wrapping and pushing the page down.
  const fitWord = () => rotator.style.setProperty("--fit", Math.min(1, rotator.closest("h1").clientWidth / rotator.offsetWidth));
  const renderWord = () => {
    rotator.classList.remove("is-leaving");
    rotator.replaceChildren(
      ...[...words[currentLanguage][wordIndex]].map((character, index) => {
        const letter = document.createElement("span");
        // Each letter is its own box, and a box holding only a plain space would have no width.
        letter.textContent = character === " " ? "\u00a0" : character;
        letter.style.setProperty("--i", index);
        return letter;
      }),
    );
    fitWord();
    graph?.feature(wordProjects[wordIndex]);
  };
  if (rotator) {
    updateRotatingWord = () => {
      wordIndex = 0;
      renderWord();
    };
    updateRotatingWord();
    document.fonts?.ready.then(fitWord);
    window.addEventListener("resize", fitWord);
    window.setInterval(() => {
      // Hold still while nobody is looking, or while someone is exploring the graph.
      if (document.hidden || !heroVisible || graph?.isBusy) return;
      rotator.classList.add("is-leaving");
      window.setTimeout(() => {
        wordIndex = (wordIndex + 1) % wordProjects.length;
        renderWord();
      }, 420);
    }, 4200);
  }

  // Project artwork plays its story once, then keeps running only while it is on screen.
  const artObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        target.classList.toggle("is-playing", isIntersecting);
        if (isIntersecting) target.classList.add("is-seen");
      });
    },
    { threshold: 0.4 },
  );
  document.querySelectorAll(".project-art").forEach((art) => artObserver.observe(art));

  // Section titles and the portrait are uncovered once.
  const titleObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add("is-seen");
        observer.unobserve(target);
      });
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  document.querySelectorAll("main h2, .about-photo").forEach((element) => titleObserver.observe(element));
}

// Keep the language that was chosen earlier in this tab, here, in First Light or in the Francosphere.
const restoreLanguage = () => {
  try {
    const language = window.sessionStorage.getItem("language");
    if (["en", "de"].includes(language) && language !== currentLanguage) applyLanguage(language);
  } catch { /* private browsing */ }
};
restoreLanguage();
window.addEventListener("pageshow", (event) => event.persisted && restoreLanguage());
