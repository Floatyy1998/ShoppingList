import type { Category, ShoppingItem } from '../types'

/**
 * Produkt-Erkennung: Name -> Kategorie + Emoji.
 *
 * Statt "kommt das Stichwort irgendwo im Text vor" (was "gehackte Mandeln"
 * wegen "hack" zu Fleisch machte) wird jedes Wort als deutsches Kompositum
 * gelesen:
 *   - exakter Treffer oder Treffer am Wortende (Grundwort) zählt am meisten:
 *     "Apfelsaft" -> Saft, "Fleischtomate" -> Tomate
 *   - Treffer am Wortanfang (Bestimmungswort) zählt weniger:
 *     "Hähnchenbrust" -> Hähnchen
 *   - Treffer mitten im Wort zählen gar nicht: "gehackte" enthält kein "Hack"
 *   - ein längerer Treffer schlägt den kürzeren, den er enthält:
 *     "Zahnpasta" > "Pasta", "Leberkäse" > "Käse", "Schwein" > "Wein"
 */

export const CAT = {
  OBST: '1',
  FLEISCH: '2',
  MILCH: '3',
  BACK: '4',
  DRINK: '5',
  SNACK: '6',
  HAUS: '7',
  SONST: '8',
  VORRAT: '9',
} as const

export const DEFAULT_CATEGORIES: Category[] = [
  { id: CAT.OBST, name: 'Obst & Gemüse', emoji: '🥬', color: '#10b981' },
  { id: CAT.FLEISCH, name: 'Fleisch & Fisch', emoji: '🥩', color: '#ef4444' },
  { id: CAT.MILCH, name: 'Milchprodukte', emoji: '🥛', color: '#3b82f6' },
  { id: CAT.BACK, name: 'Backwaren', emoji: '🍞', color: '#f59e0b' },
  { id: CAT.VORRAT, name: 'Vorrat & Gewürze', emoji: '🥫', color: '#a16207' },
  { id: CAT.DRINK, name: 'Getränke', emoji: '🥤', color: '#8b5cf6' },
  { id: CAT.SNACK, name: 'Snacks', emoji: '🍿', color: '#ec4899' },
  { id: CAT.HAUS, name: 'Haushalt', emoji: '🧹', color: '#06b6d4' },
  { id: CAT.SONST, name: 'Sonstiges', emoji: '📦', color: '#64748b' },
]

const { OBST, FLEISCH, MILCH, BACK, DRINK, SNACK, HAUS, SONST, VORRAT } = CAT

/**
 * [Emoji, Kategorie, Priorität, Stichwörter]
 *
 * Priorität (entscheidet, wenn mehrere Wörter eines Namens etwas treffen):
 *   1 = schwach/generisch ("Filet", "Gemüse")
 *   2 = normale Zutat ("Erdbeere", "Käse")
 *   3 = Produkt, das auch als Geschmack vorkommt ("Schokolade", "Kaffee")
 *   4 = Produktform, die Zutaten schlägt ("Joghurt Erdbeere", "Chips Paprika")
 *   5 = Non-Food und eindeutige Marken ("Apfel Shampoo", "Milka Alpenmilch")
 *
 * Stichwörter: Singular genügt, übliche Plural-Endungen werden erkannt.
 *   a_b   Wortfolge "a b" (auch zusammengeschrieben)
 *   =x    nur als ganzes Wort           !x  ganzes Wort, ohne Plural
 *   ^x    ganzes Wort oder Wortanfang   $x  ganzes Wort oder Wortende
 *   ~x    überall (für Wörter bis 3 Buchstaben, die sonst nur ganz zählen)
 */
type RuleDef = [emoji: string, cat: string, prio: 1 | 2 | 3 | 4 | 5, keywords: string]

