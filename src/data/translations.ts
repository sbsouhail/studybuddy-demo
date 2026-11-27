import type { SampleNote, UILanguage } from '../types/quiz';

export interface Translations {
  nav: {
    create: string;
    activeQuiz: string;
    history: string;
    switchLanguageLabel: string;
    switchLanguageAria: string;
  };
  notes: {
    heading: string;
    subtitle: string;
    label: string;
    placeholder: string;
    words: string;
    characters: string;
    minHint: string;
    readyHint: string;
    uploadFile: string;
    clearNotes: string;
    quizLanguageLabel: string;
    langAuto: string;
    langEn: string;
    langFr: string;
    generateCta: string;
    generatingCta: string;
    generatingStage1: string;
    generatingStage2: string;
    generatingStage3: string;
    samplesHeading: string;
    samplesSubheading: string;
    useSample: string;
    groundingHeading: string;
    groundingItems: [string, string, string];
    fileReadError: string;
    unsupportedFileError: string;
  };
  quiz: {
    questionOf: (current: number, total: number) => string;
    answeredCount: (answered: number, total: number) => string;
    scoreSoFar: (correct: number, answered: number) => string;
    correctLabel: string;
    incorrectLabel: string;
    explanationHeading: string;
    fromNotesLabel: string;
    nextQuestion: string;
    finishQuiz: string;
    previousQuestion: string;
    keyboardHint: string;
    backToNotes: string;
    selectHint: string;
    optionChosen: string;
    correctAnswerTag: string;
  };
  results: {
    heading: string;
    scoreLabel: string;
    correctOutOf: (score: number, total: number) => string;
    retakeQuiz: string;
    regenerateQuiz: string;
    regenerating: string;
    newNotes: string;
    reviewHeading: string;
    filterAll: (count: number) => string;
    filterMissed: (count: number) => string;
    filterCorrect: (count: number) => string;
    emptyFilterMissed: string;
    emptyFilterCorrect: string;
    yourAnswer: string;
    correctAnswer: string;
    fromNotes: string;
    feedbackExcellent: string;
    feedbackStrong: string;
    feedbackGood: string;
    feedbackKeepStudying: string;
  };
  history: {
    heading: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    emptyCta: string;
    questionsCount: (count: number) => string;
    notCompleted: string;
    bestScore: (score: number, total: number) => string;
    retake: string;
    loadNotes: string;
    remove: string;
    clearAll: string;
  };
  common: {
    retry: string;
    english: string;
    french: string;
  };
}

