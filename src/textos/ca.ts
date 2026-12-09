// Tots els textos de la interfície, en un sol lloc per poder-los repassar.

export const t = {
  app: "Entrenos",
  carregant: "Carregant…",

  navegacio: {
    etiqueta: "Seccions",
    entrenaments: "Entrenaments",
    plantilles: "Plantilles en blanc",
  },

  noTrobat: {
    titol: "Aquesta pàgina no existeix",
    text: "Pot ser que l'adreça estigui mal escrita.",
    tornar: "Anar als meus entrenaments",
  },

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
    desat: "Guardat automàticament",
    titol: "Títol de l'entrenament",
    data: "Data",
    equip: "Equip o categoria",
    equipExemple: "p. ex. Cadet masculí",
    durada: "Durada prevista",
    objectius: "Objectius",
    material: "Material",
    min: "min",
    total: (suma: number, previst: number | null) =>
      previst ? `${suma} de ${previst} min` : `${suma} min en total`,
    passat: (n: number) => `Et passes de ${n} min`,
    exercicis: "Exercicis",
    afegir: "+ Afegir exercici",
    capExercici: "Encara no hi ha cap exercici.",
  },

  plantilles: {
    titol: "Plantilles en blanc",
    descripcio: "Fulls per imprimir i omplir a mà.",
    nova: "Nova plantilla",
    buida: "Encara no tens cap plantilla. Crea'n una: començarà com el full de la llibreta i la podràs canviar.",
    nomPerDefecte: "Full de llibreta",
    senseNom: "Sense nom",
    copia: "(còpia)",
    peces: (n: number) => (n === 1 ? "1 peça" : `${n} peces`),
    duplicar: "Duplicar",
    esborrar: "Esborrar",
    esborrarTitol: "Esborrar la plantilla?",
    esborrarText: (nom: string) => `«${nom}» s'esborrarà per sempre i no es podrà recuperar.`,
  },

  editorPlantilla: {
    noTrobada: "Aquesta plantilla no existeix o s'ha esborrat.",
    nom: "Nom de la plantilla",
    imprimir: "Imprimir plantilla",
    afegir: "Afegir al full",
    peces: {
      mitjaPista: "Mitja pista",
      pistaSencera: "Pista sencera",
      linies: "Línies per escriure",
      quadricula: "Quadrícula",
      capcalera: "Capçalera",
    },
    desfer: "Desfer",
    girar: "Girar 90°",
    duplicar: "Duplicar peça",
    esborrar: "Esborrar peça",
    buidar: "Buidar el full",
    buidarTitol: "Buidar el full?",
    buidarText: "Es llevaran totes les peces. Ho podràs desfer amb Ctrl+Z mentre no surtis d'aquesta pàgina.",
    buidarConfirmar: "Sí, buidar",
    llibreta: "Tornar al full de llibreta",
    llibretaTitol: "Tornar al full de llibreta?",
    llibretaText:
      "Les peces actuals se substituiran per les del full de llibreta. Ho podràs desfer amb Ctrl+Z mentre no surtis d'aquesta pàgina.",
    llibretaConfirmar: "Sí, tornar-hi",
    ajuda:
      "Arrossega una peça per moure-la i el quadradet de la cantonada per canviar-ne la mida. Tot s'ajusta a una quadrícula de 5 mm. Les pistes es poden girar (tecla R). Supr esborra, Ctrl+Z desfà.",
    capcalera: {
      entrenament: "Entrenament",
      data: "Data",
      equip: "Equip",
      durada: "Durada",
      objectius: "Objectius",
      material: "Material",
    },
  },

  impressio: {
    imprimir: "Imprimir entrenament",
    imprimirAra: "Imprimir o guardar en PDF",
    tornar: "← Tornar a l'entrenament",
    consell: "Per guardar-lo en PDF, tria l'opció de PDF com a destinació al diàleg d'impressió. Paper A4 vertical.",
    data: "Data",
    equip: "Equip",
    durada: "Durada",
    objectius: "Objectius",
    material: "Material",
    exercicis: (n: number) => `${n} min d'exercicis`,
    senseExercicis:
      "Aquest entrenament encara no té exercicis: només s'imprimirà la capçalera. Torna a l'entrenament per afegir-ne.",
  },

  bloc: {
    nom: "Nom de l'exercici",
    minuts: "Minuts",
    explicacio: "Explicació",
    explicacioAjuda: "Com es fa, normes, variants…",
    pista: "Pista",
    pistes: { cap: "Sense pista", mitja: "Mitja pista", sencera: "Pista sencera" },
    mida: "Mida del dibuix",
    mides: { petit: "Petit", mitja: "Mitjà", gran: "Gran" },
    linies: "Línies per escriure",
    pujar: "Pujar",
    baixar: "Baixar",
    arrossegar: "Arrossega per canviar l'ordre",
    duplicar: "Duplicar",
    esborrar: "Esborrar",
    dibuixar: "Clica per dibuixar",
    editarDibuix: "Editar el dibuix",
  },

  editor: {
    fet: "Fet",
    desfer: "Desfer",
    esborrar: "Esborrar",
    netejar: "Buidar el dibuix",
    jugadors: "Jugadors",
    objectes: "Objectes",
    linies: "Línies",
    figures: "Figures",
    eines: {
      seleccionar: "Seleccionar",
      atacant: "Atacant",
      defensor: "Defensor",
      pilota: "Pilota",
      con: "Con",
      entrenador: "Entrenador",
      moviment: "Desplaçament",
      passada: "Passada",
      bot: "Bot",
      bloqueig: "Bloqueig",
      linia: "Línia",
      rectangle: "Rectangle",
      cercle: "Cercle",
      triangle: "Triangle",
    },
    ajuda: {
      seleccionar:
        "Clica un element per seleccionar-lo i arrossega'l per moure'l. A les línies, arrossega els extrems o el punt del mig per corbar-les. Supr esborra, Ctrl+Z desfà.",
      punt: "Clica a la pista per posar-lo. Pots posar-ne tants com vulguis; Esc per tornar a Seleccionar.",
      linia: "Arrossega des d'on comença fins on acaba. Després la podràs corbar amb el punt del mig.",
      figura: "Arrossega per dibuixar-la.",
    },
    netejarTitol: "Buidar el dibuix?",
    netejarText: "S'esborraran tots els elements d'aquest dibuix. Ho podràs desfer amb Ctrl+Z mentre l'editor estigui obert.",
    netejarConfirmar: "Sí, buidar",
  },

  esborrarBloc: {
    titol: "Esborrar l'exercici?",
    text: (nom: string) => `«${nom}» s'esborrarà amb el seu dibuix.`,
    senseNom: "Aquest exercici",
    confirmar: "Sí, esborrar",
  },

  canviarPista: {
    titol: "Canviar la pista?",
    text: "Si canvies el tipus de pista, s'esborrarà el dibuix d'aquest exercici.",
    confirmar: "Sí, canviar",
  },

  avisos: {
    "sense-emmagatzematge":
      "Aquest navegador no deixa guardar dades: el que facis no es guardarà. Prova d'obrir la pàgina en una finestra normal (no privada).",
    illegible:
      "No s'han pogut llegir els entrenaments guardats. S'ha guardat una còpia a part i s'ha començat de nou.",
    "versio-futura":
      "Aquestes dades són d'una versió més nova d'Entrenos. Recarrega la pàgina per actualitzar-la.",
    "error-desant": "No s'ha pogut guardar l'últim canvi. Pot ser que el navegador no tengui espai.",
  },
} as const;