const RULES: RuleDef[] = [
  // ───────────── Obst ─────────────
  ['🍎', OBST, 2, 'apfel äpfel erdapfel boskop elstar braeburn jonagold pink_lady granny_smith'],
  ['🍐', OBST, 2, 'birne quitte nashi'],
  ['🍌', OBST, 2, 'banane kochbanane'],
  ['🍊', OBST, 2, 'orange apfelsine mandarine clementine satsuma grapefruit pampelmuse pomelo kumquat blutorange zitrusfrüchte'],
  ['🍋', OBST, 2, 'zitrone limette lime'],
  ['🍓', OBST, 2, 'erdbeer himbeer'],
  ['🫐', OBST, 2, 'heidelbeer blaubeer brombeer johannisbeer stachelbeer preiselbeer holunderbeer cranberry cranberries beere beerenmix'],
  ['🍇', OBST, 2, 'traube weintraube'],
  ['🍒', OBST, 2, 'kirsche sauerkirsche'],
  ['🍑', OBST, 2, 'pfirsich nektarine aprikose marille pflaume zwetschge zwetschke mirabelle'],
  ['🥝', OBST, 2, 'kiwi'],
  ['🥭', OBST, 2, 'mango papaya maracuja passionsfrucht guave kaki sharon persimone litschi lychee physalis sternfrucht drachenfrucht pitahaya granatapfel granatäpfel feige'],
  ['🌴', OBST, 2, 'dattel'],
  ['🍍', OBST, 2, 'ananas'],
  ['🥥', OBST, 2, 'kokosnuss kokosnüsse'],
  ['🍉', OBST, 2, 'wassermelone'],
  ['🍈', OBST, 2, 'melone honigmelone galiamelone cantaloupe netzmelone zuckermelone'],
  ['🥑', OBST, 2, 'avocado'],
  ['🍎', OBST, 1, 'obst frucht früchte südfrüchte'],

  // ───────────── Gemüse ─────────────
  ['🍅', OBST, 2, 'tomate cherrytomate cocktailtomate rispentomate strauchtomate paradeiser'],
  ['🥒', OBST, 2, 'gurke salatgurke zucchini zucchetti'],
  ['🫑', OBST, 2, 'paprika spitzpaprika paprikaschote'],
  ['🌶️', OBST, 2, 'chili chilischote peperoni peperoncini jalapeno habanero pfefferoni'],
  ['🥕', OBST, 2, 'karotte möhre möhrchen mohrrübe rübli wurzelgemüse suppengrün suppengemüse pastinake petersilienwurzel'],
  ['🥔', OBST, 2, 'kartoffel erdäpfel drillinge frühkartoffel'],
  ['🍠', OBST, 2, 'süßkartoffel batate'],
  ['🧅', OBST, 2, 'zwiebel schalotte frühlingszwiebel lauchzwiebel lauch porree'],
  ['🧄', OBST, 2, 'knoblauch knofi'],
  ['🥦', OBST, 2, 'brokkoli broccoli blumenkohl karfiol romanesco'],
  ['🥬', OBST, 2, 'kopfsalat eisbergsalat eisberg feldsalat rucola rauke romanasalat römersalat endivie chicoree radicchio lollo pflücksalat blattsalat salatherzen spinat blattspinat babyspinat mangold kohl weißkohl rotkohl blaukraut rotkraut wirsing chinakohl spitzkohl grünkohl rosenkohl kohlrabi pak_choi stangensellerie staudensellerie sellerie'],
  ['🥗', OBST, 2, 'salat salatmix mischsalat'],
  ['🍆', OBST, 2, 'aubergine melanzani'],
  ['🌽', OBST, 2, 'mais maiskolben zuckermais'],
  ['🫛', OBST, 2, 'erbse zuckerschote kaiserschote edamame bohne buschbohne stangenbohne'],
  ['🍄', OBST, 2, 'pilz champignon pfifferling steinpilz shiitake austernpilz kräuterseitling seitling egerling'],
  ['🫚', OBST, 2, 'ingwer kurkumawurzel galgant'],
  ['🎃', OBST, 2, 'kürbis hokkaido butternut'],
  ['🥬', OBST, 2, 'radieschen rettich rote_bete rote_beete rübe steckrübe fenchel spargel artischocke schwarzwurzel topinambur okra sprossen sojasprossen bambussprossen rhabarber buttergemüse'],
  ['🥬', OBST, 1, 'gemüse'],
  ['🌿', OBST, 2, 'kräuter petersilie schnittlauch basilikum dill koriander minze pfefferminze rosmarin salbei estragon kerbel bärlauch liebstöckel zitronenmelisse melisse kresse bohnenkraut zitronengras'],
  ['🌱', OBST, 2, 'tofu räuchertofu seidentofu tempeh seitan falafel'],

  // ───────────── Fleisch ─────────────
  ['🥩', FLEISCH, 2, 'fleisch steak rumpsteak hüftsteak filetsteak nackensteak minutensteak entrecote rib_eye t_bone roastbeef tafelspitz roulade gulasch braten sauerbraten geschnetzeltes medaillons carpaccio tatar ^rind rinder beef kalb lamm ^reh hirsch schwein wildschwein pork pulled_pork spanferkel spareribs rippchen kotelett karree haxe eisbein kasseler kassler schnitzel schäufele leber innereien cevapcici grillfleisch'],
  ['🥩', FLEISCH, 2, 'hack hackfleisch !gehacktes ^mett zwiebelmett schweinemett hackepeter faschiertes frikadelle bulette boulette fleischpflanzerl fleischküchle hackbällchen köttbullar fleischbällchen patty patties'],
  ['🥩', FLEISCH, 1, 'filet keule schenkel lende wild'],
  ['🥙', FLEISCH, 2, 'döner dönerfleisch gyros kebab kebap'],
  ['🍗', FLEISCH, 2, 'hähnchen hühnchen hendl huhn hühner chicken geflügel ^pute truthahn ^ente ^gans gänse wachtel fasan broiler brathähnchen chicken_wings nuggets chicken_nuggets'],
  ['🌭', FLEISCH, 2, 'wurst würstchen würstel würste wiener frankfurter bockwurst bratwurst rostbratwurst weißwurst currywurst knacker krakauer käsekrainer debreziner merguez chipolata cabanossi landjäger pfefferbeißer bifi mini_wini saitenwürstle nürnberger thüringer'],
  ['🥓', FLEISCH, 2, 'speck bacon schinkenspeck bauchspeck pancetta guanciale schinkenwürfel speckwürfel'],
  ['🍖', FLEISCH, 2, 'schinken kochschinken rohschinken katenschinken serrano prosciutto parmaschinken salami chorizo mortadella lyoner aufschnitt fleischwurst leberwurst teewurst mettwurst leberkäse leberkäs fleischkäse bierschinken jagdwurst sülze pastete corned_beef bresaola bündnerfleisch geflügelwurst blutwurst presssack fleischsalat wurstsalat geflügelsalat'],

  // ───────────── Fisch ─────────────
  ['🐟', FLEISCH, 2, 'fisch lachs forelle thunfisch thun kabeljau dorsch seelachs seehecht scholle seezunge heilbutt steinbutt rotbarsch zander hecht karpfen barsch saibling ^aal räucheraal =wels hering matjes rollmops makrele sardine sardelle anchovis dorade wolfsbarsch seeteufel schwertfisch pangasius tilapia räucherlachs stremellachs räucherfisch fischfilet schlemmerfilet backfisch fischstäbchen fischfrikadelle surimi kaviar sprotten heringssalat thunfischsalat'],
  ['🦐', FLEISCH, 2, 'garnele shrimp scampi krabbe gambas prawns langustine krebs flusskrebs krabbensalat'],
  ['🦞', FLEISCH, 2, 'hummer languste'],
  ['🦑', FLEISCH, 2, 'tintenfisch calamari calamares kalmar oktopus pulpo sepia'],
  ['🦪', FLEISCH, 2, 'muschel auster meeresfrüchte seafood frutti_di_mare'],
  ['🍣', FLEISCH, 2, 'sushi sashimi maki nigiri'],

  // ───────────── Milchprodukte & Eier ─────────────
  ['🥛', MILCH, 2, 'milch vollmilch frischmilch h_milch landmilch weidemilch heumilch buttermilch kefir ayran molke dickmilch sauermilch kondensmilch kaffeemilch kaffeeweißer hafermilch haferdrink sojamilch sojadrink mandelmilch mandeldrink reismilch reisdrink dinkeldrink erbsendrink cashewdrink kokosdrink pflanzenmilch pflanzendrink'],
  ['🥛', MILCH, 5, 'oatly alpro barista'],
  ['🥛', MILCH, 2, 'sahne schlagsahne sprühsahne kaffeesahne kochsahne schlagobers obers saure_sahne sauerrahm süßrahm =rahm schmand creme_fraiche creme_legere creme_double cremefine kochcreme'],
  ['🧀', MILCH, 2, 'käse gouda edamer emmentaler tilsiter butterkäse bergkäse cheddar parmesan parmigiano grana_padano pecorino camembert =brie mozzarella burrata ^feta hirtenkäse schafskäse ziegenkäse gorgonzola roquefort halloumi grillkäse raclette raclettekäse fonduekäse frischkäse philadelphia exquisa bresso hüttenkäse cottage_cheese ricotta mascarpone schmelzkäse scheibletten streukäse reibekäse pizzakäse harzer handkäse limburger appenzeller gruyere greyerzer comte manchego leerdammer maasdamer babybel =kiri miree almette scamorza provolone taleggio ofenkäse backcamembert kochkäse obazda obatzda paneer'],
  ['🥣', MILCH, 4, 'joghurt jogurt yoghurt skyr quark topfen fruchtzwerge actimel yakult activia trinkjoghurt lassi'],
  ['🧈', MILCH, 2, 'butter kräuterbutter knoblauchbutter butterschmalz ghee margarine =rama lätta becel streichfett kerrygold alsan'],
  ['🥚', MILCH, 2, 'ei eier eigelb eiweiß eiklar flüssigei'],
  ['🍮', MILCH, 4, 'pudding grießbrei dessert mousse tiramisu panna_cotta creme_brulee götterspeise wackelpudding speise rote_grütze grütze paradiescreme =monte'],

  // ───────────── Brot & Backwaren ─────────────
  ['🍞', BACK, 3, 'brot toast toastbrot pumpernickel knäckebrot knäcke zwieback fladenbrot pita naan wrap tortilla sandwich stuten hefezopf zopf brioche filinchen'],
  ['🥖', BACK, 3, 'baguette ciabatta focaccia brötchen semmel schrippe !weck !wecken weckle rundstück buns'],
  ['🥐', BACK, 3, 'croissant hörnchen'],
  ['🥨', BACK, 3, 'brezel breze brezn laugenstange laugengebäck laugenecke'],
  ['🥯', BACK, 3, 'bagel'],
  ['🍰', BACK, 4, 'kuchen torte tarte cheesecake bienenstich donauwelle frankfurter_kranz gugelhupf stollen strudel biskuitrolle tortenboden biskuitboden schnecke plunder franzbrötchen teilchen quarktasche apfeltasche nussecke mandelhörnchen eclair windbeutel berliner krapfen kreppel quarkbällchen schweineohren schweinsohren amerikaner brownie blondie'],
  ['🧁', BACK, 4, 'muffin cupcake'],
  ['🍩', BACK, 4, 'donut doughnut'],
  ['🥞', BACK, 3, 'pfannkuchen pancake crepe crepes eierkuchen palatschinken kaiserschmarrn'],
  ['🧇', BACK, 3, 'waffel'],

  // ───────────── Vorrat: Backzutaten ─────────────
  ['🌾', VORRAT, 2, 'mehl grieß polenta speisestärke stärke mondamin paniermehl semmelbrösel panko pizzamehl'],
  ['🥄', VORRAT, 3, 'backpulver natron hefe vanillezucker vanillinzucker puderzucker hagelzucker gelierzucker backmischung kuchenmischung tortenguss sahnesteif gelatine agar backaroma vanillearoma rumaroma bittermandel zitronat orangeat kuvertüre kuchenglasur schokoglasur zuckerguss streusel schokotropfen backoblaten marzipan nougat puddingpulver vanilleschote vanilleextrakt kakaopulver backkakao teig blätterteig pizzateig sauerteig yufka backmalz lebensmittelfarbe tortendekor sesam mohn kokosraspel kokosflocken mandelstifte mandelblättchen'],
  ['🍬', VORRAT, 2, 'zucker rohrzucker kandis süßstoff stevia xylit erythrit birkenzucker'],
  ['🍇', VORRAT, 2, 'rosine sultanine korinthe'],

  // ───────────── Vorrat: Gewürze, Öl, Saucen ─────────────
  ['🧂', VORRAT, 2, 'salz pfeffer paprikapulver chilipulver chiliflocken currypulver curry kurkuma kümmel cumin zimt muskat muskatnuss nelken lorbeer wacholder piment kardamom anis safran oregano majoran thymian kräuter_der_provence knoblauchpulver zwiebelpulver ingwerpulver garam_masala ras_el_hanout zaatar sumach vanille würze maggi fondor aromat'],
  ['🧂', VORRAT, 3, 'gewürz gewürzmischung pizzagewürz edelsüß rosenscharf'],
  ['🫒', VORRAT, 4, '~öl olivenöl sonnenblumenöl rapsöl bratöl speiseöl kokosöl sesamöl leinöl frittierfett kokosfett palmin bratfett schmalz olive'],
  ['🍶', VORRAT, 4, 'essig balsamico aceto essigessenz'],
  ['🥫', VORRAT, 4, 'sauce soße ketchup mayo mayonnaise majo remoulade senf dressing pesto sugo bolognese grillsauce bbq barbecue sojasauce worcester tabasco sriracha sambal harissa ajvar tzatziki zaziki hummus guacamole salsa $dip aioli tomatenmark =miso misopaste tahin tahini wasabi teriyaki hoisin hollandaise bechamel soßenbinder saucenbinder mehlschwitze meerrettich kren paste'],
  ['🍲', VORRAT, 4, 'suppe eintopf brühe brühwürfel bouillon $fond terrine 5_minuten_terrine chili_con_carne'],
  ['🥫', VORRAT, 3, 'konserve dosentomaten gehackte_tomaten geschälte_tomaten passierte_tomaten tomaten_passiert tomaten_gehackt tomaten_stückig tomaten_geschält stückige_tomaten getrocknete_tomaten passata pizzatomaten gewürzgurke essiggurke salzgurke senfgurke cornichon saure_gurken silberzwiebeln sauerkraut mixed_pickles kapern antipasti artischockenherzen weinblätter apfelmus apfelkompott kompott röstzwiebel kimchi'],
  ['🫘', VORRAT, 2, 'linse kichererbse kidneybohne kidney_bohnen weiße_bohnen schwarze_bohnen baked_beans riesenbohnen hülsenfrüchte'],
  ['🍯', VORRAT, 3, 'honig ahornsirup agavendicksaft agavensirup zuckerrübensirup rübenkraut dattelsirup reissirup'],
  ['🫙', VORRAT, 3, 'marmelade konfitüre gelee fruchtaufstrich $mus aufstrich lemon_curd'],
  ['🍫', VORRAT, 3, 'nutella nusspli nuss_nougat_creme schokocreme schokoaufstrich haselnusscreme'],
  ['🥜', VORRAT, 3, 'erdnussbutter erdnussmus erdnusscreme peanut_butter'],
  ['🥥', VORRAT, 2, 'kokos kokosmilch kokoscreme kokosmus'],

  // ───────────── Vorrat: Nudeln, Reis, Getreide ─────────────
  ['🍝', VORRAT, 2, 'nudel pasta spaghetti penne fusilli farfalle rigatoni tagliatelle fettuccine linguine pappardelle lasagne lasagneplatten makkaroni maccheroni macaroni cannelloni tortellini tortelloni ravioli gnocchi spätzle knöpfle schupfnudeln maultaschen spirelli glasnudeln udon =soba orzo kritharaki teigwaren barilla'],
  ['🍜', VORRAT, 3, 'ramen instantnudeln yum_yum cup_noodles'],
  ['🍚', VORRAT, 2, 'reis basmati risotto arborio milchreis sushireis parboiled couscous bulgur quinoa hirse amaranth buchweizen graupen dinkel grünkern ebly hafer'],
  ['🥣', VORRAT, 4, 'müsli muesli granola porridge haferflocken haferbrei cornflakes cerealien frühstücksflocken flakes smacks frosties kelloggs overnight_oats oats schmelzflocken kleie leinsamen chiasamen =chia flohsamenschalen weizenkeime'],
  ['🥔', VORRAT, 3, 'knödel kloß klöße kloßteig kartoffelpüree püree kartoffelbrei'],
  ['🌮', VORRAT, 3, 'taco tacos burrito fajita enchilada quesadilla'],
  ['🍱', VORRAT, 2, 'nori noriblätter sushi_ingwer reispapier'],
  ['💪', VORRAT, 2, 'protein proteinpulver eiweißpulver whey kreatin'],

  // ───────────── Getränke ─────────────
  ['💧', DRINK, 3, 'wasser mineralwasser sprudel tafelwasser selters volvic evian vittel gerolsteiner apollinaris san_pellegrino perrier =vio adelholzener'],
  ['🧃', DRINK, 4, 'saft säfte nektar schorle smoothie multivitaminsaft o_saft capri_sun capri_sonne durstlöscher punica hohes_c granini valensina innocent true_fruits shot ingwershot'],
  ['🥤', DRINK, 4, 'limo limonade brause eistee ice_tea energydrink energy softdrink sirup isodrink malzbier karamalz vitamalz kinderpunsch tonic tonic_water bitter_lemon ginger_ale ginger_beer shake drink'],
  ['🥤', DRINK, 5, 'cola coca_cola coke pepsi fanta sprite mezzo_mix spezi red_bull monster_energy rockstar club_mate =mate bionade fritz_kola almdudler schweppes gatorade powerade'],
  ['🥤', DRINK, 1, 'getränk getränke'],
  ['☕', DRINK, 3, 'kaffee espresso cappuccino latte_macchiato kaffeebohnen espressobohnen kaffeepads kaffeekapseln =kapseln kaffeefilter filtertüten nespresso senseo tassimo dolce_gusto nescafe jacobs dallmayr tchibo lavazza cold_brew mokka'],
  ['🍵', DRINK, 4, '$tee teebeutel teekanne rooibos roibusch matcha =chai chai_latte earl_grey darjeeling oolong meßmer milford'],
  ['🍫', DRINK, 3, 'kakao trinkschokolade kaba nesquik ovomaltine schokomilch kakaomilch heiße_schokolade müllermilch'],
  ['🍺', DRINK, 4, 'bier pils pilsner pilsener weizen hefeweizen kristallweizen kölsch radler =alster alsterwasser craft_beer !ipa pale_ale stout märzen zwickl becks krombacher bitburger warsteiner veltins paulaner erdinger augustiner tegernseer heineken corona desperados astra jever flensburger franziskaner oettinger hasseröder radeberger rothaus tannenzäpfle köstritzer guinness hacker_pschorr sixpack'],
  ['🍺', DRINK, 1, '!helles !dunkles'],
  ['🍷', DRINK, 4, 'wein rosewein !rose merlot cabernet shiraz syrah tempranillo rioja chianti primitivo montepulciano bordeaux spätburgunder dornfelder trollinger lemberger pinot riesling chardonnay sauvignon grauburgunder weißburgunder silvaner müller_thurgau gewürztraminer lambrusco federweißer'],
  ['🍾', DRINK, 4, '^sekt prosecco champagner =cava cremant schaumwein =asti spumante piccolo'],
  ['🥃', DRINK, 4, 'schnaps whisky whiskey bourbon scotch =rum =gin vodka wodka tequila likör baileys amaretto jägermeister ouzo raki grappa cognac brandy weinbrand obstler =korn doppelkorn ramazzotti sambuca limoncello aperol campari martini wermut absinth pastis kirschwasser zwetschgenwasser spirituosen berliner_luft pfeffi kleiner_feigling'],
  ['🍹', DRINK, 4, 'cocktail mojito caipirinha pina_colada aperol_spritz =hugo'],
  ['🧊', DRINK, 2, 'eiswürfel crushed_ice'],

  // ───────────── Snacks & Süßes ─────────────
  ['🍫', SNACK, 3, 'schokolade schoki schoko zartbitter pralinen praline nussnougat schokokuss schokoküsse schokolinsen schokobananen marzipankartoffeln marzipanbrot rumkugeln osterhase schokohase weihnachtsmann nikolaus adventskalender überraschungsei'],
  ['🍫', SNACK, 4, 'riegel'],
  ['🍫', SNACK, 5, 'milka ritter_sport lindt =merci toblerone kinder_riegel kinder_bueno kinder_schokolade kinder_country kinder_pingui =mars snickers twix bounty kit_kat =lion duplo balisto mon_cheri rocher ferrero raffaello toffifee celebrations after_eight schoko_bons yogurette milchschnitte dickmanns m_ms smarties'],
  ['🍪', SNACK, 4, 'keks cookie plätzchen spekulatius lebkuchen printen dominosteine zimtsterne kipferl makronen cantuccini amaretti löffelbiskuit shortbread oreo prinzenrolle leibniz bahlsen pick_up hanuta knoppers waffelröllchen russisch_brot gebäck'],
  ['🥔', SNACK, 4, 'chips nachos pringles lays funny_frisch =chio crunchips doritos flips erdnusslocken pom_bär'],
  ['🥨', SNACK, 4, 'salzstangen salzbrezel salzgebäck knabberzeug knabberei cracker =tuc reiswaffel maiswaffel'],
  ['🍿', SNACK, 4, 'popcorn'],
  ['🍿', SNACK, 1, 'snack snacks'],
  ['🍬', SNACK, 4, 'bonbon süßigkeit süßkram süßwaren naschzeug gummibärchen gummibären goldbären haribo fruchtgummi weingummi gummitiere katjes trolli maoam lakritz lakritzschnecken kaugummi lutscher lolli lollipop chupa_chups mentos tic_tac nimm_2 storck werthers karamell toffee marshmallow mäusespeck zuckerwatte brausepulver ahoj_brause center_shock fishermans_friend ricola em_eukal pez schaumzucker schaumküsse colaflaschen saure_pommes saure_zungen geleebananen'],
  ['🥜', SNACK, 2, 'nuss nüsse erdnuss erdnüsse cashew cashewkerne mandel walnuss walnüsse haselnuss haselnüsse pistazie paranuss paranüsse macadamia pekannuss pekannüsse pecan nussmischung nussmix studentenfutter trail_mix sonnenblumenkerne kürbiskerne pinienkerne'],
  ['🥜', SNACK, 1, 'kerne'],
  ['🍑', SNACK, 2, 'trockenfrüchte trockenobst trockenpflaumen backpflaumen dörrobst softaprikosen softpflaumen apfelringe apfelchips bananenchips getrocknete_aprikosen getrocknete_feigen getrocknete_datteln getrocknete_mango'],
  ['🍦', SNACK, 4, '$eis eiscreme speiseeis eis_am_stiel eisbecher magnum cornetto nogger calippo solero langnese ben_jerrys ben_jerry häagen_dazs haagen_dazs cremissimo sorbet frozen_yogurt froyo eiskonfekt viennetta'],
  ['🍕', SNACK, 4, 'pizza flammkuchen pinsa calzone'],
  ['🍟', SNACK, 4, 'pommes fritten wedges kroketten rösti kartoffelpuffer reibekuchen kartoffelecken'],
  ['🍔', SNACK, 2, 'burger cheeseburger hamburger'],
  ['🌭', SNACK, 2, 'hot_dog'],
  ['🥟', SNACK, 3, 'frühlingsrolle samosa dumplings gyoza wan_tan dim_sum pierogi pelmeni'],
  ['🍱', SNACK, 2, 'fertiggericht mikrowellengericht tiefkühlgericht paella nasi_goreng bami_goreng auflauf gratin nudelsalat kartoffelsalat eiersalat krautsalat'],

  // ───────────── Haushalt: Papier & Reinigung ─────────────
  ['🧻', HAUS, 5, 'toilettenpapier klopapier wc_papier küchenrolle küchenpapier zewa taschentücher =tempo tempos kosmetiktücher servietten haushaltsrolle tücher alufolie frischhaltefolie folie backpapier butterbrotpapier butterbrottüten gefrierbeutel frühstücksbeutel beutel ziplock bratschlauch aluschalen muffinförmchen backförmchen'],
  ['🧼', HAUS, 5, 'seife spülmittel spüli fairy pril tabs spültabs somat finish klarspüler spülmaschinensalz regeneriersalz maschinenreiniger'],
  ['🧺', HAUS, 5, 'waschmittel waschpulver waschpods =pods persil =ariel lenor =spee weißer_riese perwoll =coral weichspüler wäscheduft wäscheparfüm fleckenentferner fleckentferner fleckensalz vanish hygienespüler wäscheklammern wäscheständer wäschenetz farbfangtücher bügelwasser wäschestärke trocknertücher'],
  ['🧽', HAUS, 5, 'reiniger entkalker kalklöser zitronensäure scheuermilch scheuerpulver putzmittel reinigungsmittel desinfektionsmittel desinfektionsspray desinfektionsgel sagrotan meister_proper ajax frosch cillit_bang cillit bref domestos wc_ente wc_stein wc_frisch wc_gel duftstein biff viss mr_muscle antikal schimmelentferner schimmelspray fettlöser schwamm schwämme stahlwolle spültuch spülbürste lappen putztuch mikrofasertuch staubtuch wischtuch bodentuch swiffer schwammtuch fensterleder geschirrtuch'],
  ['🧹', HAUS, 5, 'besen handfeger kehrblech kehrschaufel wischmop wischmopp mopp wischer eimer vileda staubsaugerbeutel staubsauger staubwedel fusselrolle fusselroller abzieher klobürste bürste pömpel'],
  ['🗑️', HAUS, 5, 'müllbeutel müllsäcke müllsack abfallbeutel mülltüten biomüllbeutel biobeutel gelber_sack gelbe_säcke kompostbeutel'],
  ['🍽️', HAUS, 5, 'pappteller pappbecher plastikbecher einweggeschirr einwegbesteck partygeschirr strohhalme trinkhalme zahnstocher schaschlikspieße holzspieße brotdose vorratsdose tupperdose einmachgläser wasserfilter brita filterkartusche'],

  // ───────────── Haushalt: Körperpflege ─────────────
  ['🧴', HAUS, 5, 'shampoo duschgel duschbad duschcreme duschschaum spülung conditioner haarkur haarspray haargel haarwachs schaumfestiger lotion bodymilk körpermilch handcreme gesichtscreme tagescreme nachtcreme hautcreme fußcreme körpercreme augencreme sonnencreme sonnenmilch sonnenschutz sonnenspray after_sun wundcreme penaten bepanthen salbe ^deo deodorant parfüm parfum eau_de_toilette eau_de_parfum aftershave rasierwasser rasierschaum rasiergel gesichtswasser haarwasser reinigungsmilch mizellenwasser abschminktücher peeling serum badezusatz schaumbad badesalz badeöl duschöl körperöl massageöl haaröl babyöl bodyöl bartöl hautöl teebaumöl sheabutter kakaobutter bodybutter nivea =dove balea isana rexona head_shoulders schauma pantene elvital syoss garnier loreal labello lippenpflege lippenbalsam vaseline kontaktlinsen kontaktlinsenflüssigkeit handgel'],
  ['🧴', HAUS, 2, '=creme spray'],
  ['🪥', HAUS, 5, 'zahnpasta zahnpaste zahncreme zahnbürste zahnseide interdentalbürsten mundspülung mundwasser listerine odol elmex aronal meridol sensodyne oral_b aufsteckbürsten bürstenköpfe haftcreme kukident'],
  ['🪒', HAUS, 5, 'rasierer rasierklingen einwegrasierer gillette wilkinson rasierhobel enthaarungscreme wachsstreifen'],
  ['💄', HAUS, 5, 'make_up mascara wimperntusche lippenstift lipgloss nagellack nagellackentferner foundation concealer puder rouge kajal eyeliner lidschatten haarfarbe haartönung tönung coloration haargummis haarklammern haarbürste =kamm nagelfeile nagelschere pinzette kosmetikpads'],
  ['🌸', HAUS, 5, 'tampons =binden damenbinden slipeinlagen menstruationstasse always o_b carefree'],
  ['🍼', HAUS, 5, 'windeln pampers höschenwindeln feuchttücher babynahrung babybrei babygläschen gläschen babymilch folgemilch pre_milch anfangsmilch pre_nahrung aptamil milumil beba hipp alete bebivita schnuller nuckel babyflasche babyshampoo babycreme babypuder babybad babylotion stilleinlagen wickelunterlagen lillydoo'],
  ['🩹', HAUS, 5, 'pflaster hansaplast verband mullbinde wundauflage kompressen wattestäbchen wattepads watte ohrenstäbchen q_tips'],
  ['💊', HAUS, 5, 'tabletten aspirin ibuprofen ibu paracetamol nasenspray hustensaft hustensirup hustenlöser vitamin vitamine magnesium =zink calcium !eisen nahrungsergänzung nahrungsergänzungsmittel medikamente medizin augentropfen ohrentropfen nasentropfen tropfen globuli fieberthermometer wärmepflaster voltaren bepanthol grippostad kohletabletten elektrolyte kondome gleitgel schwangerschaftstest corona_test schnelltest selbsttest masken ffp2 mundschutz melatonin baldrian'],

  // ───────────── Haushalt: Sonstiges ─────────────
  ['🧤', HAUS, 5, 'handschuhe'],
  ['🔋', HAUS, 5, 'batterie akku knopfzelle'],
  ['💡', HAUS, 5, 'glühbirne glühlampe led_lampe leuchtmittel'],
  ['🕯️', HAUS, 5, 'kerze teelicht teelichter grablicht streichhölzer zündhölzer feuerzeug grillanzünder anzünder grillkohle holzkohle !kohle briketts'],
  ['🐾', HAUS, 5, 'futter katzenfutter hundefutter katzenstreu =streu einstreu katzenmilch leckerli leckerlis kauknochen kotbeutel hundekotbeutel meisenknödel heu whiskas =felix sheba kitekat pedigree frolic dreamies katzensnacks hundesnacks'],
  ['💐', HAUS, 5, 'blumen schnittblumen blumenstrauß tulpen =rosen orchidee'],
  ['🌱', HAUS, 5, 'blumenerde =erde dünger pflanze samen saatgut schneckenkorn'],
  ['✏️', HAUS, 5, 'stift stifte kugelschreiber kuli bleistift textmarker edding =block collegeblock =heft schulheft papier briefumschläge umschläge briefmarken tesa tesafilm klebeband kleber klebstoff uhu pritt schere ordner druckerpatrone tinte toner post_its haftnotizen radiergummi spitzer lineal =karte grußkarte geburtstagskarte'],
  ['🦟', HAUS, 5, 'insektenspray mückenspray autan anti_brumm mottenkugeln mottenpapier ameisenköder fliegenfänger fliegenklatsche wespenspray'],
  ['🌬️', HAUS, 5, 'lufterfrischer raumduft raumspray duftspray febreze air_wick duftstäbchen'],
  ['🚗', HAUS, 5, 'scheibenwischwasser frostschutz motoröl adblue destilliertes_wasser enteiser'],
  ['🧳', HAUS, 2, '^reise'],

  // ───────────── Sonstiges ─────────────
  ['🚬', SONST, 5, 'zigaretten kippen tabak zigarillos zigarren'],
  ['🎁', SONST, 5, 'geschenk gutschein geschenkkarte'],
  ['♻️', SONST, 5, 'pfand leergut pfandflaschen'],
  ['📰', SONST, 5, 'zeitung zeitschrift magazin'],
  ['🎉', SONST, 2, 'feier'],
]

