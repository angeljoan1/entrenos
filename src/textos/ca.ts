// Tots els textos de la interfície, en un sol lloc per poder-los repassar.

export const t = {
  app: "Entrenos",
  carregant: "Carregant…",

  llista: {
    titol: "Els meus entrenaments",
    nou: "Nou entrenament",
    buida: "Encara no tens cap entrenament.",
    buidaAjuda: "Crea'n un i el podràs preparar a l'ordinador i imprimir-lo.",
    senseTitol: "Sense títol",
    senseData: "Sense data",
    duplicar: "Duplicar",
    esborrar: "Esborrar",
    exercicis: (n: number) => (n === 1 ? "1 exercici" : `${n} exercicis`),
    minuts: (n: number) => `${n} min`,
  },

  esborrar: {
    titol: "Esborrar l'entrenament?",
    text: (nom: string) => `«${nom}» s'esborrarà per sempre i no es podrà recuperar.`,
    confirmar: "Sí, esborrar",
    cancelar: "Cancel·lar",
  },

  sessio: {
    tornar: "← Els meus entrenaments",
    noTrobada: "Aquest entrenament no existeix o s'ha esborrat.",
    enConstruccio: "L'editor de l'entrenament arriba a la propera fase.",
  },

  avisos: {
    "sense-emmagatzematge":
      "Aquest navegador no deixa desar dades: el que facis no es guardarà. Prova d'obrir la pàgina en una finestra normal (no privada).",
    illegible:
      "No s'han pogut llegir els entrenaments desats. S'ha guardat una còpia a part i s'ha començat de nou.",
    "versio-futura":
      "Aquestes dades són d'una versió més nova de l'app. Recarrega la pàgina per actualitzar-la.",
    "error-desant": "No s'ha pogut desar l'últim canvi. Pot ser que el navegador no tengui espai.",
  },
} as const;
