import type { AiRole, Deliverable, Project, ProjectCategory, ProjectDates, ProjectOrigin, ProjectStatus } from '../types';

export const categories: { id: ProjectCategory; label: string }[] = [
  { id: 'pki-security', label: 'R&D et PKI' },
  { id: 'security-ops', label: 'Sécurité opérationnelle' },
  { id: 'sys-terminal', label: 'Systèmes et CLI' },
  { id: 'ai-augmented', label: 'Assisté par IA' },
  { id: 'foundations', label: 'Fondations' },
];

export const origins: { id: ProjectOrigin; label: string; badge: string }[] = [
  { id: 'academic', label: 'Académiques', badge: 'Projet académique' },
  { id: 'diploma', label: 'De diplôme', badge: 'Projet de diplôme' },
  { id: 'personal', label: 'Personnels', badge: 'Projet personnel' },
];

/** « Projet académique, S5 », ou null tant que le cadre n'est pas confirmé. */
export function originLabel(p: Pick<Project, 'origin' | 'semester'>): string | null {
  const origin = origins.find((o) => o.id === p.origin);
  if (!origin) return null;
  return p.semester ? `${origin.badge}, ${p.semester}` : origin.badge;
}

export const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** « 2025-06 » devient « juin 2025 ». */
export function formatMonth(month: string): string {
  const [year, m] = month.split('-').map(Number);
  return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year ?? 0, (m ?? 1) - 1, 1)));
}

/** « Début mars 2025, fin du MVP juin 2025 », ou null tant qu'aucune date n'est confirmée. */
export function datesLabel(dates: ProjectDates | undefined): string | null {
  if (!dates) return null;
  const parts = [
    dates.start && `Début ${formatMonth(dates.start)}`,
    dates.mvpEnd && `fin du MVP ${formatMonth(dates.mvpEnd)}`,
    dates.end && `fin ${formatMonth(dates.end)}`,
  ].filter((p): p is string => Boolean(p));
  const label = parts.join(', ');
  return label ? label.charAt(0).toUpperCase() + label.slice(1) : null;
}

export const aiRoleLabels: Record<AiRole, string> = {
  manual: 'Écrit à la main',
  'ai-assisted': 'Réalisé avec l’IA, spécifié et audité par moi',
};

export const statusLabels: Record<ProjectStatus, string> = {
  design: 'En conception',
  'in-progress': 'En cours',
  mvp: 'MVP terminé',
  done: 'Terminé',
};

export const deliverableLabels: Record<Deliverable, string> = {
  cdc: 'CDC',
  daf: 'DAF',
  dat: 'DAT',
  'data-model': 'MCD, MLD, MPD',
  sbom: 'SBOM',
  sca: 'SCA',
  'infra-tests': 'Tests de conteneurs',
};