// ─────────────────────────── Engine ───────────────────────────

type Mode = 'all' | 'exact' | 'strict' | 'prefix' | 'head'

interface Entry {
  emoji: string
  cat: string
  prio: number
  mode: Mode
  len: number
}

interface Candidate {
  entry: Entry
  /** erstes / letztes Token des Treffers */
  ti: number
  tj: number
  /** Zeichenbereich innerhalb des Tokens (nur bei Einzel-Token-Treffern relevant) */
  a: number
  b: number
  /** exakter Treffer oder Grundwort (true) vs. Bestimmungswort am Wortanfang (false) */
  head: boolean
  /** Grundwort-Treffer: der Wortteil davor ist selbst ein bekanntes Wort ("Erdbeer|eis") */
  leftKnown?: boolean
}

export interface ProductMatch {
  categoryId: string
  emoji: string
  /** false = nichts erkannt, Kategorie ist "Sonstiges" */
  matched: boolean
}

const HEAD_SCORE = [0, 20, 50, 58, 66, 74]
const PREFIX_SCORE = [0, 10, 40, 43, 46, 49]
const PLURAL_SUFFIXES = ['n', 'en', 'e', 's', 'er', 'es', 'nen', 'se']
const FLAGS: Record<string, Mode> = { '=': 'exact', '!': 'strict', '^': 'prefix', $: 'head', '~': 'all' }