export const TRANSLATIONS: Record<UILanguage, Translations> = {
  en: {
    nav: {
      create: 'New Quiz',
      activeQuiz: 'Current Quiz',
      history: 'Saved Quizzes',
      switchLanguageLabel: 'Français',
      switchLanguageAria: 'Switch interface language to French',
    },
    notes: {
      heading: 'Turn your lecture notes into a 10-question practice quiz',
      subtitle:
        'Paste your course notes below. Every question and explanation uses only facts present in your text—never outside assumptions.',
      label: 'Course notes',
      placeholder:
        'Paste your lecture notes, chapter summary, or reading outline here (at least one full paragraph for 10 distinct questions)...',
      words: 'words',
      characters: 'characters',
      minHint: 'Add at least 80 characters to generate a quiz',
      readyHint: 'Ready for a 10-question quiz',
      uploadFile: 'Import .txt / .md',
      clearNotes: 'Clear',
      quizLanguageLabel: 'Quiz language',
      langAuto: 'Match notes',
      langEn: 'English',
      langFr: 'Français',
      generateCta: 'Generate 10-question quiz',
      generatingCta: 'Building your quiz…',
      generatingStage1: 'Reading your course notes…',
      generatingStage2: 'Selecting 10 distinct facts strictly from the text…',
      generatingStage3: 'Writing answer choices and note-grounded explanations…',
      samplesHeading: 'Try with sample university notes',
      samplesSubheading: 'Load an example lecture extract to test StudyBuddy right away.',
      useSample: 'Load notes',
      groundingHeading: 'Strict note grounding',
      groundingItems: [
        '10 multiple-choice questions built strictly from your pasted notes.',
        'Short explanation for every answer citing the matching passage.',
        'Instant feedback after each choice and a complete score review at the end.',
      ],
      fileReadError: 'Could not read that file. Please try pasting your notes directly.',
      unsupportedFileError: 'Please choose a plain text (.txt) or Markdown (.md) file.',
    },
    quiz: {
      questionOf: (current, total) => `Question ${current} of ${total}`,
      answeredCount: (answered, total) => `${answered}/${total} answered`,
      scoreSoFar: (correct, answered) => `${correct}/${answered} correct`,
      correctLabel: 'Correct answer',
      incorrectLabel: 'Incorrect answer',
      explanationHeading: 'Why this is correct',
      fromNotesLabel: 'From your notes',
      nextQuestion: 'Next question',
      finishQuiz: 'See final score',
      previousQuestion: 'Previous',
      keyboardHint: 'Keys 1–4 to answer · Enter to continue',
      backToNotes: 'Edit notes',
      selectHint: 'Choose one answer to reveal the explanation.',
      optionChosen: 'Your choice',
      correctAnswerTag: 'Correct',
    },
    results: {
      heading: 'Quiz complete',
      scoreLabel: 'Final score',
      correctOutOf: (score, total) => `${score} of ${total} correct`,
      retakeQuiz: 'Retake this quiz',
      regenerateQuiz: 'New questions from same notes',
      regenerating: 'Generating new set…',
      newNotes: 'Paste new notes',
      reviewHeading: 'Answer review',
      filterAll: (count) => `All (${count})`,
      filterMissed: (count) => `Missed (${count})`,
      filterCorrect: (count) => `Correct (${count})`,
      emptyFilterMissed: 'You did not miss any questions in this quiz.',
      emptyFilterCorrect: 'No correct answers in this attempt yet—review the explanations below and try again.',
      yourAnswer: 'Your answer',
      correctAnswer: 'Correct answer',
      fromNotes: 'From your notes',
      feedbackExcellent:
        'Outstanding mastery. You recalled nearly every fact from your notes accurately.',
      feedbackStrong:
        'Strong grasp of the material. Review the few missed explanations below to lock them in.',
      feedbackGood:
        'Solid progress. Focus on the missed items below—each explanation points straight back to your notes.',
      feedbackKeepStudying:
        'Good first pass. Read through each grounded explanation below, then retake the quiz to test recall.',
    },
    history: {
      heading: 'Saved quizzes',
      subtitle: 'Quizzes generated in this browser are saved locally so you can retake them before exams.',
      emptyTitle: 'No saved quizzes yet',
      emptyBody: 'Generate your first 10-question quiz from your course notes and it will appear here.',
      emptyCta: 'Create a quiz',
      questionsCount: (count) => `${count} questions`,
      notCompleted: 'Not completed yet',
      bestScore: (score, total) => `Last score: ${score}/${total}`,
      retake: 'Practice quiz',
      loadNotes: 'Open notes',
      remove: 'Remove',
      clearAll: 'Clear history',
    },
    common: {
      retry: 'Try again',
      english: 'English',
      french: 'French',
    },
  },
  fr: {
    nav: {
      create: 'Nouveau quiz',
      activeQuiz: 'Quiz en cours',
      history: 'Historique',
      switchLanguageLabel: 'English',
      switchLanguageAria: 'Passer l’interface en anglais',
    },
    notes: {
      heading: 'Transformez vos notes de cours en quiz de 10 questions',
      subtitle:
        'Collez vos notes ci-dessous. Chaque question et chaque explication repose uniquement sur les faits présents dans votre texte.',
      label: 'Notes de cours',
      placeholder:
        'Collez ici vos notes de cours, résumé de chapitre ou fiche de révision (au moins un paragraphe complet pour 10 questions distinctes)...',
      words: 'mots',
      characters: 'caractères',
      minHint: 'Ajoutez au moins 80 caractères pour générer un quiz',
      readyHint: 'Prêt pour un quiz de 10 questions',
      uploadFile: 'Importer .txt / .md',
      clearNotes: 'Effacer',
      quizLanguageLabel: 'Langue du quiz',
      langAuto: 'Langue des notes',
      langEn: 'English',
      langFr: 'Français',
      generateCta: 'Générer le quiz (10 questions)',
      generatingCta: 'Création du quiz…',
      generatingStage1: 'Lecture attentive de vos notes…',
      generatingStage2: 'Sélection de 10 faits précis tirés du texte…',
      generatingStage3: 'Rédaction des choix et des courtes explications…',
      samplesHeading: 'Tester avec un extrait de cours',
      samplesSubheading: 'Chargez une fiche universitaire prête à l’emploi pour essayer StudyBuddy.',
      useSample: 'Charger',
      groundingHeading: 'Fidélité stricte à vos notes',
      groundingItems: [
        '10 questions à choix multiples tirées uniquement de vos notes collées.',
        'Une courte explication pour chaque réponse avec le passage correspondant.',
        'Correction immédiate question par question et score détaillé à la fin.',
      ],
      fileReadError: 'Impossible de lire ce fichier. Essayez de coller vos notes directement.',
      unsupportedFileError: 'Veuillez sélectionner un fichier texte (.txt) ou Markdown (.md).',
    },
    quiz: {
      questionOf: (current, total) => `Question ${current} sur ${total}`,
      answeredCount: (answered, total) => `${answered}/${total} répondues`,
      scoreSoFar: (correct, answered) => `${correct}/${answered} bonnes réponses`,
      correctLabel: 'Bonne réponse',
      incorrectLabel: 'Réponse incorrecte',
      explanationHeading: 'Explication',
      fromNotesLabel: 'Tiré de vos notes',
      nextQuestion: 'Question suivante',
      finishQuiz: 'Voir mon score final',
      previousQuestion: 'Précédente',
      keyboardHint: 'Touches 1–4 pour répondre · Entrée pour continuer',
      backToNotes: 'Modifier les notes',
      selectHint: 'Sélectionnez une réponse pour afficher l’explication.',
      optionChosen: 'Votre choix',
      correctAnswerTag: 'Exact',
    },
    results: {
      heading: 'Quiz terminé',
      scoreLabel: 'Score final',
      correctOutOf: (score, total) => `${score} sur ${total} bonnes réponses`,
      retakeQuiz: 'Refaire ce quiz',
      regenerateQuiz: 'Nouvelles questions (mêmes notes)',
      regenerating: 'Génération en cours…',
      newNotes: 'Coller de nouvelles notes',
      reviewHeading: 'Correction détaillée',
      filterAll: (count) => `Toutes (${count})`,
      filterMissed: (count) => `À revoir (${count})`,
      filterCorrect: (count) => `Réussies (${count})`,
      emptyFilterMissed: 'Aucune erreur sur ce quiz — bravo !',
      emptyFilterCorrect:
        'Aucune bonne réponse sur cet essai : parcourez les explications ci-dessous puis recommencez.',
      yourAnswer: 'Votre réponse',
      correctAnswer: 'Bonne réponse',
      fromNotes: 'Tiré de vos notes',
      feedbackExcellent:
        'Excellente maîtrise. Vous avez retenu presque tous les éléments clés de vos notes.',
      feedbackStrong:
        'Très bonne compréhension. Relisez les quelques points manqués ci-dessous pour les consolider.',
      feedbackGood:
        'Bon début de révision. Concentrez-vous sur les erreurs ci-dessous grâce aux extraits de votre cours.',
      feedbackKeepStudying:
        'Premier passage utile. Parcourez chaque explication tirée de vos notes, puis refaites le quiz.',
    },
    history: {
      heading: 'Quiz enregistrés',
      subtitle:
        'Les quiz générés sur cet appareil sont conservés localement pour réviser facilement avant vos examens.',
      emptyTitle: 'Aucun quiz enregistré',
      emptyBody: 'Générez votre premier quiz de 10 questions à partir de vos notes pour le retrouver ici.',
      emptyCta: 'Créer un quiz',
      questionsCount: (count) => `${count} questions`,
      notCompleted: 'Non terminé',
      bestScore: (score, total) => `Dernier score : ${score}/${total}`,
      retake: 'Lancer le quiz',
      loadNotes: 'Voir les notes',
      remove: 'Supprimer',
      clearAll: 'Tout effacer',
    },
    common: {
      retry: 'Réessayer',
      english: 'Anglais',
      french: 'Français',
    },
  },
};

