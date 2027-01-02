import type { TopicId } from "./topics.ts";

// Même format que les fiches du programme. Les deux premières réponses
// correspondent aux questions initiale et de reprise, les deux autres sont des distracteurs.
type Practice = [
  text: string, labels: [string,string,string], prompts: [string,string],
  choices: [string,string,string,string], example: string, transfer: string, concept: string,
];
export const topicLessons: Record<TopicId, Practice> = {
  urbanisation: [
    "Au Québec, au début du XXᵉ siècle, la majorité de la population est [rurale/urbaine]. Les emplois en [usine] attirent des familles des campagnes et des immigrants. De nouveaux [quartiers] apparaissent. En [1921/1901], les villes regroupent [plus/moins] de la moitié des habitants.",
    ["majorité au début du siècle","année de la majorité urbaine","part des citadins par rapport à la moitié"],
    ["Qu’est-ce qui attire des familles vers les villes ?", "Quel signe indique que la ville s’étend ?"],
    ["Des emplois industriels","La construction de quartiers en périphérie","Une récolte abondante","La fermeture des ateliers"],
    "Des familles quittent la campagne pour s’installer près des manufactures.", "Des travailleurs venus de l’étranger et des campagnes font grandir la population des villes.", "La croissance de la population urbaine"
  ],
  villes: [
    "[Hull/Québec] se situe en Outaouais. [Montréal] occupe une île du [Saint-Laurent]. En suivant le fleuve vers le [nord-est/sud-ouest], on rejoint Québec. En Estrie se trouve [Sherbrooke/Trois-Rivières].",
    ["ville de l’Outaouais","direction de Montréal à Québec","ville de l’Estrie"],
    ["Quelle ville se trouve en aval de Montréal sur le fleuve ?", "Quelle ville est située sur une île du fleuve, en amont de Québec ?"],
    ["Québec","Montréal","Hull","Sherbrooke"],
    "Un élève repère Hull et Sherbrooke à l’aide des régions.", "Une carte situe les grandes villes par rapport au Saint-Laurent.", "La localisation des villes du Québec"
  ],
  logement: [
    "À Montréal, les familles [ouvrières/bourgeoises] vivent souvent dans des logements plus exigus que les familles aisées. Quand plusieurs personnes partagent une même [pièce], les contacts sont [fréquents/rares]. Le manque de [toilettes] peut aussi [accroître/réduire] les risques de maladie.",
    ["familles étudiées","fréquence des contacts","effet sur le risque de maladie"],
    ["Quel facteur facilite la transmission d’une infection respiratoire ?", "Quel indice renseigne sur les installations sanitaires ?"],
    ["Plusieurs personnes dormant dans une pièce","La présence de toilettes extérieures à fosse","Le prix du loyer","La distance de l’usine"],
    "Une famille nombreuse vit dans une seule pièce.", "Une enquête compare les toilettes disponibles dans des logements de quartiers ouvriers et bourgeois.", "L’inégalité des conditions de logement"
  ],
  nourrissons: [
    "Le lait mal conservé présente un risque pour les [nourrissons/adultes seulement]. Les [dispensaires] de la Goutte de lait distribuent un produit plus [sûr/contaminé] et conseillent les [familles]. Ils contribuent ainsi à [réduire/augmenter] la mortalité infantile.",
    ["enfants visés","qualité du produit distribué","effet recherché sur la mortalité"],
    ["Quel problème peut apparaître pendant le transport ?", "Quelle intervention protège les bébés ?"],
    ["La contamination du lait","La distribution de lait contrôlé","La vente de billets de train","L’allongement des horaires"],
    "Une mère reçoit des conseils sur la préparation des biberons.", "Un dispensaire fournit du lait contrôlé aux familles pour éviter des infections chez les bébés.", "La prévention de la mortalité infantile"
  ],
  filtration: [
    "Au début du XXᵉ siècle, de l’eau [contaminée/purifiée] peut transmettre la [typhoïde]. Montréal entreprend la construction d’une usine de [filtration/pompage seulement] pour traiter l’eau de l’[aqueduc] et [limiter/favoriser] les épidémies.",
    ["eau à risque","traitement choisi","effet souhaité sur les épidémies"],
    ["Que cherche-t-on à améliorer en traitant l’eau ?", "Quel réseau amène ensuite cette eau aux habitants ?"],
    ["La qualité de l’eau potable","L’aqueduc","Les égouts","Le réseau ferroviaire"],
    "La municipalité équipe son usine pour retenir les impuretés.", "L’eau destinée aux robinets traverse des filtres avant sa distribution.", "La filtration de l’eau potable"
  ],
  egouts: [
    "Dans certaines [rues] et cours, des eaux [usées/potables] s’accumulent. Grâce aux [égouts/aqueducs], elles sont évacuées par des [conduites]. Les habitants sont alors [moins/plus] exposés à la contamination.",
    ["type d’eau à évacuer","réseau utilisé","exposition après les travaux"],
    ["Que transporte le réseau souterrain après usage domestique ?", "Quel changement rend les cours plus salubres ?"],
    ["Les eaux de lavage","La disparition des flaques d’eau sale","Les ordures solides","L’augmentation des loyers"],
    "Une cour est raccordée à une conduite d’évacuation.", "Après des travaux, l’eau de lessive ne s’écoule plus au milieu de la rue.", "L’assainissement par les égouts"
  ],
  tramways: [
    "À Québec, les [tramways] d’abord tirés par des [chevaux/locomotives] passent à l’[électricité]. Avec la croissance des villes, les besoins de déplacement [augmentent/diminuent]. Des lignes sont [prolongées/supprimées] pour desservir les nouveaux quartiers.",
    ["traction d’origine","évolution des besoins","adaptation des lignes"],
    ["Quel indice signale un changement de source d’énergie ?", "Qu’est-ce qui rapproche un quartier éloigné des lieux de travail ?"],
    ["Une perche reliée à un fil électrique","Une ligne qui dessert le nouveau quartier","Un billet moins lisible","Une voie désaffectée"],
    "Les voitures circulent désormais sans attelage grâce au courant électrique.", "Une compagnie prolonge ses lignes pour transporter les travailleurs vers le centre.", "Le développement du transport en commun"
  ],
  arvida: [
    "Dans les années [1920/1880], une entreprise ouvre une [aluminerie] à Arvida. Pour loger sa [main-d’œuvre/clientèle] et les familles, elle fait bâtir des [maisons] [près/loin] de l’usine.",
    ["décennie","personnes à loger","emplacement du quartier"],
    ["Pourquoi de nouveaux travailleurs arrivent-ils dans la région ?", "Comment l’entreprise facilite-t-elle leur installation ?"],
    ["Pour occuper des emplois industriels","En faisant construire des logements","En fermant les ateliers","Pour cultiver les Prairies"],
    "Des rues sont tracées près du complexe industriel pour accueillir le personnel.", "Une compagnie aménage un quartier résidentiel pour les familles de ses ouvriers.", "La création d’un quartier par une entreprise"
  ],
  bains: [
    "À Montréal, de nombreux logements [ouvriers/bourgeois] n’ont pas de [baignoire]. Les bains publics servent d’abord à [se laver/faire des compétitions]. Dans les années [1930], la natation sportive [s’ajoute/se substitue entièrement] à cette fonction d’hygiène.",
    ["logements concernés","usage initial","rapport entre les usages"],
    ["Quelle installation répond au besoin de propreté ?", "Quel indice révèle un usage sportif du bâtiment ?"],
    ["Les douches individuelles","La tenue de compétitions de natation","Les conduites d’égout","Les horaires de travail"],
    "Une famille sans baignoire utilise les douches municipales.", "Un établissement municipal permet aux habitants de faire leur toilette et de pratiquer la natation.", "Les fonctions des bains publics"
  ],
  prevention: [
    "Les bains publics donnent accès à des [douches/consultations]. Les dispensaires de la Goutte de lait fournissent du lait [contrôlé] aux [nourrissons/ouvriers adultes]. Ces services visent à [prévenir/propager] les maladies et à protéger la [santé] des habitants.",
    ["équipement des bains","public des dispensaires","but commun"],
    ["Quelle mesure favorise l’hygiène corporelle ?", "Quelle mesure réduit le risque d’infection alimentaire chez les bébés ?"],
    ["Ouvrir des bains de quartier","Contrôler le lait distribué","Construire une gare","Prolonger une rue"],
    "La ville offre aux familles un lieu pour faire leur toilette.", "Des mesures d’hygiène dans les quartiers et des soins aux bébés visent à éviter les maladies.", "La prévention en santé publique"
  ],
  services: [
    "Les [tramways] transportent les voyageurs. Des équipes ramassent les [ordures/billets] et les [pompiers/médecins] combattent les incendies. Les [dispensaires] distribuent du lait contrôlé pour [prévenir/traiter après coup] des maladies.",
    ["collecte municipale","lutte contre les incendies","but des soins préventifs"],
    ["Quel indice correspond au transport en commun ?", "Quel indice signale la collecte des déchets ?"],
    ["Une voiture sur rails","Des poubelles vidées dans une voiture","Des lances à incendie","Des biberons préparés au dispensaire"],
    "Des équipes municipales répondent aux besoins quotidiens des citadins.", "Un quartier dispose de transports, de soins préventifs et d’une protection contre les incendies.", "La diversité des services urbains"
  ],
  syndicats: [
    "Les [travailleurs] forment un [syndicat/parti] pour défendre [ensemble/individuellement] leurs intérêts. Face à l’[employeur], ils cherchent à [améliorer/détériorer] leurs conditions de travail, comme les salaires ou les horaires.",
    ["organisation","mode d’action","but recherché"],
    ["Qu’est-ce qui renforce le poids des salariés ?", "Quelle demande porte sur le temps de travail ?"],
    ["Présenter des demandes communes","Réduire la durée de la journée","Remplacer les délégués par le patron","Fermer l’usine"],
    "Les ouvriers choisissent des délégués pour défendre leurs demandes.", "Les salariés d’un atelier se réunissent pour réclamer ensemble de meilleurs salaires.", "La défense collective des intérêts des travailleurs"
  ],
  eglise: [
    "Les syndicats [internationaux/catholiques] sont généralement laïques. Pour conserver son [influence] auprès des ouvriers, l’[Église/administration municipale] encourage la formation de syndicats inspirés par la doctrine sociale [catholique/libérale]. Un [aumônier] peut y conseiller les membres.",
    ["syndicats généralement laïques","institution qui encourage les syndicats confessionnels","inspiration religieuse"],
    ["Quel indice témoigne d’un lien religieux dans un syndicat ?", "Quel but l’autorité religieuse poursuit-elle ?"],
    ["Les conseils d’un prêtre","Garder une influence auprès des travailleurs","Interdire toute association ouvrière","Fixer le prix des produits"],
    "Un prêtre rappelle les principes de la doctrine sociale aux membres.", "Une organisation ouvrière s’inspire des enseignements de l’Église pour guider son action.", "L’influence religieuse sur le syndicalisme"
  ],
  majorite: [
    "Au Québec, la part estimée des [syndiqués] affiliés aux syndicats internationaux passe de [79/49] % en 1911 à [56/46] % en 1921, puis à [76] % en 1931. À ces trois dates, ils constituent une [majorité/minorité].",
    ["part en 1911 (%)","part en 1921 (%)","position aux trois dates"],
    ["À quelle date la part est-elle la plus faible ?", "Quel seuil reste dépassé aux trois dates ?"],
    ["1921","La moitié des syndiqués","1931","Les trois quarts des syndiqués"],
    "Même au point le plus bas, plus de la moitié des syndiqués appartiennent au même courant.", "La proportion varie d’une année observée à l’autre, mais les syndicats internationaux restent majoritaires aux dates étudiées.", "La continuité malgré des fluctuations"
  ],
  pression: [
    "Quand des [ouvriers] font grève, la production peut [ralentir/accélérer]. Si les [commandes] ne sont pas livrées, l’employeur risque des [pertes/gains]. Cette pression peut le pousser à [négocier/embaucher automatiquement] pour que le travail reprenne.",
    ["effet sur la production","risque financier","issue possible"],
    ["Quel problème coûte de l’argent au patron ?", "Comment les deux parties peuvent-elles chercher une entente ?"],
    ["Des ventes perdues","Par des discussions sur les demandes","Des livraisons en avance","Par une hausse garantie par la grève"],
    "La fermeture temporaire d’un atelier retarde des livraisons.", "Craignant de perdre ses clients pendant l’arrêt de travail, un patron accepte de discuter.", "La pression économique d’une grève"
  ],
  textile: [
    "En [1937], les représentants syndicaux veulent [négocier/imposer seuls] les conditions de travail à la Dominion Textile. La direction [refuse/accepte] alors de reconnaître le [syndicat] comme porte-parole des [ouvriers/actionnaires].",
    ["démarche syndicale","réaction patronale","personnes représentées"],
    ["Sur quoi les deux parties s’opposent-elles ?", "Que veulent conclure les délégués avec la compagnie ?"],
    ["Le rôle du syndicat comme interlocuteur","Une convention collective","Un contrat de vente","L’emplacement de la manufacture"],
    "Des ouvriers demandent que leur représentant soit reçu par le patron.", "Une direction conteste le droit des délégués de discuter au nom du personnel.", "Le conflit sur la reconnaissance syndicale"
  ],
  midinettes: [
    "À Montréal, en [1937], des ouvrières de la [confection/métallurgie] dénoncent de longues semaines de travail. Elles font [grève] pour exercer une pression sur les [employeurs/clients]. Certains signent un contrat qui [réduit/prolonge] la durée du travail.",
    ["industrie","personnes visées par la pression","effet du contrat sur la durée"],
    ["Qu’est-ce qui motive la mobilisation ?", "Pourquoi certains patrons acceptent-ils de discuter ?"],
    ["Les horaires trop longs","Pour que la production reprenne","L’absence de commandes depuis dix ans","Pour interdire la vente des vêtements"],
    "Des couturières interrompent le travail pour améliorer leurs conditions.", "Après un arrêt de travail dans les ateliers de vêtements, un contrat prévoit des semaines moins longues.", "La grève des midinettes"
  ],
  aluminium: [
    "En [1941], une grève à Arvida menace la [production] d’[aluminium/acier]. Ce métal sert à fabriquer des [avions/médicaments] destinés aux forces armées. Le gouvernement [fédéral/municipal] intervient rapidement pour protéger l’effort de guerre.",
    ["métal produit","matériel militaire","gouvernement qui intervient"],
    ["Quel danger représente un arrêt prolongé ?", "Pourquoi cette usine a-t-elle une importance stratégique ?"],
    ["Une pénurie de métal","Elle fournit une matière utile à la défense","Une hausse automatique des salaires","Elle fabrique tous les avions du pays"],
    "Une grève menace la disponibilité d’une matière utilisée dans les avions.", "En pleine guerre, Ottawa intervient pour éviter une pénurie qui retarderait des livraisons militaires.", "La protection de la production de guerre"
  ],
  chomage: [
    "Pendant la crise des années [1930], le chômage est [élevé/faible]. Des personnes cherchent du [travail]. Il devient plus [facile/difficile] de remplacer les grévistes, ce qui peut [freiner/encourager] la mobilisation des salariés.",
    ["niveau du chômage","possibilité de remplacement","effet de la crainte sur la mobilisation"],
    ["Quelle crainte fait hésiter les ouvriers ?", "Qu’est-ce qui aide un patron à poursuivre la production ?"],
    ["Perdre leur emploi","Trouver des remplaçants","Recevoir un meilleur salaire","Arrêter toutes les machines"],
    "Des travailleurs hésitent à quitter leur poste alors que les emplois sont rares.", "Un employeur peut recruter parmi les nombreuses personnes sans emploi, ce qui décourage la grève.", "Les obstacles à la mobilisation en temps de crise"
  ],
  accidents: [
    "Au [Québec], autrefois, l’ouvrier blessé devait généralement prouver une [faute/perte de revenu] de l’employeur. Avec la loi de [1909/1937], cette preuve devient [facultative/obligatoire] pour obtenir une [indemnité] dans les cas visés.",
    ["preuve auparavant exigée","année du changement","preuve de faute après la loi"],
    ["Qu’est-ce qui devient plus accessible après un accident ?", "Quelle exigence est levée pour les travailleurs visés ?"],
    ["Une compensation financière","Démontrer la responsabilité du patron","Une hausse de salaire","Le droit de vote"],
    "Un travailleur blessé demande une somme pour compenser son préjudice.", "Un ouvrier visé par la loi obtient une compensation même sans établir la faute de son employeur.", "L’indemnisation des accidents du travail"
  ],
  salaires: [
    "Au Québec, une loi sur le salaire [minimum] des travailleuses de l’industrie est adoptée en [1919/1929]. Elle entre en vigueur en [1925]. En [1937/1909], la protection s’étend aussi aux [hommes/femmes seulement] dans de nombreux métiers.",
    ["année d’adoption","année de l’élargissement","nouveaux bénéficiaires"],
    ["À qui la protection est-elle destinée au départ ?", "Que signifie l’élargissement du champ de la loi ?"],
    ["Aux travailleuses visées","Davantage de catégories de salariés sont couvertes","À tous les chefs d’entreprise","Tous les salaires deviennent identiques"],
    "Une loi établit un seuil de rémunération pour des travailleuses.", "Des travailleurs masculins de nombreux métiers sont désormais protégés eux aussi par un plancher salarial.", "L’élargissement de la protection du salaire minimum"
  ],
  origines: [
    "De 1905 à [1914], les immigrants qui arrivent au [Canada] ont des origines de plus en plus [variées/uniformes]. La part des Italiens [augmente/diminue], tout comme celle des [Polonais/Suédois].",
    ["évolution des origines","part des Italiens","autre groupe en progression"],
    ["Que compare-t-on pour repérer une diversification ?", "Que signifie une part plus élevée des arrivées ?"],
    ["Les proportions selon l’origine à deux dates","Le groupe représente un pourcentage plus grand du total","Le nombre de villes canadiennes","Le groupe forme forcément une majorité"],
    "Plusieurs groupes européens prennent une place croissante parmi les arrivants.", "La répartition des nouveaux arrivants change à mesure que leurs pays d’origine se multiplient.", "La diversification de l’immigration"
  ],
  prairies: [
    "Le gouvernement canadien souhaite peupler les [Prairies/Maritimes]. Ses campagnes à l’[étranger] attirent des familles en faisant connaître les terres [agricoles/industrielles]. Leur installation contribue à la [croissance/baisse] de la [population] de l’Ouest.",
    ["région visée","vocation des terres","effet démographique"],
    ["Quel moyen permet de rejoindre des familles à l’étranger ?", "Pourquoi le Canada invite-t-il des cultivateurs à venir dans l’Ouest ?"],
    ["Des affiches de recrutement","Pour développer l’agriculture","Un contrôle médical au port","Pour limiter la culture du blé"],
    "Une affiche canadienne vante les terres à cultiver dans l’Ouest.", "Des familles venues d’Europe s’installent sur des terres des Prairies à la suite de campagnes de recrutement.", "Le peuplement de l’Ouest par l’immigration"
  ],
  port: [
    "Au [port] de Québec, les immigrants débarquent du [navire/train]. On vérifie notamment leur état de [santé]. Des personnes les orientent vers les [trains/ateliers] pour [poursuivre/interrompre] leur voyage.",
    ["moyen d’arrivée","transport vers l’intérieur","but de l’orientation"],
    ["Quel geste correspond à une vérification à l’arrivée ?", "Quel geste facilite le départ vers une autre ville ?"],
    ["Examiner les voyageurs","Indiquer le quai d’embarquement ferroviaire","Distribuer des terres à l’étranger","Fixer le salaire minimum"],
    "Une famille passe un examen médical après une traversée.", "Après avoir débarqué, des voyageurs passent les contrôles puis sont dirigés vers la gare.", "L’accueil et le transit au port de Québec"
  ],
  accueil: [
    "Les agents d’[immigration] vérifient si les voyageurs remplissent les conditions d’[admission/embauche]. Des organismes [communautaires/douaniers] facilitent ensuite leur [installation/expulsion], par exemple en les aidant à trouver un [logement].",
    ["objet des contrôles","type d’organismes d’entraide","but de leur aide"],
    ["Quelle tâche relève d’un agent du gouvernement ?", "Comment une association facilite-t-elle l’arrivée d’une famille ?"],
    ["Vérifier les documents d’entrée","Proposer un hébergement temporaire","Adopter les lois du pays","Déterminer les droits de douane"],
    "Des bénévoles aident une famille à trouver un endroit où dormir.", "Au contrôle des conditions d’entrée par les autorités s’ajoute le soutien d’associations pour se loger.", "La distinction entre contrôle et entraide"
  ],
  traitement: [
    "Au début du XXᵉ siècle, le gouvernement [canadien] cherche à [attirer/décourager] des immigrants du Royaume-Uni au moyen d’[affiches]. Il impose au contraire une [taxe/prime] d’entrée à de nombreux immigrants [chinois/britanniques].",
    ["objectif en Grande-Bretagne","mesure financière","groupe visé par la mesure financière"],
    ["Quel document illustre une mesure de recrutement ?", "Quel document révèle un obstacle financier ?"],
    ["Une publicité pour les terres canadiennes","Un certificat de paiement exigé à l’entrée","Un plan de quartier","Un billet de tramway"],
    "Les autorités font connaître les terres disponibles auprès d’un groupe et font payer un autre groupe pour entrer.", "Selon leur origine, les uns sont invités à immigrer et les autres doivent verser une somme spéciale.", "Le traitement inégal selon l’origine"
  ],
  exclusion: [
    "Des opposants réclament des [restrictions/subventions] à l’immigration chinoise. Leurs pressions contribuent à l’adoption de la loi de [1923]. Seules de [rares/nombreuses] catégories d’immigrants chinois peuvent encore entrer au [Canada]. Les admissions [chutent/doublent].",
    ["mesures demandées","nombre de catégories admissibles","effet sur les admissions"],
    ["Comment des opposants font-ils connaître leurs demandes ?", "Pourquoi le nombre d’admissions change-t-il ?"],
    ["Ils adressent des revendications au gouvernement","La loi réduit fortement le nombre de personnes admissibles","Ils organisent une campagne pour attirer des familles","Tous les contrôles sont abolis"],
    "Des groupes pressent Ottawa de fermer l’accès au pays à des personnes d’origine chinoise.", "Une loi réserve l’entrée de personnes d’origine chinoise à quelques catégories et les arrivées deviennent très rares.", "L’exclusion de la plupart des immigrants chinois"
  ],
  rejet: [
    "Durant l’entre-deux-guerres, certains textes publiés au [Canada] expriment un sentiment de [rejet/sympathie] envers les immigrants d’origine [asiatique]. Elles demandent de [restreindre/faciliter] leur entrée. Cette attitude illustre la [xénophobie/solidarité].",
    ["attitude","mesure souhaitée","concept"],
    ["Quel indice révèle une volonté d’exclusion ?", "Comment appuyer une interprétation commune à deux sources ?"],
    ["Une demande de fermer la frontière à un groupe","Relever un indice dans chaque source","Une offre d’hébergement","Se limiter à la date du dessin"],
    "Un journal réclame l’exclusion d’un groupe en raison de son origine.", "Une caricature et un article expriment la même hostilité envers les nouveaux arrivants d’Asie.", "Le rejet d’immigrants en raison de leur origine"
  ],
  enfants: [
    "À la fin des années [1930], le [Royaume-Uni/Canada] permet à des enfants juifs [réfugiés] de venir étudier [sans/uniquement avec] leurs parents. Dans le cas étudié, Ottawa exige que les enfants non orphelins arrivent avec leur [famille/classe].",
    ["pays qui accepte des enfants seuls","condition britannique","accompagnement demandé au Canada"],
    ["Sur quel aspect les conditions diffèrent-elles ?", "Quel cas illustre la possibilité offerte au Royaume-Uni ?"],
    ["La présence des parents","Un enfant qui vient étudier seul","La durée de la traversée","Un adulte qui vient travailler aux champs"],
    "Des enfants peuvent être accueillis pour étudier même si leurs parents restent à l’étranger.", "Deux pays n’appliquent pas la même règle aux jeunes réfugiés voyageant sans leurs parents.", "Les conditions d’accueil des enfants réfugiés"
  ],
  navire: [
    "En [1939], les passagers juifs du [navire/train] Saint Louis cherchent refuge. Le groupe de George Wrong demande leur [admission/renvoi] au [Canada]. Frederick Blair s’y montre [défavorable/favorable].",
    ["moyen de transport","demande du groupe","position de Blair"],
    ["Quelle décision fait débat ?", "Quelle position les signataires du télégramme défendent-ils ?"],
    ["Permettre ou non aux passagers d’entrer au pays","Offrir un refuge au Canada","Changer le nom du bateau","Fermer tous les ports"],
    "Un groupe presse le gouvernement de recevoir les passagers d’un navire.", "Des citoyens souhaitent accueillir des réfugiés juifs, tandis qu’un responsable de l’immigration déconseille de les admettre.", "Le débat sur l’accueil des passagers du Saint Louis"
  ],
  xenophobie: [
    "La peur ou l’hostilité envers les [étrangers/autorités] se nomme [xénophobie/solidarité]. Dans les années [1930], ce climat contribue au maintien de règles qui [limitent/facilitent] l’entrée de réfugiés juifs au [Canada].",
    ["personnes visées","attitude","effet des restrictions"],
    ["Quel indice illustre une pression hostile à l’immigration ?", "Quel effet des critères sévères peuvent-ils avoir ?"],
    ["Une pétition contre l’accueil d’un groupe","Des familles ne remplissent pas les conditions d’admission","Un service gratuit de traduction","Une admission garantie à tous"],
    "Une partie de la population s’oppose à l’accueil de réfugiés en raison de leur origine.", "Des préjugés à l’égard des étrangers favorisent le maintien de conditions d’entrée très strictes.", "L’influence de la xénophobie sur la politique d’immigration"
  ],
};