/** Alles hinter diesen Wörtern ist Beiwerk: "Schokolade mit Nüssen", "Öl zum Braten" */
const PREPOSITIONS = new Set(['mit', 'ohne', 'in', 'im', 'für', 'fürs', 'zum', 'zur', 'aus', 'vom', 'von', 'am', 'statt', 'a', 'al', 'alla', 'con'])
const STOP_WORDS = new Set(['bio', 'vegan', 'vegane', 'veganer', 'veganes', 'vegetarisch', 'fettarm', 'fettarme', 'zuckerarm', 'kalorienarm', 'light'])
const FREE_FROM = /(frei|freie[rsnm]?)$/

/** Nüsse sind Snacks – gehackt/gemahlen/gehobelt sind sie eine Backzutat */
const BAKING_FORM = /\bge(hackt|mahlen|hobelt|stiftelt|raspelt|rieben)|blanchiert/

const ACCENTS: Record<string, string> = {
  à: 'a', á: 'a', â: 'a', ã: 'a', å: 'a', è: 'e', é: 'e', ê: 'e', ë: 'e', ì: 'i', í: 'i', î: 'i', ï: 'i',
  ò: 'o', ó: 'o', ô: 'o', õ: 'o', ø: 'o', ù: 'u', ú: 'u', û: 'u', ç: 'c', ñ: 'n', æ: 'ae', œ: 'oe',
}

