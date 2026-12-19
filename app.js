"use strict";

(function () {
  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      // The portal remains usable when storage is blocked or full.
    }
  }

  function readJsonStorage(key, fallback) {
    try {
      var raw = readStorage(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  var storedFavorites = readJsonStorage("pi_favorites", []);
  var storedChecklist = readJsonStorage("pi_checklist", {});
  var data = [];
  var loadFailed = false;
  var meta = {};
  var page = 1;
  var pageSize = 10;
  var submittedQuery = "";
  var favorites = new Set(Array.isArray(storedFavorites) ? storedFavorites.filter(function (id) {
    return typeof id === "string" && id.length <= 160;
  }) : []);
  var checklist = storedChecklist && typeof storedChecklist === "object" && !Array.isArray(storedChecklist)
    ? storedChecklist
    : {};
  var openStepDetails = new Set();
  var currentLang = readStorage("pi_lang") || "pt";

  var i18n = {
    pt: {
      htmlLang: "pt-BR",
      metaDescription: "Orientação gratuita e segura para migrantes e refugiados encontrarem serviços essenciais no Brasil.",
      title: "Portal do Imigrante | Orientação segura e gratuita",
      skip: "Pular para o conteúdo",
      brandSub: "Informação para recomeçar com segurança",
      headerAria: "Acessibilidade e idioma",
      languageAria: "Idioma da interface",
      font: "A+",
      fontAria: "Aumentar tamanho do texto",
      contrast: "Alto contraste",
      contrastAria: "Alternar alto contraste",
      emergencyAria: "Canais nacionais de emergência",
      emergencyTitle: "Precisa de ajuda agora?",
      police: "Polícia",
      ambulance: "SAMU",
      firefighters: "Bombeiros",
      women: "Violência contra a mulher",
      humanRights: "Direitos Humanos",
      free: "Gratuito - sem cadastro - sem intermediários",
      heroTitle: "Encontre orientação para seus primeiros passos no Brasil",
      heroText: "Regularização, CPF, saúde, assistência, acolhimento, trabalho e educação em uma jornada simples.",
      findService: "Encontrar um serviço",
      seeSteps: "Ver os 6 passos",
      rightsGuide: "Guia de direitos e documentos",
      safetyTitle: "Sua segurança vem primeiro",
      safetyText: "O portal não cobra, não pede documentos e não substitui órgãos públicos. Nunca pague a terceiros por uma orientação daqui.",
      trustPrivacyTitle: "Privacidade por padrão",
      trustPrivacyText: "Não pedimos nome, CPF ou localização.",
      trustDataTitle: "Transparência dos dados",
      trustDataText: "Informações não validadas aparecem com aviso claro.",
      trustSourcesTitle: "Fontes oficiais primeiro",
      trustSourcesText: "Os links nacionais levam diretamente a páginas do governo.",
      trustAria: "Compromissos do portal",
      stepsKicker: "Jornada essencial",
      stepsTitle: "Seus 6 primeiros passos",
      progress: "{count} de {total} concluídos",
      resetSteps: "Reiniciar checklist",
      supportKicker: "Rede de apoio",
      searchTitle: "Encontre serviços perto de você",
      searchNote: "A base está em validação. Confirme telefone, endereço e horário antes de sair.",
      mappedServices: "serviços mapeados",
      officialSource: "com fonte oficial",
      reviewedUnits: "UFs na revisão territorial inicial",
      directoryWarning: "Dados cadastrais do CNES",
      directoryNote: "Atenção básica. Confirme qual equipe atende seu endereço, a recepção, os documentos e a agenda antes de ir.",
      directoryTag: "cadastro CNES",
      baseStatusAria: "Situação da base",
      queryLabel: "Busca livre",
      idlePrompt: "Escolha um serviço ou local, ou digite uma busca e pressione Buscar.",
      queryPlaceholder: "Ex.: hospital",
      regionLabel: "Região",
      stateLabel: "Estado",
      cityLabel: "Cidade",
      categoryLabel: "O que você procura?",
      all: "Todas",
      allMasc: "Todos",
      searchButton: "Buscar",
      loadingServices: "Carregando serviços...",
      clearFilters: "Limpar filtros",
      officialKicker: "Comece por aqui",
      officialTitle: "Canais oficiais nacionais",
      officialNote: "Conteúdo verificado em 28 de junho de 2026.",
      migration: "Regularização migratória",
      migrationText: "Serviços de imigração da Polícia Federal",
      cpf: "CPF",
      cpfText: "Orientações da Receita Federal",
      sus: "Saúde no SUS",
      susText: "Acesso de migrantes, refugiados e apátridas",
      protection: "Proteção e denúncias",
      protectionText: "Disque 100 e Ligue 180",
      openGov: "Abrir gov.br →",
      privacyKicker: "Privacidade",
      privacyTitle: "Você não precisa se identificar",
      privacyText: "Favoritos e checklist ficam somente neste aparelho. O portal não envia esses dados para um servidor. Ao abrir mapas ou sites oficiais, passam a valer as políticas desses serviços externos.",
      footerNote: "Projeto independente de orientação humanitária. Não é um órgão do governo.",
      footerHome: "Início",
      footerSteps: "6 passos",
      footerSources: "Fontes oficiais",
      categories: {
        todos: "Todas as categorias",
        saude: "Saúde",
        assistencia: "Assistência social",
        acolhimento: "Acolhimento",
        trabalho: "Trabalho",
        alimentacao: "Alimentação",
        outros: "Outros",
      },
      steps: {
        regularizacao: { title: "Regularização migratória", text: "Consulte a Polícia Federal ou apoio jurídico gratuito.", purpose: "Ajuda a identificar qual documento ou procedimento comprova sua situação migratória no Brasil.", action: "Consulte os serviços oficiais da Polícia Federal e, se tiver dúvidas, procure orientação jurídica gratuita antes de iniciar o pedido.", attention: "Observe prazos e validade dos documentos. Não entregue originais nem pague intermediários sem confirmar o canal oficial." },
        cpf: { title: "CPF", text: "Veja como solicitar ou regularizar seu CPF.", purpose: "O CPF é usado para acessar diversos serviços, como conta bancária, matrícula, trabalho e programas públicos.", action: "Solicite ou consulte o CPF pelos canais oficiais da Receita Federal e guarde o comprovante de inscrição.", attention: "CPF não substitui documento migratório. Evite sites e pessoas que cobram para fazer um serviço disponível nos canais oficiais." },
        acolhimento: { title: "Emergência e acolhimento", text: "Procure proteção, abrigo e alimentação segura.", purpose: "Oferece uma resposta imediata quando falta moradia segura, alimentação ou proteção contra violência.", action: "Em risco imediato, use os números de emergência. Para acolhimento, confirme vagas, critérios de entrada, horário e documentos aceitos antes de se deslocar.", attention: "Não compartilhe sua localização ou documentos com contatos desconhecidos. Em perigo, priorize um canal público ou uma organização verificada." },
        saude: { title: "Saúde e Cartão SUS", text: "Encontre atendimento de saúde. Em urgência, ligue 192.", purpose: "O SUS oferece atendimento de urgência, consultas, vacinação e acompanhamento de saúde.", action: "Em urgência, ligue 192 ou procure uma unidade de pronto atendimento. Para cuidados regulares, busque a UBS mais próxima e leve os documentos que possuir.", attention: "A falta de um documento específico não deve impedir o acolhimento inicial. Nunca adie uma emergência por causa de documentação." },
        assistencia: { title: "Assistência social", text: "Localize CRAS, CREAS, Centro POP e orientação social.", purpose: "A rede de assistência orienta sobre Cadastro Único, benefícios, proteção de direitos e apoio para pessoas sem moradia.", action: "Procure o CRAS para proteção social e Cadastro Único, o CREAS em situações de violação de direitos e o Centro POP para atendimento a pessoas em situação de rua.", attention: "Cada programa possui regras próprias. Fazer cadastro não garante benefício e o atendimento público não exige pagamento a intermediários." },
        integracao: { title: "Trabalho, escola e integração", text: "Busque emprego, qualificação e caminhos para estudar.", purpose: "Reúne caminhos para estudar, procurar trabalho, reconhecer habilidades e construir autonomia no Brasil.", action: "Consulte escola ou secretaria de educação para matrícula, use canais oficiais de emprego e verifique como emitir a Carteira de Trabalho Digital.", attention: "Desconfie de vagas que cobram taxas, retêm documentos ou prometem contratação imediata. Confirme cursos e empregadores antes de fornecer dados." },
      },
      done: "Concluído",
      markDone: "Marcar como feito",
      seeServices: "Ver serviços",
      explainStep: "Entenda este passo",
      hideExplanation: "Fechar explicação",
      stepPurpose: "Para que serve",
      stepAction: "O que fazer",
      stepAttention: "Cuidado importante",
      stepDoneToast: "Passo concluído.",
      stepOpenToast: "Passo reaberto.",
      resetToast: "Checklist reiniciado.",
      confirmBefore: "Confirme antes de ir.",
      basicData: "Dados básicos disponíveis",
      additionalReview: "Confirmação adicional recomendada",
      appointmentRequired: "Atendimento mediante agendamento prévio",
      address: "Endereço",
      phone: "Telefone",
      hours: "Horário",
      bring: "O que levar",
      notConfirmed: "Não confirmado",
      call: "Ligar",
      route: "Ver no mapa",
      source: "Fonte oficial",
      saved: "Salvo",
      save: "Salvar",
      recordNote: "Registro da base informativa",
      reviewPriority: "prioridade de revisão",
      checkedAt: "conferido em",
      confirmTravel: "confirme antes do deslocamento",
      priorityLabels: {
        Urgente: "Urgente",
        Alta: "Alta",
        Media: "Média",
        "Média": "Média",
        Baixa: "Baixa",
      },
      service: "serviço",
      foundOne: "encontrado",
      foundMany: "encontrados",
      noServiceTitle: "Nenhum serviço encontrado.",
      noServiceText: "Tente remover um filtro ou consulte os canais oficiais abaixo.",
      baseUnavailable: "Base indisponível.",
      baseUnavailableText: "Use os canais oficiais nacionais ou tente novamente.",
      baseLoadError: "Não foi possível carregar a base de serviços.",
      favoriteAdded: "Serviço salvo neste aparelho.",
      favoriteRemoved: "Serviço removido dos salvos.",
      prevPage: "Página anterior",
      nextPage: "Próxima página",
      paginationAria: "Paginação dos serviços",
      docs: {
        saude: "Se tiver: documento de identificação, CPF ou Cartão SUS. A falta desses documentos não deve impedir acolhimento inicial.",
        assistencia: "Se tiver: documento pessoal, CPF e comprovante de residência. Confirme exigências com a unidade.",
        acolhimento: "Leve os documentos que possuir. Em risco imediato, priorize sua segurança.",
        trabalho: "Se tiver: CPF, identificação e Carteira de Trabalho Digital.",
        alimentacao: "Confirme antes se há cadastro, encaminhamento ou documento exigido.",
        outros: "Confirme no canal oficial quais documentos são necessários.",
      },
    },
    en: {
      htmlLang: "en",
      metaDescription: "Free and safer guidance for migrants and refugees to find essential services in Brazil.",
      title: "Portal do Imigrante | Safe and free guidance",
      skip: "Skip to content",
      brandSub: "Information to restart with safety",
      headerAria: "Accessibility and language",
      languageAria: "Interface language",
      font: "A+",
      fontAria: "Increase text size",
      contrast: "High contrast",
      contrastAria: "Toggle high contrast",
      emergencyAria: "National emergency channels",
      emergencyTitle: "Need help now?",
      police: "Police",
      ambulance: "Ambulance",
      firefighters: "Firefighters",
      women: "Violence against women",
      humanRights: "Human Rights",
      free: "Free - no registration - no intermediaries",
      heroTitle: "Find guidance for your first steps in Brazil",
      heroText: "Migration status, CPF, healthcare, social support, shelter, work and education in one simple journey.",
      findService: "Find a service",
      seeSteps: "See the 6 steps",
      rightsGuide: "Rights and documents guide",
      safetyTitle: "Your safety comes first",
      safetyText: "This portal does not charge fees, request documents or replace public authorities. Never pay third parties for this guidance.",
      trustPrivacyTitle: "Privacy by default",
      trustPrivacyText: "No name, CPF or location is requested.",
      trustDataTitle: "Data transparency",
      trustDataText: "Unvalidated information is shown with a clear warning.",
      trustSourcesTitle: "Official sources first",
      trustSourcesText: "National links go directly to government pages.",
      trustAria: "Portal commitments",
      stepsKicker: "Essential journey",
      stepsTitle: "Your first 6 steps",
      progress: "{count} of {total} completed",
      resetSteps: "Reset checklist",
      supportKicker: "Support network",
      searchTitle: "Find services near you",
      searchNote: "The database is under validation. Confirm phone, address and hours before leaving.",
      mappedServices: "mapped services",
      officialSource: "with official source",
      reviewedUnits: "states in the initial territorial review",
      directoryWarning: "CNES directory information",
      directoryNote: "Primary care. Check which team serves your address, reception hours, documents and appointment requirements before visiting.",
      directoryTag: "CNES directory",
      baseStatusAria: "Database status",
      queryLabel: "Keyword",
      idlePrompt: "Select a service or location, or enter a keyword and press Search.",
      queryPlaceholder: "E.g. hospital",
      regionLabel: "Region",
      stateLabel: "State",
      cityLabel: "City",
      categoryLabel: "What are you looking for?",
      all: "All",
      allMasc: "All",
      searchButton: "Search",
      loadingServices: "Loading services...",
      clearFilters: "Clear filters",
      officialKicker: "Start here",
      officialTitle: "National official channels",
      officialNote: "Content verified on June 28, 2026.",
      migration: "Migration regularization",
      migrationText: "Federal Police immigration services",
      cpf: "CPF",
      cpfText: "Brazilian Federal Revenue guidance",
      sus: "Healthcare in SUS",
      susText: "Access for migrants, refugees and stateless people",
      protection: "Protection and reports",
      protectionText: "Dial 100 and Call 180",
      openGov: "Open gov.br ->",
      privacyKicker: "Privacy",
      privacyTitle: "You do not need to identify yourself",
      privacyText: "Favorites and checklist stay only on this device. The portal does not send this data to a server. When you open maps or official sites, their external service policies apply.",
      footerNote: "Independent humanitarian guidance project. It is not a government agency.",
      footerHome: "Home",
      footerSteps: "6 steps",
      footerSources: "Official sources",
      categories: {
        todos: "All categories",
        saude: "Healthcare",
        assistencia: "Social assistance",
        acolhimento: "Shelter",
        trabalho: "Work",
        alimentacao: "Food",
        outros: "Other",
      },
      steps: {
        regularizacao: { title: "Migration regularization", text: "Check the Federal Police or free legal support.", purpose: "It helps identify which document or procedure proves your migration status in Brazil.", action: "Check the official Federal Police services and, if you are unsure, seek free legal guidance before starting an application.", attention: "Watch deadlines and document expiry dates. Do not hand over originals or pay intermediaries without confirming the official channel." },
        cpf: { title: "CPF", text: "Learn how to request or regularize your CPF.", purpose: "A CPF is used to access many services, including banking, enrollment, work and public programs.", action: "Apply for or check your CPF through official Federal Revenue channels and keep the registration receipt.", attention: "A CPF does not replace a migration document. Avoid websites or people charging for a service available through official channels." },
        acolhimento: { title: "Emergency and shelter", text: "Look for protection, shelter and safe food.", purpose: "It provides an immediate response when you lack safe housing, food or protection from violence.", action: "If you face immediate danger, use the emergency numbers. For shelter, confirm vacancies, admission rules, opening hours and accepted documents before traveling.", attention: "Do not share your location or documents with unknown contacts. In danger, prioritize a public channel or a verified organization." },
        saude: { title: "Healthcare and SUS Card", text: "Find healthcare services. In an emergency, call 192.", purpose: "SUS provides emergency care, appointments, vaccination and ongoing healthcare.", action: "In an emergency, call 192 or go to an emergency care unit. For regular care, find the nearest UBS and bring any documents you have.", attention: "Missing a specific document should not prevent initial care. Never delay an emergency because of documentation." },
        assistencia: { title: "Social assistance", text: "Find CRAS, CREAS, Centro POP and social guidance.", purpose: "The social assistance network provides guidance on Cadastro Unico, benefits, rights protection and support for people without housing.", action: "Go to CRAS for social protection and Cadastro Unico, CREAS for rights violations, and Centro POP for services for people experiencing homelessness.", attention: "Each program has its own rules. Registration does not guarantee a benefit, and public assistance does not require payment to intermediaries." },
        integracao: { title: "Work, school and integration", text: "Find jobs, training and ways to study.", purpose: "It brings together ways to study, look for work, recognize skills and build autonomy in Brazil.", action: "Contact a school or education office for enrollment, use official employment channels and check how to obtain the Digital Work Card.", attention: "Be cautious of jobs that charge fees, retain documents or promise immediate hiring. Verify courses and employers before providing data." },
      },
      done: "Done",
      markDone: "Mark as done",
      seeServices: "See services",
      explainStep: "Understand this step",
      hideExplanation: "Close explanation",
      stepPurpose: "What it is for",
      stepAction: "What to do",
      stepAttention: "Important precaution",
      stepDoneToast: "Step completed.",
      stepOpenToast: "Step reopened.",
      resetToast: "Checklist reset.",
      confirmBefore: "Confirm before going.",
      basicData: "Basic data available",
      additionalReview: "Additional confirmation recommended",
      appointmentRequired: "Service by prior appointment",
      address: "Address",
      phone: "Phone",
      hours: "Hours",
      bring: "What to bring",
      notConfirmed: "Not confirmed",
      call: "Call",
      route: "View on map",
      source: "Official source",
      saved: "Saved",
      save: "Save",
      recordNote: "Informational database record",
      reviewPriority: "review priority",
      checkedAt: "checked on",
      confirmTravel: "confirm before traveling",
      priorityLabels: {
        Urgente: "Urgent",
        Alta: "High",
        Media: "Medium",
        "Média": "Medium",
        Baixa: "Low",
      },
      service: "service",
      foundOne: "found",
      foundMany: "found",
      noServiceTitle: "No services found.",
      noServiceText: "Try removing a filter or check the official channels below.",
      baseUnavailable: "Database unavailable.",
      baseUnavailableText: "Use the national official channels or try again.",
      baseLoadError: "Could not load the service database.",
      favoriteAdded: "Service saved on this device.",
      favoriteRemoved: "Service removed from saved items.",
      prevPage: "Previous page",
      nextPage: "Next page",
      paginationAria: "Service pagination",
      docs: {
        saude: "If available: ID document, CPF or SUS Card. Missing documents should not block initial care.",
        assistencia: "If available: personal document, CPF and proof of address. Confirm requirements with the unit.",
        acolhimento: "Bring any documents you have. If there is immediate risk, prioritize your safety.",
        trabalho: "If available: CPF, ID and Digital Work Card.",
        alimentacao: "Confirm whether registration, referral or documents are required.",
        outros: "Confirm with the official channel which documents are required.",
      },
    },
    es: {
      htmlLang: "es",
      metaDescription: "Orientación gratuita y segura para que migrantes y refugiados encuentren servicios esenciales en Brasil.",
      title: "Portal do Imigrante | Orientación segura y gratuita",
      skip: "Saltar al contenido",
      brandSub: "Información para recomenzar con seguridad",
      headerAria: "Accesibilidad e idioma",
      languageAria: "Idioma de la interfaz",
      font: "A+",
      fontAria: "Aumentar tamaño del texto",
      contrast: "Alto contraste",
      contrastAria: "Alternar alto contraste",
      emergencyAria: "Canales nacionales de emergencia",
      emergencyTitle: "¿Necesita ayuda ahora?",
      police: "Policía",
      ambulance: "SAMU",
      firefighters: "Bomberos",
      women: "Violencia contra la mujer",
      humanRights: "Derechos Humanos",
      free: "Gratis - sin registro - sin intermediarios",
      heroTitle: "Encuentre orientación para sus primeros pasos en Brasil",
      heroText: "Regularización, CPF, salud, asistencia, acogida, trabajo y educación en un recorrido sencillo.",
      findService: "Encontrar un servicio",
      seeSteps: "Ver los 6 pasos",
      rightsGuide: "Guía de derechos y documentos",
      safetyTitle: "Su seguridad es lo primero",
      safetyText: "El portal no cobra, no solicita documentos y no sustituye a organismos públicos. Nunca pague a terceros por esta orientación.",
      trustPrivacyTitle: "Privacidad por defecto",
      trustPrivacyText: "No se solicita nombre, CPF ni ubicación.",
      trustDataTitle: "Transparencia de datos",
      trustDataText: "La información no validada aparece con una advertencia clara.",
      trustSourcesTitle: "Fuentes oficiales primero",
      trustSourcesText: "Los enlaces nacionales llevan directamente a páginas del gobierno.",
      trustAria: "Compromisos del portal",
      stepsKicker: "Ruta esencial",
      stepsTitle: "Sus 6 primeros pasos",
      progress: "{count} de {total} completados",
      resetSteps: "Reiniciar lista",
      supportKicker: "Red de apoyo",
      searchTitle: "Encuentre servicios cerca de usted",
      searchNote: "La base está en validación. Confirme teléfono, dirección y horario antes de salir.",
      mappedServices: "servicios mapeados",
      officialSource: "con fuente oficial",
      reviewedUnits: "UF en la revisión territorial inicial",
      directoryWarning: "Datos del registro CNES",
      directoryNote: "Atención primaria. Confirme qué equipo atiende su domicilio, el horario de recepción, los documentos y la cita antes de ir.",
      directoryTag: "registro CNES",
      baseStatusAria: "Situación de la base",
      queryLabel: "Búsqueda libre",
      idlePrompt: "Elija un servicio o lugar, o escriba una búsqueda y pulse Buscar.",
      queryPlaceholder: "Ej.: hospital",
      regionLabel: "Región",
      stateLabel: "Estado",
      cityLabel: "Ciudad",
      categoryLabel: "¿Qué busca?",
      all: "Todas",
      allMasc: "Todos",
      searchButton: "Buscar",
      loadingServices: "Cargando servicios...",
      clearFilters: "Limpiar filtros",
      officialKicker: "Empiece aquí",
      officialTitle: "Canales oficiales nacionales",
      officialNote: "Contenido verificado el 28 de junio de 2026.",
      migration: "Regularización migratoria",
      migrationText: "Servicios de inmigración de la Policía Federal",
      cpf: "CPF",
      cpfText: "Orientaciones de la Receita Federal",
      sus: "Salud en el SUS",
      susText: "Acceso para migrantes, refugiados y apátridas",
      protection: "Protección y denuncias",
      protectionText: "Llame al 100 y al 180",
      openGov: "Abrir gov.br ->",
      privacyKicker: "Privacidad",
      privacyTitle: "No necesita identificarse",
      privacyText: "Favoritos y lista quedan solo en este dispositivo. El portal no envía estos datos a un servidor. Al abrir mapas o sitios oficiales, se aplican las políticas de esos servicios externos.",
      footerNote: "Proyecto independiente de orientación humanitaria. No es un organismo gubernamental.",
      footerHome: "Inicio",
      footerSteps: "6 pasos",
      footerSources: "Fuentes oficiales",
      categories: {
        todos: "Todas las categorías",
        saude: "Salud",
        assistencia: "Asistencia social",
        acolhimento: "Acogida",
        trabalho: "Trabajo",
        alimentacao: "Alimentación",
        outros: "Otros",
      },
      steps: {
        regularizacao: { title: "Regularización migratoria", text: "Consulte a la Policía Federal o apoyo jurídico gratuito.", purpose: "Ayuda a identificar qué documento o trámite acredita su situación migratoria en Brasil.", action: "Consulte los servicios oficiales de la Policía Federal y, si tiene dudas, busque orientación jurídica gratuita antes de iniciar una solicitud.", attention: "Revise los plazos y la vigencia de los documentos. No entregue originales ni pague a intermediarios sin confirmar el canal oficial." },
        cpf: { title: "CPF", text: "Vea cómo solicitar o regularizar su CPF.", purpose: "El CPF se utiliza para acceder a diversos servicios, como cuentas bancarias, matrícula, trabajo y programas públicos.", action: "Solicite o consulte su CPF por los canales oficiales de la Receita Federal y guarde el comprobante de inscripción.", attention: "El CPF no sustituye un documento migratorio. Evite sitios o personas que cobran por un servicio disponible en los canales oficiales." },
        acolhimento: { title: "Emergencia y acogida", text: "Busque protección, refugio y alimentación segura.", purpose: "Ofrece una respuesta inmediata cuando falta vivienda segura, alimentación o protección frente a la violencia.", action: "Ante un riesgo inmediato, use los números de emergencia. Para acogida, confirme plazas, criterios de ingreso, horarios y documentos aceptados antes de desplazarse.", attention: "No comparta su ubicación ni documentos con contactos desconocidos. En peligro, priorice un canal público o una organización verificada." },
        saude: { title: "Salud y Tarjeta SUS", text: "Encuentre atención de salud. En urgencia, llame al 192.", purpose: "El SUS ofrece atención de urgencia, consultas, vacunación y seguimiento de salud.", action: "En una urgencia, llame al 192 o vaya a una unidad de atención inmediata. Para cuidados regulares, busque la UBS más cercana y lleve los documentos que tenga.", attention: "La falta de un documento específico no debe impedir la atención inicial. Nunca retrase una emergencia por la documentación." },
        assistencia: { title: "Asistencia social", text: "Localice CRAS, CREAS, Centro POP y orientación social.", purpose: "La red de asistencia orienta sobre Cadastro Único, beneficios, protección de derechos y apoyo para personas sin vivienda.", action: "Busque el CRAS para protección social y Cadastro Único, el CREAS ante vulneraciones de derechos y el Centro POP para personas en situación de calle.", attention: "Cada programa tiene sus propias reglas. Inscribirse no garantiza un beneficio y la atención pública no requiere pagos a intermediarios." },
        integracao: { title: "Trabajo, escuela e integración", text: "Busque empleo, capacitación y caminos para estudiar.", purpose: "Reúne caminos para estudiar, buscar trabajo, reconocer habilidades y construir autonomía en Brasil.", action: "Consulte una escuela o secretaría de educación para la matrícula, use canales oficiales de empleo y verifique cómo obtener la Tarjeta de Trabajo Digital.", attention: "Desconfíe de empleos que cobran tasas, retienen documentos o prometen contratación inmediata. Verifique cursos y empleadores antes de facilitar datos." },
      },
      done: "Concluido",
      markDone: "Marcar como hecho",
      seeServices: "Ver servicios",
      explainStep: "Entender este paso",
      hideExplanation: "Cerrar explicación",
      stepPurpose: "Para qué sirve",
      stepAction: "Qué hacer",
      stepAttention: "Precaución importante",
      stepDoneToast: "Paso concluido.",
      stepOpenToast: "Paso reabierto.",
      resetToast: "Lista reiniciada.",
      confirmBefore: "Confirme antes de ir.",
      basicData: "Datos básicos disponibles",
      additionalReview: "Se recomienda confirmación adicional",
      appointmentRequired: "Atención con cita previa",
      address: "Dirección",
      phone: "Teléfono",
      hours: "Horario",
      bring: "Qué llevar",
      notConfirmed: "No confirmado",
      call: "Llamar",
      route: "Ver en el mapa",
      source: "Fuente oficial",
      saved: "Guardado",
      save: "Guardar",
      recordNote: "Registro de la base informativa",
      reviewPriority: "prioridad de revisión",
      checkedAt: "verificado el",
      confirmTravel: "confirme antes del desplazamiento",
      priorityLabels: {
        Urgente: "Urgente",
        Alta: "Alta",
        Media: "Media",
        "Média": "Media",
        Baixa: "Baja",
      },
      service: "servicio",
      foundOne: "encontrado",
      foundMany: "encontrados",
      noServiceTitle: "No se encontraron servicios.",
      noServiceText: "Intente quitar un filtro o consulte los canales oficiales abajo.",
      baseUnavailable: "Base no disponible.",
      baseUnavailableText: "Use los canales oficiales nacionales o intente nuevamente.",
      baseLoadError: "No fue posible cargar la base de servicios.",
      favoriteAdded: "Servicio guardado en este dispositivo.",
      favoriteRemoved: "Servicio eliminado de guardados.",
      prevPage: "Página anterior",
      nextPage: "Página siguiente",
      paginationAria: "Paginación de servicios",
      docs: {
        saude: "Si tiene: documento de identidad, CPF o Tarjeta SUS. La falta de documentos no debe impedir la atención inicial.",
        assistencia: "Si tiene: documento personal, CPF y comprobante de domicilio. Confirme requisitos con la unidad.",
        acolhimento: "Lleve los documentos que tenga. En riesgo inmediato, priorice su seguridad.",
        trabalho: "Si tiene: CPF, identificación y Tarjeta de Trabajo Digital.",
        alimentacao: "Confirme si hay registro, derivación o documento exigido.",
        outros: "Confirme en el canal oficial qué documentos son necesarios.",
      },
    },
  };

  var stepDefinitions = [
    { id: "regularizacao", category: "outros" },
    { id: "cpf", category: "outros" },
    { id: "acolhimento", category: "acolhimento" },
    { id: "saude", category: "saude" },
    { id: "assistencia", category: "assistencia" },
    { id: "integracao", category: "trabalho" },
  ];

  var $ = function (id) {
    return document.getElementById(id);
  };

  function t(key) {
    return (i18n[currentLang] && i18n[currentLang][key]) || i18n.pt[key] || key;
  }

  function categoryLabel(category) {
    return t("categories")[category] || category;
  }

  function priorityLabel(priority) {
    return t("priorityLabels")[priority] || priority;
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[char];
    });
  }

  function safeHttpsUrl(value) {
    try {
      var url = new URL(String(value || ""), window.location.href);
      return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function normalize(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function translateKnownValue(value) {
    if (currentLang === "pt") return value;
    var raw = String(value || "").trim();
    var key = normalize(raw);
    var en = {
      "nao confirmado": "Not confirmed",
      "nao informado": "Not informed",
      "nao informado na fonte oficial": "Not published by the official source",
      "localizacao sigilosa": "Confidential location",
      "localizacoes diversas no municipio": "Multiple locations in the city",
      "rede municipal de atendimento consulte o servico desejado": "Municipal service network; check the specific service",
      "atendimento acionado por telefone ou pelo centro pop": "Service requested by phone or through Centro Pop",
      "confirmar no canal oficial": "Confirm with the official channel",
      "informacao de referencia confirme no canal oficial antes de se deslocar": "Reference information. Confirm with the official channel before traveling.",
    };
    var es = {
      "nao confirmado": "No confirmado",
      "nao informado": "No informado",
      "nao informado na fonte oficial": "No publicado por la fuente oficial",
      "localizacao sigilosa": "Ubicación confidencial",
      "localizacoes diversas no municipio": "Varias ubicaciones en el municipio",
      "rede municipal de atendimento consulte o servico desejado": "Red municipal de atención; consulte el servicio específico",
      "atendimento acionado por telefone ou pelo centro pop": "Atención solicitada por teléfono o por el Centro Pop",
      "confirmar no canal oficial": "Confirme con el canal oficial",
      "informacao de referencia confirme no canal oficial antes de se deslocar": "Información de referencia. Confirme con el canal oficial antes de desplazarse.",
    };
    return (currentLang === "en" ? en[key] : es[key]) || raw;
  }

  function translateDateVerb(text) {
    if (currentLang === "pt") return text;
    return text.replace(/Fonte oficial consultada em ([0-9/]+)\./gi, currentLang === "en" ? "Official source checked on $1." : "Fuente oficial consultada el $1.");
  }

  function translateDataText(value) {
    if (currentLang === "pt") return value;
    var textValue = translateKnownValue(value);
    if (!textValue) return textValue;

    var replacements = currentLang === "en"
      ? [
        [/Informa[cç][aã]o de refer[eê]ncia\./gi, "Reference information."],
        [/Confirme no canal oficial antes de se deslocar/gi, "Confirm with the official channel before traveling"],
        [/Confirme antes de se deslocar/gi, "Confirm before traveling"],
        [/Confirme hor[aá]rio antes de se deslocar/gi, "Confirm hours before traveling"],
        [/Confirme canal, hor[aá]rio e forma de atendimento antes de encaminhar/gi, "Confirm channel, hours and service flow before referring someone"],
        [/Confirme exig[eê]ncias e agendamento antes de se deslocar/gi, "Confirm requirements and appointment before traveling"],
        [/Confirme disponibilidade de vaga antes de se deslocar/gi, "Confirm slot availability before traveling"],
        [/Confirme documentos exigidos e hor[aá]rio antes de se deslocar/gi, "Confirm required documents and hours before traveling"],
        [/Confirme documentos e necessidade de agendamento antes de se deslocar/gi, "Confirm documents and appointment requirements before traveling"],
        [/Confirme cadastro, encaminhamento ou documento exigido antes de se deslocar/gi, "Confirm registration, referral or required document before traveling"],
        [/Atendimento por agendamento/gi, "Service by appointment"],
        [/Atendimento informado como mediante agendamento pr[eé]vio/gi, "Service reported as requiring prior appointment"],
        [/N[aã]o encaminhar diretamente sem confirma[cç][aã]o pela rede socioassistencial/gi, "Do not refer directly without confirmation from the social assistance network"],
        [/A unidade informa atendimento direto e possibilidade de acolhimento provis[oó]rio/gi, "The unit reports direct service and possible temporary shelter"],
        [/Solicite e confirme vaga com a Gest[aã]o de Acolhimento Institucional antes de se deslocar/gi, "Request and confirm a slot with Institutional Shelter Management before traveling"],
        [/Confirme hor[aá]rio e modalidade de atendimento diretamente com a organiza[cç][aã]o/gi, "Confirm hours and service mode directly with the organization"],
        [/Em emerg[eê]ncia, acione 192/gi, "In an emergency, call 192"],
        [/Em risco imediato, acione tamb[eé]m 190 ou 192/gi, "If there is immediate risk, also call 190 or 192"],
        [/Por seguran[cç]a, o endere[cç]o [eé] sigiloso/gi, "For safety, the address is confidential"],
        [/Busque orienta[cç][aã]o pela rede oficial antes de deslocamento/gi, "Seek guidance from the official network before traveling"],
        [/A unidade articula politicas e rede; confirme se realiza atendimento direto antes de se deslocar/gi, "This unit coordinates policies and the network; confirm whether it provides direct service before traveling"],
        [/Procure o Centro Pop para cadastro e encaminhamento; vagas e regras podem variar/gi, "Go to Centro Pop for registration and referral; slots and rules may vary"],
        [/vagas, inscri[cç][aã]o e calend[aá]rio/gi, "slots, registration and schedule"],
        [/Leve documento de identifica[cç][aã]o e Carteira de Trabalho/gi, "Bring an ID document and Work Card"],
        [/Confirme funcionamento antes de ir/gi, "Confirm opening before going"],
      ]
      : [
        [/Informa[cç][aã]o de refer[eê]ncia\./gi, "Información de referencia."],
        [/Confirme no canal oficial antes de se deslocar/gi, "Confirme con el canal oficial antes de desplazarse"],
        [/Confirme antes de se deslocar/gi, "Confirme antes de desplazarse"],
        [/Confirme hor[aá]rio antes de se deslocar/gi, "Confirme el horario antes de desplazarse"],
        [/Confirme canal, hor[aá]rio e forma de atendimento antes de encaminhar/gi, "Confirme canal, horario y forma de atención antes de derivar"],
        [/Confirme exig[eê]ncias e agendamento antes de se deslocar/gi, "Confirme requisitos y cita antes de desplazarse"],
        [/Confirme disponibilidade de vaga antes de se deslocar/gi, "Confirme disponibilidad de cupo antes de desplazarse"],
        [/Confirme documentos exigidos e hor[aá]rio antes de se deslocar/gi, "Confirme documentos exigidos y horario antes de desplazarse"],
        [/Confirme documentos e necessidade de agendamento antes de se deslocar/gi, "Confirme documentos y necesidad de cita antes de desplazarse"],
        [/Confirme cadastro, encaminhamento ou documento exigido antes de se deslocar/gi, "Confirme registro, derivación o documento exigido antes de desplazarse"],
        [/Atendimento por agendamento/gi, "Atención con cita"],
        [/Atendimento informado como mediante agendamento pr[eé]vio/gi, "Atención informada con cita previa"],
        [/N[aã]o encaminhar diretamente sem confirma[cç][aã]o pela rede socioassistencial/gi, "No derive directamente sin confirmación de la red socioasistencial"],
        [/A unidade informa atendimento direto e possibilidade de acolhimento provis[oó]rio/gi, "La unidad informa atención directa y posibilidad de acogida temporal"],
        [/Solicite e confirme vaga com a Gest[aã]o de Acolhimento Institucional antes de se deslocar/gi, "Solicite y confirme cupo con la Gestión de Acogida Institucional antes de desplazarse"],
        [/Confirme hor[aá]rio e modalidade de atendimento diretamente com a organiza[cç][aã]o/gi, "Confirme horario y modalidad de atención directamente con la organización"],
        [/Em emerg[eê]ncia, acione 192/gi, "En emergencia, llame al 192"],
        [/Em risco imediato, acione tamb[eé]m 190 ou 192/gi, "En riesgo inmediato, llame tambien al 190 o 192"],
        [/Por seguran[cç]a, o endere[cç]o [eé] sigiloso/gi, "Por seguridad, la dirección es confidencial"],
        [/Busque orienta[cç][aã]o pela rede oficial antes de deslocamento/gi, "Busque orientación en la red oficial antes de desplazarse"],
        [/A unidade articula politicas e rede; confirme se realiza atendimento direto antes de se deslocar/gi, "La unidad articula políticas y red; confirme si realiza atención directa antes de desplazarse"],
        [/Procure o Centro Pop para cadastro e encaminhamento; vagas e regras podem variar/gi, "Busque el Centro Pop para registro y derivación; cupos y reglas pueden variar"],
        [/vagas, inscri[cç][aã]o e calend[aá]rio/gi, "cupos, inscripción y calendario"],
        [/Leve documento de identifica[cç][aã]o e Carteira de Trabalho/gi, "Lleve documento de identidad y Tarjeta de Trabajo"],
        [/Confirme funcionamento antes de ir/gi, "Confirme funcionamiento antes de ir"],
      ];

    var result = translateDateVerb(textValue);
    replacements.forEach(function (item) {
      result = result.replace(item[0], item[1]);
    });
    if (/\b(n[aã]o|fonte|telefone|endere[cç]o|hor[aá]rio|atendimento|agendamento|funcionamento|servi[cç]o|antes de se deslocar)\b/i.test(result)) {
      return currentLang === "en"
        ? "Reference information. Confirm details with the official source before traveling."
        : "Información de referencia. Confirme los detalles con la fuente oficial antes de desplazarse.";
    }
    return result;
  }

  function translateAddress(value) {
    if (currentLang === "pt") return value;
    var raw = translateKnownValue(value);
    if (!raw) return raw;
    if (currentLang === "en") {
      return raw
        .replace(/^Solicitacao pelo Centro Pop/i, "Request through Centro Pop")
        .replace(/^Solicitação pelo Centro Pop/i, "Request through Centro Pop")
        .replace(/^Localizacoes diversas no municipio/i, "Multiple locations in the city")
        .replace(/^Localizações diversas no município/i, "Multiple locations in the city")
        .replace(/^Rede municipal de atendimento; consulte o servico desejado/i, "Municipal service network; check the specific service")
        .replace(/^Rede municipal de atendimento; consulte o serviço desejado/i, "Municipal service network; check the specific service")
        .replace(/^Atendimento acionado por telefone ou pelo Centro Pop/i, "Service requested by phone or through Centro Pop");
    }
    return raw
      .replace(/^Solicitacao pelo Centro Pop/i, "Solicitud por el Centro Pop")
      .replace(/^Solicitação pelo Centro Pop/i, "Solicitud por el Centro Pop")
      .replace(/^Localizacoes diversas no municipio/i, "Varias ubicaciones en el municipio")
      .replace(/^Localizações diversas no município/i, "Varias ubicaciones en el municipio")
      .replace(/^Rede municipal de atendimento; consulte o servico desejado/i, "Red municipal de atención; consulte el servicio específico")
      .replace(/^Rede municipal de atendimento; consulte o serviço desejado/i, "Red municipal de atención; consulte el servicio específico")
      .replace(/^Atendimento acionado por telefone ou pelo Centro Pop/i, "Atención solicitada por teléfono o por el Centro Pop");
  }

  function translateHours(value) {
    if (currentLang === "pt") return value;
    if (String(value).endsWith("(cadastro CNES)")) {
      var days = currentLang === "en"
        ? {seg:"Mon",ter:"Tue",qua:"Wed",qui:"Thu",sex:"Fri","sáb":"Sat",dom:"Sun"}
        : {seg:"lun",ter:"mar",qua:"mié",qui:"jue",sex:"vie","sáb":"sáb",dom:"dom"};
      return value.replace(/seg|ter|qua|qui|sex|sáb|dom/g, function (day) { return days[day]; })
        .replace(/ às /g, "–").replace("cadastro CNES", t("directoryTag"));
    }
    var raw = translateKnownValue(value);
    if (!raw) return raw;
    var result = raw;
    if (currentLang === "en") {
      result = result
        .replace(/24 horas|24h por dia/gi, "24 hours")
        .replace(/24h/gi, "24 hours")
        .replace(/Todos os dias/gi, "Every day")
        .replace(/Segunda a sexta-feira|Segunda a sexta|Segunda à sexta|Segunda a Sexta/gi, "Monday to Friday")
        .replace(/Segunda a quinta/gi, "Monday to Thursday")
        .replace(/sexta-feira|sexta/gi, "Friday")
        .replace(/s[aá]bado/gi, "Saturday")
        .replace(/domingo/gi, "Sunday")
        .replace(/dias [uú]teis/gi, "business days")
        .replace(/Hor[aá]rio Comercial/gi, "business hours")
        .replace(/das /gi, "from ")
        .replace(/aos /gi, "to ")
        .replace(/\b[aà]s\b/gi, "to")
        .replace(/\bas\b/gi, "to")
        .replace(/ e das /gi, " and from ")
        .replace(/; confirmar/gi, "; confirm")
        .replace(/confirmar dias de atendimento/gi, "confirm service days")
        .replace(/confirmar hor[aá]rio/gi, "confirm hours")
        .replace(/exceto feriados e pontos facultativos/gi, "except holidays and optional government closure days")
        .replace(/exceto feriados/gi, "except holidays")
        .replace(/mediante agendamento pr[eé]vio/gi, "by prior appointment")
        .replace(/Atendimento regular a confirmar no canal oficial/gi, "Regular service to be confirmed with the official channel")
        .replace(/Funcionamento ininterrupto/gi, "Continuous operation")
        .replace(/Atendimento porta aberta, sem agendamento/gi, "Walk-in service, no appointment");
    } else {
      result = result
        .replace(/24 horas|24h por dia/gi, "24 horas")
        .replace(/24h/gi, "24 horas")
        .replace(/Todos os dias/gi, "Todos los dias")
        .replace(/Segunda a sexta-feira|Segunda a sexta|Segunda à sexta|Segunda a Sexta/gi, "Lunes a viernes")
        .replace(/Segunda a quinta/gi, "Lunes a jueves")
        .replace(/sexta-feira|sexta/gi, "viernes")
        .replace(/s[aá]bado/gi, "sabado")
        .replace(/domingo/gi, "domingo")
        .replace(/dias [uú]teis/gi, "días hábiles")
        .replace(/Hor[aá]rio Comercial/gi, "horario comercial")
        .replace(/das /gi, "de ")
        .replace(/\b[aà]s\b/gi, "a las")
        .replace(/\bas\b/gi, "a las")
        .replace(/ e das /gi, " y de ")
        .replace(/; confirmar/gi, "; confirmar")
        .replace(/confirmar dias de atendimento/gi, "confirmar días de atención")
        .replace(/confirmar hor[aá]rio/gi, "confirmar horario")
        .replace(/exceto feriados e pontos facultativos/gi, "excepto feriados y cierres administrativos")
        .replace(/exceto feriados/gi, "excepto feriados")
        .replace(/mediante agendamento pr[eé]vio/gi, "con cita previa")
        .replace(/Atendimento regular a confirmar no canal oficial/gi, "Atención regular a confirmar en el canal oficial")
        .replace(/Funcionamento ininterrupto/gi, "Funcionamiento continuo")
        .replace(/Atendimento porta aberta, sem agendamento/gi, "Atención sin cita");
    }
    var residualHours = currentLang === "en"
      ? /\b(segunda(?:-feira)?|ter[cç]a-feira|quarta-feira|quinta-feira|sexta-feira|atendimento|agendamento|funcionamento|dias [uú]teis|ponto facultativo|hor[aá]rio|confirm o)\b/i
      : /\b(segunda-feira|ter[cç]a-feira|quarta-feira|quinta-feira|sexta-feira|atendimento|agendamento|dias [uú]teis|ponto facultativo|horário|horario n[aã]o informado)\b/i;
    if (residualHours.test(result)) {
      return currentLang === "en"
        ? "Confirm hours with the official source"
        : "Confirme el horario con la fuente oficial";
    }
    return result;
  }

  function translateReason(reason) {
    if (currentLang === "pt") return reason;
    var exact = {
      en: {
        "Fonte não registrada": "Official source not registered",
        "Fonte nao registrada": "Official source not registered",
        "Telefone não confirmado": "Phone not confirmed",
        "Telefone nao confirmado": "Phone not confirmed",
        "Cidade não informada": "City not informed",
        "Cidade nao informada": "City not informed",
        "Horário a confirmar": "Hours to be confirmed",
        "Horario a confirmar": "Hours to be confirmed",
        "Endereço a confirmar": "Address to be confirmed",
        "Endereco a confirmar": "Address to be confirmed",
        "Telefone direto não informado na fonte": "Direct phone not published by the source",
        "Telefone direto nao informado na fonte": "Direct phone not published by the source",
        "Telefone direto não informado na fonte oficial": "Direct phone not published by the official source",
        "Telefone direto nao informado na fonte oficial": "Direct phone not published by the official source",
        "Horário não informado na fonte oficial": "Hours not published by the official source",
        "Horario nao informado na fonte oficial": "Hours not published by the official source",
        "Atendimento mediante agendamento prévio": "Service by prior appointment",
        "Atendimento juridico": "Legal assistance",
        "Regularizacao migratoria": "Migration regularization",
        "Cadastro de Pessoas Fisicas para imigrante": "CPF registration for immigrants",
        "Intermediacao de vagas e orientacao profissional": "Job placement and career guidance",
        "Curso de lingua portuguesa para estrangeiros": "Portuguese language course for foreigners",
        "Atendimento a pessoas em situacao de rua": "Service for people experiencing homelessness",
        "Encaminha para rede de acolhimento": "Refers to the shelter network",
        "Equipamento publico de seguranca alimentar": "Public food security service",
        "Endereco nao divulgado por seguranca": "Address not disclosed for safety",
        "Acesso por encaminhamento, nao por chegada direta": "Access by referral, not by direct arrival",
      },
      es: {
        "Fonte não registrada": "Fuente oficial no registrada",
        "Fonte nao registrada": "Fuente oficial no registrada",
        "Telefone não confirmado": "Teléfono no confirmado",
        "Telefone nao confirmado": "Teléfono no confirmado",
        "Cidade não informada": "Ciudad no informada",
        "Cidade nao informada": "Ciudad no informada",
        "Horário a confirmar": "Horario a confirmar",
        "Horario a confirmar": "Horario a confirmar",
        "Endereço a confirmar": "Dirección a confirmar",
        "Endereco a confirmar": "Dirección a confirmar",
        "Telefone direto não informado na fonte": "Teléfono directo no publicado por la fuente",
        "Telefone direto nao informado na fonte": "Teléfono directo no publicado por la fuente",
        "Telefone direto não informado na fonte oficial": "Teléfono directo no publicado por la fuente oficial",
        "Telefone direto nao informado na fonte oficial": "Teléfono directo no publicado por la fuente oficial",
        "Horário não informado na fonte oficial": "Horario no publicado por la fuente oficial",
        "Horario nao informado na fonte oficial": "Horario no publicado por la fuente oficial",
        "Atendimento mediante agendamento prévio": "Atención con cita previa",
        "Atendimento juridico": "Asistencia jurídica",
        "Regularizacao migratoria": "Regularización migratoria",
        "Cadastro de Pessoas Fisicas para imigrante": "Registro CPF para inmigrantes",
        "Intermediacao de vagas e orientacao profissional": "Intermediación de vacantes y orientación profesional",
        "Curso de lingua portuguesa para estrangeiros": "Curso de portugués para extranjeros",
        "Atendimento a pessoas em situacao de rua": "Atención a personas en situación de calle",
        "Encaminha para rede de acolhimento": "Deriva a la red de acogida",
        "Equipamento publico de seguranca alimentar": "Servicio publico de seguridad alimentaria",
        "Endereco nao divulgado por seguranca": "Dirección no divulgada por seguridad",
        "Acesso por encaminhamento, nao por chegada direta": "Acceso por derivación, no por llegada directa",
      },
    };
    if (exact[currentLang][reason]) return exact[currentLang][reason];
    return translateDataText(reason);
  }

  function translateReasons(service) {
    var reasons = service.reasons || [];
    if (currentLang === "pt") {
      return reasons.length ? reasons.join(" - ") : t("basicData");
    }

    var translated = [];
    if (!service.sourceRegistered || !service.sourceUrl) translated.push(translateReason("Fonte não registrada"));
    if (!service.contactConfirmed || !service.phone) translated.push(translateReason("Telefone não confirmado"));
    if (!service.addressSpecific || !service.address) translated.push(translateReason("Endereço a confirmar"));
    if (!service.hoursInformed || !service.hours) translated.push(translateReason("Horário a confirmar"));
    if (reasons.some(function (reason) { return /agendamento|cita|appointment/i.test(reason); })) {
      translated.push(t("appointmentRequired"));
    }
    if (!translated.length && reasons.length) translated.push(t("additionalReview"));
    return Array.from(new Set(translated)).join(" - ") || t("basicData");
  }

  function showToast(text) {
    var el = $("toast");
    el.textContent = text;
    el.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  function text(selector, value) {
    var el = document.querySelector(selector);
    if (el) el.textContent = value;
  }

  function attr(selector, name, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute(name, value);
  }

  function translateStatic() {
    document.documentElement.lang = t("htmlLang");
    document.title = t("title");
    attr('meta[name="description"]', "content", t("metaDescription"));
    text(".skip-link", t("skip"));
    attr(".brand", "aria-label", "Portal do Imigrante - " + t("footerHome"));
    text(".brand small", t("brandSub"));
    attr(".header-actions", "aria-label", t("headerAria"));
    attr(".language", "aria-label", t("languageAria"));
    $("fontButton").textContent = t("font");
    $("fontButton").setAttribute("aria-label", t("fontAria"));
    $("contrastButton").textContent = t("contrast");
    $("contrastButton").setAttribute("aria-label", t("contrastAria"));
    attr(".emergency-bar", "aria-label", t("emergencyAria"));
    attr(".trust", "aria-label", t("trustAria"));
    attr(".base-stats", "aria-label", t("baseStatusAria"));
    attr("#pagination", "aria-label", t("paginationAria"));
    text(".emergency-row > strong", t("emergencyTitle"));
    text('.emergency-row a[href="tel:190"] span', t("police"));
    text('.emergency-row a[href="tel:192"] span', t("ambulance"));
    text('.emergency-row a[href="tel:193"] span', t("firefighters"));
    text('.emergency-row a[href="tel:180"] span', t("women"));
    text('.emergency-row a[href="tel:100"] span', t("humanRights"));

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.dataset.i18n;
      if (t(key)) el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.dataset.i18nPlaceholder;
      if (t(key)) el.setAttribute("placeholder", t(key));
    });

    var statLabels = document.querySelectorAll(".base-badge span");
    if (statLabels[0]) statLabels[0].textContent = t("mappedServices");
    if (statLabels[1]) statLabels[1].textContent = t("officialSource");
    if (statLabels[2]) statLabels[2].textContent = t("reviewedUnits");
  }

  function setLanguage(lang) {
    currentLang = i18n[lang] ? lang : "pt";
    writeStorage("pi_lang", currentLang);
    translateStatic();
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      var active = btn.dataset.lang === currentLang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    populateCategories();
    populateRegions();
    populateStates();
    populateCities();
    renderSteps();
    renderServices();
  }

  function updateStepProgress() {
    var count = stepDefinitions.filter(function (step) { return checklist[step.id]; }).length;
    $("stepProgress").textContent = t("progress").replace("{count}", count).replace("{total}", stepDefinitions.length);
  }

  function focusSection(id) {
    var heading = $(id).querySelector("h2");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  }

  function renderSteps() {
    var grid = $("stepsGrid");
    updateStepProgress();
    grid.innerHTML = stepDefinitions
      .map(function (step, index) {
        var done = Boolean(checklist[step.id]);
        var content = t("steps")[step.id];
        var detailOpen = openStepDetails.has(step.id);
        var detailId = "step-detail-" + step.id;
        return [
          '<article class="step ' + (done ? "done" : "") + '">',
          '<div class="step-top"><span class="step-number">' + (index + 1) + '</span></div>',
          '<h3 id="step-title-' + step.id + '">' + escapeHTML(content.title) + "</h3>",
          '<p class="step-summary">' + escapeHTML(content.text) + "</p>",
          '<label><input type="checkbox" data-step="' + step.id + '" aria-describedby="step-title-' + step.id + '" ' + (done ? "checked" : "") + '><span>' + (done ? t("done") : t("markDone")) + "</span></label>",
          '<div class="step-actions">',
          '<button class="step-explain-button" type="button" data-step-explain="' + step.id + '" aria-expanded="' + detailOpen + '" aria-controls="' + detailId + '"><span>' + (detailOpen ? t("hideExplanation") : t("explainStep")) + '</span><b aria-hidden="true">' + (detailOpen ? "-" : "+") + "</b></button>",
          '<button class="text-button" type="button" data-step-category="' + step.category + '">' + t("seeServices") + "</button>",
          "</div>",
          '<div class="step-detail" id="' + detailId + '" ' + (detailOpen ? "" : "hidden") + ">",
          '<div><strong>' + t("stepPurpose") + '</strong><p>' + escapeHTML(content.purpose) + "</p></div>",
          '<div><strong>' + t("stepAction") + '</strong><p>' + escapeHTML(content.action) + "</p></div>",
          '<div class="step-attention"><strong>' + t("stepAttention") + '</strong><p>' + escapeHTML(content.attention) + "</p></div>",
          "</div>",
          "</article>",
        ].join("");
      })
      .join("");

    grid.querySelectorAll("[data-step]").forEach(function (input) {
      input.addEventListener("change", function () {
        checklist[input.dataset.step] = input.checked;
        writeStorage("pi_checklist", JSON.stringify(checklist));
        input.closest(".step").classList.toggle("done", input.checked);
        input.nextElementSibling.textContent = input.checked ? t("done") : t("markDone");
        updateStepProgress();
        showToast(input.checked ? t("stepDoneToast") : t("stepOpenToast"));
      });
    });

    grid.querySelectorAll("[data-step-category]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.dataset.stepCategory === "outros") {
          focusSection("oficiais");
          return;
        }
        submittedQuery = $("query").value = "";
        $("category").value = btn.dataset.stepCategory;
        page = 1;
        renderServices();
        focusSection("busca");
      });
    });

    grid.querySelectorAll("[data-step-explain]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var stepId = btn.dataset.stepExplain;
        if (openStepDetails.has(stepId)) openStepDetails.delete(stepId);
        else openStepDetails.add(stepId);
        renderSteps();
        var nextButton = grid.querySelector('[data-step-explain="' + stepId + '"]');
        if (nextButton) nextButton.focus();
      });
    });
  }

  function uniqueSorted(list) {
    return Array.from(new Set(list.filter(Boolean))).sort(function (a, b) {
      return a.localeCompare(b, "pt-BR");
    });
  }

  function option(value, label) {
    return '<option value="' + escapeHTML(value) + '">' + escapeHTML(label) + "</option>";
  }

  // Match institutional names, not mentions in addresses or referral notes.
  var serviceGroups = [
    { category: "saude", types: [
      ["hospital", "Hospital", "Hospital", "Hospital", /^hospital\b/],
      ["upa", "UPA", "UPA", "UPA", /^upa\b/],
      ["ubs", "UBS e atenção básica", "UBS and primary care", "UBS y atención primaria", /^(ubs|usf|esf|centro de saude)\b/],
      ["pronto", "Pronto atendimento e socorro", "Emergency care", "Urgencias", /^(pa|pronto socorro|pronto atendimento|upinha|instituto dr jose frota)\b/],
      ["caps", "CAPS · Saúde mental", "CAPS · Mental health", "CAPS · Salud mental", /^caps\b/],
      ["clinica", "Clínica-escola", "Teaching clinic", "Clínica universitaria", /^clinica escola\b/],
      ["programas", "Programas e secretarias de saúde", "Health programs and offices", "Programas y secretarías de salud", /^(programa|secretaria)\b/],
      ["farmacia", "Farmácia", "Pharmacy", "Farmacia", /^farmacia\b/]
    ] },
    { category: "assistencia", types: [
      ["cras", "CRAS", "CRAS", "CRAS", /^cras\b/],
      ["creas", "CREAS", "CREAS", "CREAS", /^creas\b/],
      ["cadunico", "Cadastro Único", "Single Registry", "Registro Único", /\bcadastro unico\b/],
      ["conselho", "Conselho Tutelar", "Child protection council", "Consejo tutelar", /^conselho tutelar\b/],
      ["mulher", "Apoio à mulher", "Support for women", "Apoyo a mujeres", /\bmulher(es)?\b/],
      ["agua", "Serviços de água", "Water services", "Servicios de agua", /tarifa social de agua|atendimento csa\b/],
      ["social", "Secretarias de assistência", "Social services offices", "Secretarías de asistencia", /^secretaria\b/]
    ] },
    { category: "acolhimento", types: [
      ["pop", "Centro POP", "Centro POP", "Centro POP", /\bcentro pop\b/],
      ["migrantes", "Apoio a migrantes", "Migrant support", "Apoyo a migrantes", /^(?!receita federal).*\b(ptrig|caritas|pastoral|imigrantes?|migrantes?|refugiados?)\b/],
      ["abordagem", "Abordagem e encaminhamento", "Outreach and referrals", "Asistencia en calle y derivación", /^(seas|encaminhamento|fundacao de acao social)\b/],
      ["abrigo", "Abrigos e casas de passagem", "Shelters and transit homes", "Albergues y casas de paso", /^(abrigo|albergue|casa abrigo|casa de passagem|unidade de acolhimento)\b/],
      ["rodoviaria", "Rodoviária", "Bus station", "Terminal de autobuses", /\brodoviari[ao]\b/]
    ] },
    { category: "trabalho", types: [
      ["emprego", "Emprego e Sine", "Jobs and Sine", "Empleo y Sine", /^(sine|idt sine|sistema|agencia|casa do trabalhador|cepat|nat)\b/],
      ["gestao", "Serviços municipais de trabalho", "Municipal employment services", "Servicios municipales de empleo", /^(secretaria|servicos municipais)\b/],
      ["cursos", "Formação profissional", "Job training", "Formación profesional", /^escola de educacao profissional\b/]
    ] },
    { category: "alimentacao", types: [
      ["restaurante", "Restaurante popular", "Community restaurant", "Restaurante popular", /^restaurante\b/]
    ] },
    { category: "outros", title: ["Documentos, direitos e educação", "Documents, rights and education", "Documentos, derechos y educación"], types: [
      ["cpf", "CPF", "CPF", "CPF", /\bcpf\b/],
      ["receita", "Receita Federal", "Federal Revenue", "Receita Federal", /^receita federal\b/],
      ["regularizacao", "Regularização migratória · PF", "Immigration services · PF", "Regularización migratoria · PF", /^policia federal (migracao|setor de imigracao|unidade de registro)\b/],
      ["crnm", "Retirada de CRNM", "CRNM collection", "Retiro de CRNM", /\bretirada de crnm\b/],
      ["defensoria", "Defensoria Pública", "Public defender", "Defensoría Pública", /^defensoria\b/],
      ["procon", "Procon", "Procon", "Procon", /\bprocon\b/],
      ["cidadao", "Atendimento ao cidadão", "Citizen services", "Atención al ciudadano", /^(central ja|posto sac|posto de identificacao|uai|super facil|pronto atendimento ao cidadao|servicos ao cidadao)\b/],
      ["transito", "Trânsito · Ciretran", "Traffic services · Ciretran", "Tránsito · Ciretran", /^ciretran\b/],
      ["seguranca", "Distrito policial", "Police station", "Comisaría", /\bdistrito policial\b/],
      ["ouvidoria", "Ouvidorias e cartas de serviços", "Ombudsman and service guides", "Defensor del usuario y guías", /^(ouvidoria|carta de servicos)\b/],
      ["educacao", "Coordenação de educação", "Education office", "Coordinación de educación", /^coordenadoria geral de educacao\b/],
      ["portugues", "Curso de português", "Portuguese classes", "Curso de portugués", /\blingua portuguesa\b/]
    ] }
  ];

  // These names occur under multiple source categories.
  var crossCategory = new Set(["pop", "cras", "migrantes", "mulher", "agua"]);

  function classify(service) {
    var name = normalize(service.name).replace(/[^a-z0-9]+/g, " ").trim();
    var types = [];
    serviceGroups.forEach(function (group) {
      group.types.forEach(function (type) {
        if (type[0] === "ubs" && service.territory) types.push("ubs");
        else if ((group.category === service.category || crossCategory.has(type[0])) && type[4].test(name)) types.push(type[0]);
      });
    });
    return types;
  }

  var typesByService = new Map();
  var availableTypes = new Set();
  var queryAliases = new Map();

  function populateCategories() {
    var previous = $("category").value;
    var lang = { pt: 0, en: 1, es: 2 }[currentLang];
    var html = option("", categoryLabel("todos"));
    serviceGroups.forEach(function (group) {
      var label = categoryLabel(group.category);
      html += '<optgroup label="' + escapeHTML(group.title ? group.title[lang] : label) + '">';
      html += option(group.category, label);
      group.types.forEach(function (type) {
        if (!availableTypes.has(type[0])) return;
        html += option(type[0], type[lang + 1]);
      });
      html += "</optgroup>";
    });
    $("category").innerHTML = html;
    $("category").value = previous;
  }

  function populateRegions() {
    var previous = $("region").value;
    $("region").innerHTML = option("", t("all")) + uniqueSorted(data.map(function (service) { return service.region; })).map(function (value) {
      var labels = {
        en: { Norte: "North", Nordeste: "Northeast", "Centro-Oeste": "Central-West", Sudeste: "Southeast", Sul: "South", "Não informado": "Not informed" },
        es: { Norte: "Norte", Nordeste: "Nordeste", "Centro-Oeste": "Centro-Oeste", Sudeste: "Sudeste", Sul: "Sur", "Não informado": "No informado" },
      };
      return option(value, (labels[currentLang] && labels[currentLang][value]) || value);
    }).join("");
    $("region").value = previous;
  }

  function populateStates() {
    var region = $("region").value;
    var previous = $("state").value;
    var list = data.filter(function (service) { return !region || service.region === region; }).map(function (service) { return service.state; });
    $("state").innerHTML = option("", t("allMasc")) + uniqueSorted(list).map(function (value) {
      return option(value, translateKnownValue(value));
    }).join("");
    $("state").value = Array.from($("state").options).some(function (item) { return item.value === previous; }) ? previous : "";
  }

  function populateCities() {
    var region = $("region").value;
    var state = $("state").value;
    var previous = $("city").value;
    var list = data
      .filter(function (service) { return (!region || service.region === region) && (!state || service.state === state); })
      .map(function (service) { return service.city; });
    $("city").innerHTML = option("", t("all")) + uniqueSorted(list).map(function (value) {
      return option(value, translateKnownValue(value));
    }).join("");
    $("city").value = Array.from($("city").options).some(function (item) { return item.value === previous; }) ? previous : "";
  }

  function documentsFor(category) {
    return t("docs")[category] || t("docs").outros;
  }

  function categoryForQuery(q) {
    // Keep the search examples and translated labels usable after a language switch.
    if (!q) return "";
    return Object.keys(i18n.pt.categories).find(function (key) {
      return key !== "todos" && Object.keys(i18n).some(function (lang) {
        return normalize(i18n[lang].categories[key]) === q;
      });
    });
  }

  function filtered() {
    var q = normalize(submittedQuery).trim().replace(/\s+/g, " ");
    var queryCategory = categoryForQuery(q);
    var queryType = queryAliases.get(q);
    var region = $("region").value;
    var state = $("state").value;
    var city = $("city").value;
    var category = $("category").value;
    return data
      .filter(function (service) {
        var hay = normalize([service.name, service.category, service.region, service.state, service.city, service.address, service.cnes, service.territory ? "UBS atenção básica saúde da família primary care atención primaria" : ""].join(" "));
        var types = typesByService.get(service);
        return (queryType ? types.includes(queryType) : !q || hay.includes(q) || service.category === queryCategory) &&
          (!region || service.region === region) &&
          (!state || service.state === state) &&
          (!city || service.city === city) &&
          (!category || service.category === category || types.includes(category));
      })
      .sort(function (a, b) {
        var official = Number(Boolean(b.sourceRegistered)) - Number(Boolean(a.sourceRegistered));
        var priority = { Urgente: 0, Alta: 1, "Media": 2, "Média": 2, Baixa: 3 };
        var aPriority = Object.prototype.hasOwnProperty.call(priority, a.priority) ? priority[a.priority] : 9;
        var bPriority = Object.prototype.hasOwnProperty.call(priority, b.priority) ? priority[b.priority] : 9;
        return official || (aPriority - bPriority) || a.name.localeCompare(b.name, "pt-BR");
      });
  }

  function card(service) {
    var canCall = service.sourceRegistered && service.contactConfirmed && service.phone;
    var canRoute = service.sourceRegistered && service.addressSpecific && service.map;
    var rawPhone = String(service.phone || "");
    var dial = canCall ? (rawPhone.match(/\+?\d[\d\s().-]{2,}/) || [rawPhone])[0].replace(/[^0-9+]/g, "") : "";
    var mapUrl = canRoute ? safeHttpsUrl(service.map) : "";
    var sourceUrl = service.sourceRegistered ? safeHttpsUrl(service.sourceUrl) : "";
    var phone = dial && /^\+?\d{3,15}$/.test(dial) ? '<a href="tel:' + escapeHTML(dial) + '">' + t("call") + "</a>" : "";
    var route = mapUrl ? '<a class="route" href="' + escapeHTML(mapUrl) + '" target="_blank" rel="noopener noreferrer">' + t("route") + "</a>" : "";
    var source = sourceUrl ? '<a href="' + escapeHTML(sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + t("source") + "</a>" : "";
    var saved = favorites.has(service.id);
    var locationLabel = [service.city, service.state].filter(function (value) {
      return value && normalize(value) !== "nao informado";
    }).join(" - ") || t("notConfirmed");
    var reasons = service.territory ? t("directoryWarning") : translateReasons(service);
    var verified = service.verified ? " - " + t("checkedAt") + " " + escapeHTML(service.verified) : "";
    var notice = service.territory ? t("directoryNote") : service.notice ? translateDataText(service.notice) : "";

    return [
      '<article class="service-card">',
      "<header><div><h3>" + escapeHTML(service.name) + '</h3><div class="location">' + escapeHTML(locationLabel) + '</div></div><span class="tag">' + escapeHTML(categoryLabel(service.category)) + "</span></header>",
      '<div class="warning"><b>' + t("confirmBefore") + "</b> " + escapeHTML(reasons) + ".</div>",
      '<dl class="meta">',
      "<div><dt>" + t("address") + "</dt><dd>" + escapeHTML(translateAddress(service.address || t("notConfirmed"))) + "</dd></div>",
      "<div><dt>" + t("phone") + "</dt><dd>" + escapeHTML(service.territory && service.phone && !service.phoneSourceUrl ? service.phone + " (" + t("directoryTag") + ")" : translateKnownValue(service.phoneLabel || t("notConfirmed"))) + "</dd></div>",
      "<div><dt>" + t("hours") + "</dt><dd>" + escapeHTML(translateHours(service.hours || t("notConfirmed"))) + "</dd></div>",
      "<div><dt>" + t("bring") + "</dt><dd>" + escapeHTML(documentsFor(service.category)) + "</dd></div>",
      "</dl>",
      '<div class="service-actions" role="group" aria-label="' + escapeHTML(service.name) + '">' + phone + route + source + '<button type="button" data-favorite="' + escapeHTML(service.id) + '" aria-pressed="' + saved + '" class="' + (saved ? "saved" : "") + '">' + (saved ? t("saved") : t("save")) + "</button></div>",
      '<div class="service-note">' + t("recordNote") + " - " + t("reviewPriority") + ": " + escapeHTML(priorityLabel(service.priority)) + verified + " - " + (notice ? escapeHTML(notice) : t("confirmTravel")) + "</div>",
      "</article>",
    ].join("");
  }

  function renderPagination(total) {
    var pages = Math.ceil(total / pageSize);
    if (pages <= 1) {
      $("pagination").innerHTML = "";
      return;
    }

    var start = Math.max(1, page - 2);
    var end = Math.min(pages, start + 4);
    start = Math.max(1, end - 4);
    var html = "";
    if (page > 1) html += '<button type="button" data-page="' + (page - 1) + '" aria-label="' + t("prevPage") + '">&lt;</button>';
    for (var p = start; p <= end; p += 1) {
      html += '<button type="button" data-page="' + p + '" class="' + (p === page ? "active" : "") + '" aria-current="' + (p === page ? "page" : "false") + '">' + p + "</button>";
    }
    if (page < pages) html += '<button type="button" data-page="' + (page + 1) + '" aria-label="' + t("nextPage") + '">&gt;</button>';
    $("pagination").innerHTML = html;
    $("pagination").querySelectorAll("[data-page]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        page = Number(btn.dataset.page);
        renderServices();
        focusResults();
      });
    });
  }

  function focusResults() {
    var count = $("resultCount");
    count.tabIndex = -1;
    count.focus({ preventScroll: true });
    count.scrollIntoView({ block: "start" });
  }

  function renderServices() {
    if (loadFailed) {
      $("resultCount").textContent = t("baseLoadError");
      $("serviceGrid").innerHTML = '<div class="empty"><b>' + t("baseUnavailable") + "</b><p>" + t("baseUnavailableText") + "</p></div>";
      return;
    }
    if (!submittedQuery && !["category", "region", "state", "city"].some(function (id) { return $(id).value; })) {
      $("resultCount").textContent = t("idlePrompt");
      $("serviceGrid").innerHTML = "";
      renderPagination(0);
      return;
    }
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / pageSize));
    if (page > pages) page = 1;
    var shown = list.slice((page - 1) * pageSize, page * pageSize);
    $("resultCount").textContent = list.length + " " + t("service") + (list.length === 1 ? " " + t("foundOne") : "s " + t("foundMany"));
    $("serviceGrid").innerHTML = shown.length
      ? shown.map(card).join("")
      : '<div class="empty"><b>' + t("noServiceTitle") + "</b><p>" + t("noServiceText") + "</p></div>";
    renderPagination(list.length);
    $("serviceGrid").querySelectorAll("[data-favorite]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.dataset.favorite;
        if (favorites.has(id)) favorites.delete(id);
        else favorites.add(id);
        writeStorage("pi_favorites", JSON.stringify(Array.from(favorites)));
        btn.classList.toggle("saved", favorites.has(id));
        btn.setAttribute("aria-pressed", String(favorites.has(id)));
        btn.textContent = favorites.has(id) ? t("saved") : t("save");
        showToast(favorites.has(id) ? t("favoriteAdded") : t("favoriteRemoved"));
      });
    });
  }

  function clearFilters() {
    submittedQuery = $("query").value = "";
    $("region").value = "";
    $("state").value = "";
    $("city").value = "";
    populateStates();
    $("state").value = "";
    populateCities();
    $("city").value = "";
    $("category").value = "";
    page = 1;
    renderServices();
  }

  async function init() {
    try {
      var payload = window.PORTAL_DATA || null;
      if (!payload || !Array.isArray(payload.services)) {
        var response = await fetch("data/services.json");
        if (!response.ok) throw new Error("Failed to load database");
        payload = await response.json();
      }

      if (!payload || !Array.isArray(payload.services)) throw new Error("Invalid database");
      data = payload.services;
      data.forEach(function (service) {
        var types = classify(service);
        typesByService.set(service, types);
        types.forEach(function (type) { availableTypes.add(type); });
      });
      serviceGroups.forEach(function (group) {
        group.types.forEach(function (type) {
          type.slice(1, 4).forEach(function (label) { queryAliases.set(normalize(label), type[0]); });
        });
      });
      ["job", "emprego", "empleo", "sine"].forEach(function (key) { queryAliases.set(key, "emprego"); });
      ["ubs", "caps", "cadunico", "regularizacao"].forEach(function (key) { queryAliases.set(key, key); });
      meta = payload.meta || {};
      $("baseTotal").textContent = String(data.length);
      $("officialTotal").textContent = String((meta.stats && meta.stats.withSource) || data.filter(function (service) { return service.sourceRegistered; }).length);
      var coverage = meta.coverageSummary || {};
      $("coverageTotal").textContent = String(coverage.scope === "territorial-initial" ? coverage.reviewedUnits : "–") + "/" + String(coverage.totalUnits || 27);
    } catch (error) {
      loadFailed = true;
    }
    setLanguage(currentLang);
  }

  $("searchForm").addEventListener("submit", function (event) {
    event.preventDefault();
    submittedQuery = $("query").value.trim();
    page = 1;
    renderServices();
    focusResults();
  });
  $("query").addEventListener("input", function () {
    if (!submittedQuery) return;
    submittedQuery = "";
    page = 1;
    renderServices();
  });
  $("category").addEventListener("change", function () { page = 1; renderServices(); });
  $("region").addEventListener("change", function () { populateStates(); populateCities(); page = 1; renderServices(); });
  $("state").addEventListener("change", function () { populateCities(); page = 1; renderServices(); });
  $("city").addEventListener("change", function () { page = 1; renderServices(); });
  $("clearFilters").addEventListener("click", clearFilters);
  $("resetSteps").addEventListener("click", function () {
    checklist = {};
    writeStorage("pi_checklist", "{}");
    renderSteps();
    showToast(t("resetToast"));
  });
  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setLanguage(btn.dataset.lang);
    });
  });
  $("contrastButton").addEventListener("click", function () {
    var active = document.body.classList.toggle("contrast");
    this.setAttribute("aria-pressed", String(active));
    writeStorage("pi_contrast", active ? "1" : "0");
  });
  $("fontButton").addEventListener("click", function () {
    var current = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--font-size"), 10) || 16;
    var next = current >= 20 ? 16 : current + 2;
    document.documentElement.style.setProperty("--font-size", next + "px");
    writeStorage("pi_font", String(next));
  });

  if (readStorage("pi_contrast") === "1") {
    document.body.classList.add("contrast");
    $("contrastButton").setAttribute("aria-pressed", "true");
  }
  var storedFont = parseInt(readStorage("pi_font"), 10);
  var safeFont = [16, 18, 20].indexOf(storedFont) >= 0 ? storedFont : 16;
  document.documentElement.style.setProperty("--font-size", safeFont + "px");
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
  init();
})();