export const SAMPLE_NOTES: Record<UILanguage, SampleNote[]> = {
  en: [
    {
      id: 'en-bio',
      subject: 'Cell Biology',
      title: 'Cellular Respiration & ATP Yield',
      summary: 'Glycolysis, pyruvate oxidation, citric acid cycle, and oxidative phosphorylation.',
      wordCount: 245,
      language: 'en',
      content: `BIO 201 — Lecture 7: Cellular Respiration

Cellular respiration is the catabolic pathway by which eukaryotic cells convert chemical energy stored in glucose into adenosine triphosphate (ATP). The overall summary equation consumes one molecule of glucose (C6H12O6) and six molecules of oxygen (O2) to yield six molecules of carbon dioxide (CO2), six molecules of water (H2O), and roughly 30 to 32 ATP molecules.

Stage 1: Glycolysis occurs in the cytosol and does not require oxygen (anaerobic). One 6-carbon glucose molecule is split into two 3-carbon pyruvate molecules. Glycolysis invests 2 ATP in the energy-investment phase and produces 4 ATP in the payoff phase, giving a net gain of 2 ATP and 2 NADH per glucose.

Stage 2: Pyruvate Oxidation takes place inside the mitochondrial matrix when oxygen is present. Each pyruvate loses one carbon as CO2, is oxidized to form 1 NADH, and binds to coenzyme A to produce acetyl-CoA.

Stage 3: The Citric Acid Cycle (Krebs cycle) also runs in the mitochondrial matrix. Because one glucose produces two acetyl-CoA molecules, the cycle turns twice per glucose. Together, the two turns generate 2 ATP (via substrate-level phosphorylation), 6 NADH, 2 FADH2, and release 4 CO2 molecules.

Stage 4: Oxidative Phosphorylation takes place across the inner mitochondrial membrane. Electrons from NADH and FADH2 travel through the electron transport chain (Complexes I through IV), pumping protons (H+) from the matrix into the intermembrane space to build an electrochemical gradient called the proton-motive force. Oxygen acts as the final electron acceptor at Complex IV, combining with electrons and protons to form water. Protons then flow back into the matrix through ATP synthase (chemiosmosis), driving the synthesis of approximately 26 to 28 ATP molecules.`,
    },
    {
      id: 'en-econ',
      subject: 'Microeconomics',
      title: 'Price Elasticity of Demand',
      summary: 'Elastic vs. inelastic demand, determinants, and total revenue effects.',
      wordCount: 224,
      language: 'en',
      content: `ECON 102 — Week 4: Price Elasticity of Demand

Price elasticity of demand (PED) measures how strongly the quantity demanded of a good responds to a change in its price. It is calculated as the percentage change in quantity demanded divided by the percentage change in price. Economists typically use the absolute value (ignoring the negative sign) when classifying demand.

Demand is classified as elastic when the absolute value of PED is greater than 1, meaning quantity demanded changes proportionally more than price. Demand is inelastic when PED is less than 1, meaning consumers are relatively insensitive to price changes. Unit elastic demand occurs when PED equals exactly 1. Perfectly inelastic demand (PED = 0) appears as a vertical demand curve, whereas perfectly elastic demand (PED = infinity) appears as a horizontal curve.

Four main determinants shape price elasticity of demand:
1. Availability of close substitutes: Goods with many close substitutes (such as specific brands of breakfast cereal) have more elastic demand than goods with few substitutes (such as insulin).
2. Necessities versus luxuries: Necessities tend to have inelastic demand, while luxury items tend to have elastic demand.
3. Definition of the market: Narrowly defined markets (e.g., vanilla ice cream) have more elastic demand than broadly defined markets (e.g., food in general).
4. Time horizon: Demand becomes more elastic over longer time horizons because consumers have more time to adjust their habits and find alternatives.

Relationship with Total Revenue (TR = Price × Quantity): When demand is inelastic, raising the price increases total revenue because the drop in quantity is smaller proportionally than the price hike. When demand is elastic, raising the price reduces total revenue.`,
    },
  ],
  fr: [
    {
      id: 'fr-psych',
      subject: 'Psychologie cognitive',
      title: 'Les systèmes de mémoire humaine',
      summary: 'Mémoire sensorielle, mémoire de travail (Baddeley) et mémoire à long terme.',
      wordCount: 252,
      language: 'fr',
      content: `PSY 104 — Cours 5 : Architecture de la mémoire humaine

Les modèles classiques de la psychologie cognitive distinguent trois grands systèmes de stockage : la mémoire sensorielle, la mémoire de travail et la mémoire à long terme.

1. La mémoire sensorielle retient très brièvement les informations perceptives brutes. Elle comprend la mémoire iconique (visuelle), qui dure environ 250 à 500 millisecondes, et la mémoire échoïque (auditive), qui peut persister entre 2 et 4 secondes. Sans attention sélective, ces traces s'effacent rapidement.

2. La mémoire de travail (anciennement appelée mémoire à court terme) maintient et manipule activement l'information pendant quelques secondes. Selon le modèle de Baddeley et Hitch (1974), complété en 2000, elle se compose de quatre éléments : l'administrateur central (qui coordonne l'attention), la boucle phonologique (traitement verbal et auditif), le calepin visuo-spatial (images mentales et positions) et le tampon épisodique (qui intègre les informations issues des différents registres avec la mémoire à long terme). Sa capacité limitée est d'environ 4 blocs d'information (chunks) selon Cowan, ou 7 ± 2 éléments selon George Miller (1956).

3. La mémoire à long terme possède une capacité quasi illimitée et se divise en deux catégories principales :
- La mémoire déclarative (ou explicite), accessible à la conscience, qui regroupe la mémoire épisodique (souvenirs personnels situés dans le temps et l'espace) et la mémoire sémantique (connaissances générales et vocabulaire).
- La mémoire non déclarative (ou implicite), qui inclut la mémoire procédurale (savoir-faire moteurs comme faire du vélo) et les effets d'amorçage.

Sur le plan cérébral, l'hippocampe joue un rôle déterminant dans la consolidation des nouveaux souvenirs déclaratifs, mais n'est pas le lieu de stockage des habiletés procédurales.`,
    },
    {
      id: 'fr-hist',
      subject: 'Histoire contemporaine',
      title: 'La Révolution industrielle en Europe',
      summary: 'Première et deuxième phases, machine à vapeur, charbon, chemins de fer et urbanisation.',
      wordCount: 238,
      language: 'fr',
      content: `HIST 210 — Chapitre 3 : Les révolutions industrielles (1760–1914)

La première révolution industrielle débute en Grande-Bretagne vers 1760 avant de se diffuser en Belgique, en France et dans les États allemands au cours du XIXe siècle. Elle repose principalement sur le charbon comme source d'énergie, la métallurgie du fer et la mécanisation de l'industrie textile (notamment le coton). L'amélioration décisive de la machine à vapeur par James Watt en 1769 permet d'installer les usines loin des cours d'eau et de multiplier la puissance mécanique disponible.

À partir des années 1830, le développement des chemins de fer transforme l'économie européenne : la ligne Liverpool–Manchester inaugurée en 1830 symbolise cette mutation. Le rail abaisse fortement les coûts de transport, stimule la sidérurgie et unifie les marchés nationaux.

La deuxième révolution industrielle, qui s'affirme à partir des années 1870–1880, s'appuie sur de nouvelles énergies — l'électricité et le pétrole — ainsi que sur l'acier (grâce au procédé Bessemer), la chimie industrielle et le moteur à explosion. L'Allemagne et les États-Unis rattrapent alors puis dépassent la Grande-Bretagne dans plusieurs secteurs de pointe.

Sur le plan social, l'industrialisation provoque un exode rural massif et une urbanisation rapide. Deux nouvelles classes sociales se structurent : la bourgeoisie industrielle, propriétaire du capital et des usines, et le prolétariat ouvrier, soumis au travail salarié en manufacture, souvent dans des conditions difficiles (journées de 12 à 15 heures au milieu du XIXe siècle). Ces tensions favorisent la naissance des syndicats et des premières lois sociales encadrant notamment le travail des enfants.`,
    },
  ],
};