const normalize = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFC')
    .replace(/ß/g, 'ss')
    .replace(/['’`´]/g, '')
    .replace(/[àáâãåèéêëìíîïòóôõøùúûçñæœ]/g, (c) => ACCENTS[c] ?? c)

const tokenize = (normalized: string): string[] => normalized.split(/[^a-zäöü0-9]+/).filter(Boolean)

const DICT = new Map<string, Entry>()
const PHRASES = new Map<string, { words: string[]; entry: Entry }[]>()

for (const [emoji, cat, prio, keywords] of RULES) {
  for (const raw of keywords.split(/\s+/)) {
    if (!raw) continue
    const flagged = FLAGS[raw[0]]
    const words = normalize(flagged ? raw.slice(1) : raw).split('_')
    const joined = words.join('')
    const entry: Entry = { emoji, cat, prio, mode: flagged ?? (joined.length <= 3 ? 'exact' : 'all'), len: joined.length }

    if (words.length > 1) {
      const list = PHRASES.get(words[0]) ?? []
      list.push({ words, entry })
      PHRASES.set(words[0], list)
      // "coca cola" soll auch als "cocacola" erkannt werden
      if (!DICT.has(joined)) DICT.set(joined, { ...entry, mode: 'exact' })
    } else if (!DICT.has(joined)) {
      DICT.set(joined, entry)
    }
  }
}

/** Stichwort direkt oder als Pluralform nachschlagen */
const lookup = (word: string): Entry | undefined => {
  const direct = DICT.get(word)
  if (direct) return direct
  for (const suffix of PLURAL_SUFFIXES) {
    // kurze Stämme nie beugen: "Eisen" ist kein Plural von "Eis"
    if (word.length - suffix.length < 4 || !word.endsWith(suffix)) continue
    const entry = DICT.get(word.slice(0, -suffix.length))
    if (entry && entry.mode !== 'strict') return entry
  }
  return undefined
}

const sameWord = (token: string, word: string): boolean =>
  token === word || (word.length >= 4 && PLURAL_SUFFIXES.some((s) => token === word + s))

const analyzeToken = (token: string, index: number): Candidate[] => {
  const out: Candidate[] = []
  const n = token.length

  // exakter Treffer (i = 0) und Grundwort am Wortende (i > 0)
  for (let i = 0; i <= n - 2; i++) {
    const entry = lookup(i === 0 ? token : token.slice(i))
    if (!entry) continue
    if (i === 0) {
      out.push({ entry, ti: index, tj: index, a: 0, b: n, head: true })
    } else if ((entry.mode === 'all' || entry.mode === 'head') && i >= (entry.len >= 4 ? 2 : 3)) {
      out.push({ entry, ti: index, tj: index, a: i, b: n, head: true, leftKnown: !!lookup(token.slice(0, i)) })
    }
  }

  // Bestimmungswort am Wortanfang – der Rest muss ein echtes Wort sein können
  for (let j = 2; j <= n - 3; j++) {
    const entry = DICT.get(token.slice(0, j))
    if (entry && (entry.mode === 'all' || entry.mode === 'prefix')) {
      out.push({ entry, ti: index, tj: index, a: 0, b: j, head: false })
    }
  }

  return out
}

const isSkipped = (token: string): boolean => /^\d/.test(token) || STOP_WORDS.has(token) || FREE_FROM.test(token)

const umlautVariant = (token: string): string => token.replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü')

/** true, wenn Treffer `outer` den Treffer `inner` vollständig umfasst und größer ist */
const covers = (outer: Candidate, inner: Candidate): boolean => {
  if (outer === inner || outer.ti > inner.ti || outer.tj < inner.tj) return false
  const outerTokens = outer.tj - outer.ti
  const innerTokens = inner.tj - inner.ti
  if (outerTokens > 0 || innerTokens > 0) return outerTokens > innerTokens
  if (!(outer.a <= inner.a && outer.b >= inner.b && outer.b - outer.a > inner.b - inner.a)) return false
  // "Erdbeereis" ist Erdbeer+Eis, nicht Erdbee+Reis: die Zerlegung mit bekanntem Vorderteil bleibt
  return !splitsBetter(inner, outer)
}

/** true, wenn beide am Wortende treffen, aber nur `a` das Wort an einer echten Wortgrenze teilt */
const splitsBetter = (a: Candidate, b: Candidate): boolean =>
  a.ti === b.ti && a.tj === b.tj && a.head && b.head && a.a > 0 && b.a > 0 && !!a.leftKnown && !b.leftKnown

const NO_MATCH: ProductMatch = { categoryId: SONST, emoji: '📦', matched: false }
const cache = new Map<string, ProductMatch>()

export const detectProduct = (itemName: string): ProductMatch => {
  const normalized = normalize(itemName).trim()
  if (!normalized) return NO_MATCH

  const cached = cache.get(normalized)
  if (cached) return cached

  const tokens = tokenize(normalized)
  const candidates: Candidate[] = []

  const prepositionAt = tokens.findIndex((t, i) => i > 0 && PREPOSITIONS.has(t))
  const demoteFrom = prepositionAt === -1 ? Infinity : prepositionAt

  tokens.forEach((token, i) => {
    // Wortfolgen: "rote bete", "creme fraiche", "eis am stiel"
    for (const phrase of PHRASES.get(token) ?? []) {
      if (phrase.words.every((word, k) => i + k < tokens.length && sameWord(tokens[i + k], word))) {
        candidates.push({ entry: phrase.entry, ti: i, tj: i + phrase.words.length - 1, a: 0, b: Infinity, head: true })
      }
    }

    if (isSkipped(token)) return

    let found = analyzeToken(token, i)
    if (found.length === 0) {
      // "Haehnchen", "Kaese" ohne Umlaut-Tastatur
      const variant = umlautVariant(token)
      if (variant !== token) found = analyzeToken(variant, i)
    }
    candidates.push(...found)

    // getrennt geschriebene Komposita: "Tomaten Mark", "Erdnuss Butter", "Zahn Pasta"
    const next = tokens[i + 1]
    if (next && !isSkipped(next)) {
      const entry = lookup(token + next)
      if (entry) candidates.push({ entry, ti: i, tj: i + 1, a: 0, b: Infinity, head: true })
    }
  })

  let best: Candidate | undefined
  let bestScore = -Infinity

  for (const candidate of candidates) {
    if (candidates.some((other) => covers(other, candidate) || splitsBetter(other, candidate))) continue

    const base = (candidate.head ? HEAD_SCORE : PREFIX_SCORE)[candidate.entry.prio]
    const score = candidate.ti >= demoteFrom ? base - 1000 : base

    // Gleichstand: das spätere Wort gewinnt ("Hafer Milch" -> Milch)
    if (score > bestScore || (score === bestScore && best && candidate.ti > best.ti)) {
      best = candidate
      bestScore = score
    }
  }

  let result = NO_MATCH
  if (best) {
    const { emoji, cat } = best.entry
    const bakingNuts = emoji === '🥜' && cat === SNACK && BAKING_FORM.test(normalized)
    result = { categoryId: bakingNuts ? VORRAT : cat, emoji, matched: true }
  }

  if (cache.size > 2000) cache.clear()
  cache.set(normalized, result)
  return result
}

export const suggestCategory = (itemName: string): string => detectProduct(itemName).categoryId

/** Emoji für ein Produkt – leerer String, wenn nichts erkannt wurde */
export const getEmojiForItem = (itemName: string): string => {
  const match = detectProduct(itemName)
  return match.matched ? match.emoji : ''
}

/**
 * Kategorie und Emoji eines Listeneintrags aus dem Namen ableiten.
 * Gescannte Produkte behalten ihre Zuordnung aus der Produktdatenbank.
 */
export const withDetectedVisuals = <T extends Pick<ShoppingItem, 'name' | 'barcode' | 'category' | 'emoji'>>(item: T): T => {
  if (item.barcode || !item.name) return item
  const match = detectProduct(item.name)
  return { ...item, category: match.categoryId, emoji: match.matched ? match.emoji : '' }
}

/** Nur für Tests: alle Stichwörter, die doppelt definiert sind */
export const findDuplicateKeywords = (): string[] => {
  const seen = new Set<string>()
  const duplicates: string[] = []
  for (const [, , , keywords] of RULES) {
    for (const raw of keywords.split(/\s+/)) {
      const key = normalize(FLAGS[raw[0]] ? raw.slice(1) : raw).replace(/_/g, '')
      if (seen.has(key)) duplicates.push(key)
      seen.add(key)
    }
  }
  return duplicates
}
