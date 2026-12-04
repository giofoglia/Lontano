// Names of the catalogue items added with the large stamp, seal and keepsake catalogues.
// (The names of the original items stay in ../strings.ts.) Every entry: [English, Italian].
import { registerStrings } from '../../lib/i18n'
import '../strings'

type Pair = [string, string]
const table: Record<string, Record<string, Pair>> = {
  'composer.stampSeries.': {
    couriers: ['Couriers and transport', 'Corrieri e trasporti'], harbours: ['Lighthouses and harbours', 'Fari e porti'],
    mountains: ['Mountains and passes', 'Monti e valichi'], cities: ['Cities and monuments', 'Città e monumenti'],
    flora: ['Flora', 'Flora'], fauna: ['Fauna and birds', 'Fauna e uccelli'], heavens: ['The heavens', 'Il cielo'],
    allegories: ['Allegories and profiles', 'Allegorie e profili'], numerals: ['Numerals', 'Cifre'],
    labels: ['Postage due, express and labels', 'Segnatasse, espressi ed etichette'], commemoratives: ['Commemoratives', 'Commemorativi'],
    shapes: ['Triangles and diamonds', 'Triangoli e rombi'], early: ['Early issues, imperforate', 'Prime emissioni, non dentellate'],
  },
  'composer.stamp.': {
    coach: ['Mail coach, 8', 'Diligenza, 8'], steamer: ['Mail steamer, 60', 'Piroscafo postale, 60'], biplane: ['Mail biplane, 3', 'Biplano postale, 3'],
    airship: ['Airship, 2', 'Dirigibile, 2'], velocipede: ['Velocipede post, 4', 'Posta in velocipede, 4'], wingedletter: ['Winged letter, 15', 'Lettera alata, 15'],
    beacon: ['Night beacon, 35', 'Faro di notte, 35'], harbour: ['The harbour, 45', 'Il porto, 45'], crane: ['Harbour crane, 80', 'Gru del porto, 80'],
    anchor: ['Anchor, 6', 'Ancora, 6'], buoy: ['Bell buoy, 9', 'Boa a campana, 9'], boats: ['Fishing boats, 18', 'Paranze, 18'],
    pass: ['Sun Pass, 70', 'Valico del Sole, 70'], lake: ['Mirror Lake, 16', 'Lago Specchio, 16'], horn: ['The Horn, 90', 'Il Corno, 90'],
    rifugio: ['Mountain hut, 14', 'Rifugio, 14'], viaduct: ['Viaduct, 55', 'Viadotto, 55'],
    bridge: ['Old bridge, 22', 'Ponte vecchio, 22'], arcade: ['Arcades, 11', 'Portici, 11'], gate: ['City gate, 28', 'Porta della città, 28'],
    dome: ['Cathedral dome, 65', 'Duomo, 65'], fountain: ['Fountain, 7', 'Fontana, 7'], windmill: ['Windmill, 13', 'Mulino a vento, 13'], tram: ['Tramway, 17', 'Tranvai, 17'],
    rose: ['Rose, 24', 'Rosa, 24'], iris: ['Iris, 32', 'Giaggiolo, 32'], oak: ['Oak sprig, 6', 'Ramo di quercia, 6'], edelweiss: ['Edelweiss, 45', 'Stella alpina, 45'],
    wheat: ['Wheat ears, 4', 'Spighe, 4'], olive: ['Olive branch, 36', "Ramo d'ulivo, 36"], poppy: ['Poppies, 9', 'Papaveri, 9'],
    swallow: ['Swallow, 8', 'Rondine, 8'], owl: ['Owl, 21', 'Gufo, 21'], stag: ['Stag, 48', 'Cervo, 48'], butterfly: ['Butterfly, 1', 'Farfalla, 1'],
    trout: ['Trout, 26', 'Trota, 26'], heron: ['Heron, 33', 'Airone, 33'],
    moon: ['Crescent moon, 19', 'Falce di luna, 19'], comet: ['Comet, 76', 'Cometa, 76'], saturn: ['Saturn, 95', 'Saturno, 95'],
    wain: ['The Great Wain, 7', 'Il Gran Carro, 7'], observatory: ['Observatory, 38', 'Specola, 38'],
    ceres: ['Harvest goddess, 20', 'Dea delle messi, 20'], messenger: ['Winged messenger, 25', 'Messaggero alato, 25'],
    turrita: ['Turreted lady, 40', 'Dama turrita, 40'], cameo: ['Cameo, two colours, 50', 'Cammeo bicolore, 50'],
    num1: ['Numeral 1, olive', 'Cifra 1, oliva'], num2: ['Numeral 2, brown', 'Cifra 2, bruno'], num5: ['Numeral 5, blue', 'Cifra 5, azzurro'],
    num10: ['Numeral 10, carmine', 'Cifra 10, carminio'], num20: ['Numeral 20, violet', 'Cifra 20, violetto'],
    num50: ['Numeral 50, orange and black', 'Cifra 50, arancio e nero'], num100: ['Numeral 100, green and red', 'Cifra 100, verde e rosso'],
    due5: ['Postage due, 5', 'Segnatasse, 5'], due30: ['Postage due, 30', 'Segnatasse, 30'], express: ['Express, 25', 'Espresso, 25'],
    registered: ['Registered label', 'Etichetta di raccomandata'], airmail: ['Airmail label', 'Etichetta di posta aerea'], telegraph: ['Telegraph stamp, 8', 'Marca telegrafica, 8'],
    jubilee: ['Postal jubilee, 50', 'Cinquantenario della posta, 50'], exposition: ['Universal exposition, 30', 'Esposizione universale, 30'],
    railway: ['Pass tunnel railway, 75', 'Traforo del valico, 75'], cable: ['Submarine cable, 90', 'Cavo sottomarino, 90'], flight: ['First mail flight, 5', 'Primo volo postale, 5'],
    'tri-dove': ['Triangle, dove, 4', 'Triangolare, colomba, 4'], 'tri-ship': ['Triangle, sail, 6', 'Triangolare, vela, 6'], 'tri-peak': ['Triangle, peak, 12', 'Triangolare, vetta, 12'],
    'dia-star': ['Diamond, wind rose, 7', 'Rombo, rosa dei venti, 7'], 'dia-horn': ['Diamond, post horn, 3', 'Rombo, corno di posta, 3'], 'dia-letter': ['Diamond, letter, 9', 'Rombo, lettera, 9'],
    'early-numeral': ['First issue, black on blue, 3', 'Prima emissione, nero su azzurro, 3'], 'early-head': ['First issue, effigy, 6', 'Prima emissione, effigie, 6'],
    'early-horn': ['First issue, post horn, 9', 'Prima emissione, corno, 9'], 'early-sun': ['First issue, sun, 1', 'Prima emissione, sole, 1'],
    'early-rose': ['First issue, blue on rose, 12', 'Prima emissione, blu su rosa, 12'],
  },
  'composer.sealGroup.': {
    initials: ['Initials', 'Iniziali'], heraldic: ['Heraldic and nautical', 'Araldici e marinari'], nature: ['Nature', 'Natura'],
    celestial: ['Celestial', 'Celesti'], symbols: ['Symbols', 'Simboli'], ornaments: ['Borders and ornaments', 'Cornici e ornamenti'],
  },
  'composer.seal.': {
    'initial-roman': ['Roman initial', 'Iniziale romana'], 'initial-script': ['Script initial', 'Iniziale in corsivo'], 'initial-black': ['Blackletter initial', 'Iniziale gotica'],
    monogram: ['Mirrored monogram', 'Monogramma a specchio'], 'initial-wreath': ['Initial in a wreath', 'Iniziale nella corona'],
    ship: ['Ship', 'Veliero'], compass: ['Compass rose', 'Rosa dei venti'], lighthouse: ['Lighthouse', 'Faro'], shield: ['Shield', 'Scudo'], helm: ["Ship's wheel", 'Timone'], tower: ['Tower', 'Torre'],
    oak: ['Oak leaf', 'Foglia di quercia'], fern: ['Fern', 'Felce'], swallow: ['Swallow', 'Rondine'], stag: ['Stag', 'Cervo'], olive: ['Olive branch', "Ramo d'ulivo"],
    wheat: ['Wheat sheaf', 'Spiga di grano'], shell: ['Shell', 'Conchiglia'], butterfly: ['Butterfly', 'Farfalla'],
    sun: ['Sun', 'Sole'], comet: ['Comet', 'Cometa'], saturn: ['Saturn', 'Saturno'], northstar: ['North star', 'Stella polare'],
    hourglass: ['Hourglass', 'Clessidra'], quill: ['Quill', "Penna d'oca"], posthorn: ['Post horn', 'Corno di posta'], hands: ['Clasped hands', 'Mani giunte'],
    eye: ['Eye', 'Occhio'], knot: ['Love knot', "Nodo d'amore"], lantern: ['Lantern', 'Lanterna'], letter: ['Letter', 'Lettera'], bell: ['Bell', 'Campana'], dove: ['Dove', 'Colomba'],
    beaded: ['Beaded border', 'Cornice di perline'], rope: ['Rope border', 'Cornice a corda'], laurel: ['Laurel ring', "Corona d'alloro"],
    quatrefoil: ['Quatrefoil', 'Quadrilobo'], rosette: ['Rosette', 'Rosone'],
    'letter.title': ['Letter on the seal', 'Lettera sul sigillo'], 'letter.first': ['First letter', 'Prima lettera'], 'letter.second': ['Second letter', 'Seconda lettera'],
    'letter.mirror': ['Mirrored', 'A specchio'], 'letter.pick': ['Letter {l}', 'Lettera {l}'],
    'letter.hint': ['It starts as your initial. Any letter from A to Z can be cut into the seal.', 'Parte dalla tua iniziale. Sul sigillo si può incidere qualsiasi lettera dalla A alla Z.'],
    'trim.title': ['Under the seal', 'Sotto il sigillo'], 'trim.none': ['Nothing', 'Niente'], 'trim.ribbon': ['Silk ribbon', 'Nastro di seta'], 'trim.twine': ['Twine', 'Spago'],
  },
  'composer.wax.': {
    rosewood: ['Rosewood wax', 'Ceralacca palissandro'], ochre: ['Ochre wax', 'Ceralacca ocra'], chocolate: ['Chocolate wax', 'Ceralacca cioccolato'],
    sage: ['Sage wax', 'Ceralacca salvia'], teal: ['Teal wax', 'Ceralacca ottanio'], sky: ['Sky blue wax', 'Ceralacca celeste'], violet: ['Violet wax', 'Ceralacca viola'],
    ivory: ['Ivory wax', 'Ceralacca avorio'], bronze: ['Bronze wax, metallic', 'Ceralacca bronzo, metallica'], copper: ['Copper wax, metallic', 'Ceralacca rame, metallica'],
    silver: ['Silver wax, metallic', 'Ceralacca argento, metallica'],
    'marble-red': ['Marbled wax, red and gold', 'Ceralacca marmorizzata, rosso e oro'], 'marble-blue': ['Marbled wax, blue and pearl', 'Ceralacca marmorizzata, blu e perla'],
    'marble-green': ['Marbled wax, green and black', 'Ceralacca marmorizzata, verde e nero'], 'marble-plum': ['Marbled wax, plum and rose', 'Ceralacca marmorizzata, prugna e rosa'],
    'group.plain': ['Classic', 'Classiche'], 'group.metallic': ['Metallic and pearl', 'Metalliche e perlate'], 'group.marbled': ['Marbled', 'Marmorizzate'],
  },
  'composer.keepGroup.': {
    flowers: ['Pressed flowers', 'Fiori pressati'], leaves: ['Leaves', 'Foglie'], feathers: ['Feathers', 'Piume'],
    papers: ['Paper ephemera', 'Carte e ricordi'], objects: ['Small things', 'Piccoli oggetti'],
  },
  'composer.keep.': {
    ticket: ['Train ticket', 'Biglietto del treno'], feather: ['Pigeon feather', 'Piuma di colombo'],
    pansy: ['Pressed pansy', 'Viola del pensiero pressata'], forgetmenot: ['Forget-me-nots', 'Nontiscordardimé'], poppy: ['Pressed poppy', 'Papavero pressato'],
    edelweiss: ['Edelweiss', 'Stella alpina'], rosepetals: ['Rose petals', 'Petali di rosa'], buttercup: ['Buttercups', 'Ranuncoli'],
    ginkgo: ['Ginkgo leaf', 'Foglia di ginkgo'], oak: ['Oak leaf', 'Foglia di quercia'], olive: ['Olive sprig', "Rametto d'ulivo"], ivy: ['Ivy leaf', "Foglia d'edera"],
    'feather-jay': ['Jay feather', 'Piuma di ghiandaia'], 'feather-pheasant': ['Pheasant feather', 'Piuma di fagiano'], 'feather-peacock': ['Peacock feather', 'Piuma di pavone'],
    'feather-owl': ['Owl feather', 'Piuma di gufo'], 'feather-swan': ['Swan feather', 'Piuma di cigno'],
    steamer: ['Steamer ticket', 'Biglietto del piroscafo'], theatre: ['Theatre ticket', 'Biglietto del teatro'], tram: ['Tram ticket', 'Biglietto del tram'],
    'luggage-label': ['Hotel luggage label', "Etichetta d'albergo"], 'calling-card': ['Calling card', 'Biglietto da visita'], 'playing-card': ['Playing card', 'Carta da gioco'],
    map: ['Map fragment', 'Frammento di mappa'], music: ['Sheet music scrap', 'Frammento di spartito'], clipping: ['Newspaper clipping', 'Ritaglio di giornale'],
    telegram: ['Telegram', 'Telegramma'], recipe: ['Recipe card', 'Ricetta'], bookmark: ['Bookmark', 'Segnalibro'], postcard: ['Postcard corner', 'Angolo di cartolina'],
    thread: ['Skein of thread', 'Matassina di filo'], lace: ['Scrap of lace', 'Ritaglio di pizzo'], seahorse: ['Dried seahorse', 'Cavalluccio marino'], shell: ['Scallop shell', 'Conchiglia'],
    coin: ['Old coin', 'Moneta antica'], wing: ['Butterfly wing', 'Ala di farfalla'], key: ['Old key', 'Vecchia chiave'], teatag: ['Tea tag', 'Etichetta del tè'],
    matchbook: ['Matchbook cover', 'Bustina di fiammiferi'], sketch: ['Pencil sketch', 'Schizzo a matita'], silhouette: ['Silhouette portrait', 'Ritratto a silhouette'],
    tag: ['Luggage tag', 'Cartellino da bagaglio'],
  },
}

const en: Record<string, string> = {}, it: Record<string, string> = {}
for (const [prefix, entries] of Object.entries(table)) {
  for (const [id, [e, i]] of Object.entries(entries)) { en[prefix + id] = e; it[prefix + id] = i }
}
Object.assign(en, { 'composer.pick.all': 'All', 'composer.pick.count': '{n} designs', 'composer.pick.search': 'Search', 'composer.stamp.chosen': 'Your stamp', 'composer.seal.yours': 'Your seal', 'composer.seal.tab.emblem': 'Emblem', 'composer.seal.tab.wax': 'Wax', 'composer.seal.tab.trim': 'Trim' })
Object.assign(it, { 'composer.pick.all': 'Tutti', 'composer.pick.count': '{n} disegni', 'composer.pick.search': 'Cerca', 'composer.stamp.chosen': 'Il tuo francobollo', 'composer.seal.yours': 'Il tuo sigillo', 'composer.seal.tab.emblem': 'Emblema', 'composer.seal.tab.wax': 'Ceralacca', 'composer.seal.tab.trim': 'Nastro' })
registerStrings({ en, it })