// Faits issus de docs/05-contenu.md et des réponses de l'auteur (21/12/2026 et 27/12/2026). Ne rien ajouter sans confirmation.
export const projects: Project[] = [
  {
    id: 'cypki',
    title: 'cypki',
    subtitle: 'Une PKI en ligne de commande : créer, gérer et vérifier des certificats',
    category: 'pki-security',
    isFlagship: true,
    origin: 'diploma',
    status: 'mvp',
    dates: { start: '2026-04', mvpEnd: '2026-07' },
    stack: ['java', 'maven', 'bouncy-castle', 'picocli', 'junit', 'pki', 'x509', 'cli'],
    problem: "Piloter, inspecter et automatiser les opérations d’une infrastructure à clés publiques depuis un terminal : autorités racines et intermédiaires, certificats finaux, listes de révocation (CRL), signature et chiffrement de documents, diagnostic de la PKI.",
    decisions: [
      { choice: 'Architecture découpée en modules Maven', reason: 'Domaine, cryptographie, fichiers, services et ligne de commande sont séparés, pour isoler les responsabilités.' },
      { choice: 'Aucune clé privée écrite en clair', reason: 'L’écriture est refusée sans mot de passe. La clé est chiffrée en AES-256 (PKCS#8), puis le mot de passe est effacé de la mémoire.' },
      { choice: 'Chiffrement hybride des documents', reason: 'AES-256-GCM chiffre le contenu avec une clé à usage unique, que RSA-OAEP protège pour le destinataire.' },
      { choice: 'Résultats vérifiés avec OpenSSL', reason: 'Un outil indépendant confirme que les certificats et les chaînes sont conformes.' },
    ],
    mermaidDiagram: `flowchart TD
  CLI[CLI, Picocli] --> Services[Services métier]
  Shell[Shell interactif, JLine] --> Services
  Services --> Crypto[Cryptographie, Bouncy Castle]
  Services --> Stockage[(Stockage fichier)]
  Services --> Audit[Journal d’audit]
  Services --> Formats[Formats PEM, DER, PKCS#12]`,
    codeSnippet: {
      language: 'java',
      filename: 'KeyPairGeneratorService.java (extrait)',
      code: `public KeyPair generateRSA(int keySize) throws KeyGenerationException {
    if (keySize < AlgorithmConstants.MIN_RSA_KEY_SIZE) {
        throw new KeyGenerationException(
                "Taille de clé RSA insuffisante : " + keySize
                        + " bits. Minimum : " + AlgorithmConstants.MIN_RSA_KEY_SIZE);
    }
    try {
        KeyPairGenerator generator =
                KeyPairGenerator.getInstance(AlgorithmConstants.RSA, AlgorithmConstants.BC);
        generator.initialize(
                new RSAKeyGenParameterSpec(keySize, RSAKeyGenParameterSpec.F4),
                SECURE_RANDOM);
        return generator.generateKeyPair();
    } catch (NoSuchAlgorithmException | NoSuchProviderException
             | InvalidAlgorithmParameterException e) {
        throw new KeyGenerationException(
                "Échec génération RSA-" + keySize + ". BC initialisé ? "
                        + "Appeler BouncyCastleProviderInitializer.initialize() d'abord.", e);
    }
}

public BigInteger generateSerial() {
    return new BigInteger(128, SECURE_RANDOM).abs().setBit(0);
}`,
    },
    deliverables: ['cdc', 'daf', 'dat', 'data-model'],
    securityNotes: ['Clés RSA de moins de 2 048 bits refusées.', 'Révocation contrôlée à chaque niveau de la chaîne, et signature des CRL vérifiée avant usage.', '296 tests automatisés, dont des contrôles avec OpenSSL (décembre 2026).'],
  },
  {
    id: 'orchestrateur-pki',
    title: 'Orchestrateur PKI',
    subtitle: 'Une mini-autorité de certification en Bash, pilotée avec OpenSSL',
    category: 'pki-security',
    isFlagship: true,
    origin: 'personal',
    status: 'mvp',
    dates: { mvpEnd: '2026-02' },
    aiRole: 'ai-assisted',
    stack: ['bash', 'openssl', 'pki', 'x509', 'cli'],
    problem: 'Créer une autorité racine et une autorité intermédiaire, puis émettre, vérifier et révoquer des certificats X.509 serveur et client, sans base de données.',
    decisions: [
      { choice: 'OpenSSL plutôt qu’une cryptographie maison', reason: 'L’outil est éprouvé et fournit déjà le registre des certificats et la liste de révocation (CRL).' },
      { choice: 'Racine et intermédiaire séparées', reason: 'La racine ne signe que l’intermédiaire, qui ne peut pas créer d’autres autorités.' },
      { choice: 'Clés ECDSA', reason: 'Elles sont plus courtes que des clés RSA, à sécurité comparable.' },
      { choice: 'Droits fixés par l’autorité', reason: 'Une demande de certificat ne peut pas s’attribuer elle-même des droits.' },
    ],
    mermaidDiagram: `flowchart LR
  Utilisateur --> Script[pki.sh]
  Script --> OpenSSL
  OpenSSL --> Racine[CA racine]
  Racine --> Inter[CA intermédiaire]
  Inter --> Certificats[Certificats serveur et client]
  OpenSSL --> Registre[(Registre en fichier texte)]
  OpenSSL --> CRL[Liste de révocation]`,
    deliverables: [],
    securityNotes: [
      'Clés des autorités chiffrées en AES-256.',
      'Noms et domaines contrôlés avant tout appel à OpenSSL.',
      'Tests de bout en bout : émission, révocation, certificat étranger, injection, accès concurrent.',
      'Réservé au laboratoire : la clé racine reste en ligne et il n’y a pas d’OCSP.',
    ],
  },
  {
    id: 'labo-soc-wazuh',
    title: 'Laboratoire SOC avec Wazuh, pfSense et Sysmon',
    subtitle: 'Un serveur Wazuh, un pare-feu pfSense, des agents rattachés et la journalisation Windows enrichie par Sysmon',
    category: 'security-ops',
    isFlagship: false,
    stack: ['wazuh', 'pfsense', 'sysmon', 'vmware', 'virtualbox'],
    problem: 'Mettre en place une chaîne de supervision de sécurité : collecter les événements des machines, les centraliser et les analyser.',
    decisions: [],
    mermaidDiagram: `flowchart LR
  Poste[Poste Windows] -->|Sysmon| Agent[Agent Wazuh]
  Agent --> Serveur[Serveur Wazuh]
  Pare[Pare-feu pfSense] --> Serveur
  Serveur --> Tableau[Tableau de bord]`,
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'pentest-dvwa-metasploitable',
    title: 'Tests d’intrusion sur DVWA et Metasploitable',
    subtitle: 'Exploitation de vulnérabilités en laboratoire et rapports de tests d’intrusion rédigés avec un enseignant',
    category: 'security-ops',
    isFlagship: false,
    origin: 'academic',
    stack: ['metasploit', 'dvwa', 'metasploitable'],
    problem: 'Exploiter les vulnérabilités d’applications et de systèmes volontairement vulnérables, puis valider et documenter chaque intrusion. Services attaqués avec Metasploit : Telnet, SMB et HTTP.',
    decisions: [],
    deliverables: [],
    securityNotes: ['Tests réalisés uniquement en laboratoire, sur des cibles conçues pour cela.'],
  },
  {
    id: 'analyse-risques',
    title: 'Analyse de risques et threat modeling',
    subtitle: 'Une étude de cours selon ISO 27005, reliée au threat modeling et à la démarche DevSecOps',
    category: 'security-ops',
    isFlagship: false,
    origin: 'academic',
    stack: ['threat-modeling', 'iso-27005', 'iso-27001'],
    problem: 'Apprendre à mener une analyse de risques : identifier les menaces qui pèsent sur un système d’information, évaluer et traiter les risques, puis choisir les mesures adaptées.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'mini-cyber-range',
    title: 'Mini cyber range',
    subtitle: 'Un environnement isolé pour s’entraîner à l’attaque et à la défense',
    category: 'security-ops',
    isFlagship: false,
    origin: 'personal',
    status: 'design',
    stack: [],
    problem: 'Disposer d’un terrain d’entraînement isolé où rejouer des attaques et vérifier leur détection. Le projet est documenté ; sa réalisation attend des ressources matérielles suffisantes.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'gestion-scolaire',
    title: 'CentreExamens, gestion d’examens en terminal',
    subtitle: 'Candidats, examens, notes et bulletins : une application Java en terminal, en MVC avec DAO sur MySQL',
    category: 'sys-terminal',
    isFlagship: false,
    origin: 'academic',
    semester: 'S2',
    status: 'mvp',
    dates: { mvpEnd: '2025-07' },
    stack: ['java', 'maven', 'mysql', 'mvc', 'dao', 'cli'],
    problem: 'Gérer un centre d’examens depuis un terminal : inscrire les candidats, planifier les examens, saisir les notes, calculer les moyennes, le classement et les admis, puis exporter les bulletins en texte, CSV ou PDF.',
    decisions: [
      { choice: 'Architecture MVC avec une couche DAO', reason: 'Séparer les responsabilités : les écrans, les règles de calcul et les requêtes SQL ne se mélangent pas.' },
      { choice: 'Index sur les noms des candidats et les dates d’examen', reason: 'Accélérer les requêtes les plus fréquentes.' },
    ],
    deliverables: [],
    securityNotes: ['Requêtes SQL paramétrées (PreparedStatement) dans tous les DAO.'],
  },
  {
    id: 'scripts-sysadmin',
    title: 'Automatisation système en Bash, Python et PowerShell',
    subtitle: 'Sauvegardes SQL, expiration des certificats, audit système, et installation d’outils après vérification des prérequis',
    category: 'sys-terminal',
    isFlagship: false,
    aiRole: 'ai-assisted',
    stack: ['linux', 'bash', 'python', 'powershell', 'sqlite'],
    problem: 'Automatiser les sauvegardes de bases SQL, la surveillance des certificats et les contrôles système ; vérifier les prérequis d’un outil et l’installer quand c’est possible avant de lancer un script ; mettre en place un nouveau projet ; accélérer le quotidien (variables d’environnement, commande « mysqlite » pour SQLite).',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'infra-virtualisation',
    title: 'Installation de postes et virtualisation VMware et VirtualBox',
    subtitle: 'Matériel, mises à jour, tests d’architecture, partitionnement de disques et communication entre hyperviseurs',
    category: 'sys-terminal',
    isFlagship: false,
    stack: ['vmware', 'virtualbox'],
    problem: 'Installer et mettre à jour du matériel, tester une architecture, partitionner des disques et documenter, puis faire communiquer des machines virtuelles entre VMware et VirtualBox.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'notes-personnelles',
    title: 'Gestionnaire de notes et d’articles',
    subtitle: 'Une application React construite à partir de ses documents',
    category: 'ai-augmented',
    isFlagship: false,
    status: 'mvp',
    aiRole: 'ai-assisted',
    stack: ['react'],
    problem: "Vérifier qu’une spécification complète permet de confier l’implémentation à l’IA en gardant la maîtrise de l’architecture.",
    decisions: [],
    deliverables: ['cdc', 'daf', 'dat', 'data-model'],
    securityNotes: ['Revue de sécurité du code généré.'],
  },
  {
    id: 'quizy',
    origin: 'personal',
    title: 'Quizy',
    subtitle: 'Plateforme web et ligne de commande de quiz et d’examens blancs, en React et Node.js',
    category: 'ai-augmented',
    isFlagship: true,
    status: 'mvp',
    dates: { start: '2026-11', mvpEnd: '2026-12' },
    aiRole: 'ai-assisted',
    stack: ['javascript', 'react', 'vite', 'tailwind', 'nodejs', 'cli', 'github-actions', 'docker'],
    problem: 'Organiser ses révisions, dont celles du CEH, avec un vrai système : questions classées par domaine, cours et section, examens blancs fidèles à l’épreuve réelle et suivi des points faibles.',
    decisions: [
      { choice: 'Règles métier pures, partagées par le site et la CLI', reason: 'La ligne de commande réutilise le domaine sans dépendre du navigateur, et le domaine se teste seul.' },
      { choice: 'Un seul module autorisé à faire des requêtes réseau', reason: 'Une règle d’analyse statique le vérifie : aucune donnée ne part ailleurs par erreur.' },
      { choice: 'Tirage des examens blancs reproductible par graine', reason: 'Un examen peut être rejoué à l’identique, et les tests restent déterministes.' },
    ],
    mermaidDiagram: `flowchart LR
  Banques[(Banques JSON)] --> Service[bankService, seul module réseau]
  Service --> Web[Application React]
  Web --> Domaine[Domaine pur : tirage, score, examens]
  Web --> Formats[Formats : validation v1 et v2]
  CLI[CLI qz] --> Domaine
  CLI --> Formats`,
    deliverables: ['cdc', 'daf', 'dat', 'sbom', 'sca'],
    securityNotes: [
      'Analyse statique (Semgrep, CodeQL), des dépendances (npm audit, Trivy), des secrets (Gitleaks) et tests dynamiques (OWASP ZAP) en CI.',
      'Actions GitHub épinglées par empreinte de commit.',
      'Modèle de menaces et registre de 31 risques.',
    ],
    repoUrl: 'https://github.com/Marc-Stj7/quizy-platform',
  },
  {
    id: 'discovery-of-css',
    origin: 'personal',
    title: 'DiscoveryOfCSS',
    subtitle: 'Une exploration de CSS avec Angular',
    category: 'ai-augmented',
    isFlagship: false,
    aiRole: 'ai-assisted',
    stack: ['css', 'angular'],
    problem: 'Approfondir CSS et l’intégration web moderne, et apprendre à cartographier la structure d’une page.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'theportfolio',
    title: 'theportfolio',
    subtitle: 'Ce site : un terminal interactif et un coffre recruteur chiffré, avec une version à API en cours de développement',
    category: 'ai-augmented',
    isFlagship: false,
    origin: 'personal',
    status: 'in-progress',
    aiRole: 'ai-assisted',
    stack: ['react', 'typescript', 'tailwind', 'vite', 'fastify', 'postgresql', 'github-actions'],
    problem: "Présenter un profil de façon vérifiable : des projets documentés, des coordonnées protégées contre le scraping et aucun fait inventé.",
    decisions: [
      { choice: 'Site statique React, sans serveur', reason: "Hébergement gratuit sur GitHub Pages et aucune surface d’attaque côté serveur." },
      { choice: 'Coffre recruteur chiffré dans le navigateur', reason: "Un code par recruteur, une clé de données commune, tout en mémoire : rien dans le stockage du navigateur." },
      { choice: 'CSP en balise meta et en en-têtes Nginx', reason: "GitHub Pages n’accepte pas d’en-têtes personnalisés : la même politique est portée aux deux endroits." },
      { choice: 'Version complète (en cours) : API Fastify et PostgreSQL, statique d’abord', reason: "Les visiteurs lisent toujours le catalogue statique ; l’API ne servira qu’au contact, aux statistiques et à l’administration, donc la mise en veille d’un hébergement gratuit ne gêne personne." },
    ],
    deliverables: ['cdc', 'daf', 'dat', 'data-model', 'sbom'],
    securityNotes: ['Audit des dépendances npm et SBOM CycloneDX à chaque build.', 'Actions GitHub épinglées par empreinte de commit.'],
    repoUrl: 'https://github.com/Marc-Stj7/Marc-Stj7.github.io',
  },
  {
    id: 'smartmaterio',
    title: 'SmartMaterio',
    subtitle: 'Une plateforme de location de matériel audiovisuel : API Spring Boot et frontend Angular 18, sur MySQL',
    category: 'foundations',
    isFlagship: false,
    origin: 'academic',
    semester: 'S3',
    status: 'mvp',
    dates: { mvpEnd: '2026-03' },
    stack: ['php', 'java', 'spring-boot', 'angular', 'typescript', 'mysql'],
    documentsAbsence: 'private-repo',
    problem: 'Faire évoluer une première version en PHP vers une API REST et un frontend séparés : catalogue de matériel filtrable, réservation par dates, suivi des réservations et tableau de bord d’administration. Travail de groupe : j’ai assuré la mise en place et l’assemblage des travaux.',
    decisions: [
      { choice: 'Contrôle des chevauchements côté serveur', reason: 'Une réservation est refusée si le matériel est déjà pris sur la période, quel que soit l’écran utilisé.' },
      { choice: 'E-mails de confirmation asynchrones', reason: 'L’envoi ne bloque pas la réponse à l’utilisateur.' },
      { choice: 'Base H2 en développement, MySQL en production', reason: 'Le projet démarre sans rien configurer sur un nouveau poste.' },
    ],
    deliverables: ['daf', 'dat'],
    securityNotes: ['Authentification par jeton JWT et mots de passe hachés avec BCrypt.', 'Routes d’administration réservées au rôle administrateur.'],
  },
  {
    id: 'ecopoint',
    title: 'EcoPoint',
    subtitle: 'Une application Android de pointage en Java et XML',
    category: 'foundations',
    isFlagship: false,
    origin: 'academic',
    semester: 'S3',
    status: 'mvp',
    stack: ['java', 'android', 'xml'],
    problem: 'Valider les notions Android (structure du projet, organisation des dossiers, gestionnaire de paquets, particularités de la plateforme) à travers une application de pointage.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'site-voitures',
    title: 'Site de présentation et de vente de voitures',
    subtitle: 'Le premier site en HTML, CSS et JavaScript, et la découverte de la génération de code par IA',
    category: 'foundations',
    isFlagship: false,
    aiRole: 'ai-assisted',
    stack: ['html', 'css', 'javascript'],
    problem: 'Apprendre les bases du web avec un premier site, et découvrir ce que des outils comme ChatGPT permettent de produire rapidement.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
];
