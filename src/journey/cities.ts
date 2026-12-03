// ~400 notable world cities for instant offline search and "currently near" lookups.
// Line format: English name|Italian name (empty if same)|ISO country|lon|lat
import type { Place } from '../types'
import { getLang } from '../lib/i18n'
import { haversineKm } from './geo'
import { SWISS_RAW } from './gazetteer'

const RAW = `
Rome|Roma|IT|12.4964|41.9028
Milan|Milano|IT|9.19|45.4642
Naples|Napoli|IT|14.2681|40.8518
Turin|Torino|IT|7.6869|45.0703
Palermo||IT|13.3615|38.1157
Genoa|Genova|IT|8.9463|44.4056
Bologna||IT|11.3426|44.4949
Florence|Firenze|IT|11.2558|43.7696
Bari||IT|16.8719|41.1171
Catania||IT|15.0873|37.5079
Venice|Venezia|IT|12.3155|45.4408
Verona||IT|10.9916|45.4384
Messina||IT|15.554|38.1938
Padua|Padova|IT|11.8768|45.4064
Trieste||IT|13.7768|45.6495
Brescia||IT|10.2118|45.5416
Parma||IT|10.3279|44.8015
Taranto||IT|17.2297|40.4644
Modena||IT|10.9252|44.6471
Reggio Calabria||IT|15.65|38.1113
Perugia||IT|12.3888|43.1107
Livorno||IT|10.3106|43.5485
Ravenna||IT|12.2035|44.4184
Cagliari||IT|9.1217|39.2238
Foggia||IT|15.5446|41.4622
Rimini||IT|12.5695|44.0678
Salerno||IT|14.7594|40.6824
Ferrara||IT|11.6198|44.8381
Sassari||IT|8.559|40.7259
Syracuse|Siracusa|IT|15.2866|37.0755
Pescara||IT|14.2156|42.4618
Bergamo||IT|9.6773|45.6983
Trento||IT|11.1217|46.0748
Vicenza||IT|11.5475|45.5455
Bolzano||IT|11.3548|46.4983
Ancona||IT|13.5189|43.6158
Lecce||IT|18.175|40.3515
Udine||IT|13.235|46.0711
Pisa||IT|10.4017|43.7228
Siena||IT|11.3308|43.3188
Como||IT|9.0852|45.8081
Aosta||IT|7.3201|45.737
L'Aquila||IT|13.3995|42.3498
Potenza||IT|15.8051|40.6404
Catanzaro||IT|16.5877|38.9098
Campobasso||IT|14.6627|41.5603
Brindisi||IT|17.9418|40.6327
La Spezia||IT|9.8282|44.1025
Lucca||IT|10.5027|43.8429
Mantua|Mantova|IT|10.7914|45.1564
Matera||IT|16.6043|40.6664
Trapani||IT|12.5137|38.0176
Olbia||IT|9.5036|40.9234
Sanremo||IT|7.7768|43.8159
Assisi||IT|12.6177|43.0707
Cremona||IT|10.0227|45.1332
Piacenza||IT|9.693|45.0526
Arezzo||IT|11.8799|43.4633
Novara||IT|8.62|45.4469
Pavia||IT|9.1585|45.1847
Civitavecchia||IT|11.7965|42.0924
London|Londra|GB|-0.1276|51.5072
Edinburgh|Edimburgo|GB|-3.1883|55.9533
Glasgow||GB|-4.2518|55.8642
Manchester||GB|-2.2426|53.4808
Liverpool||GB|-2.9916|53.4084
Birmingham||GB|-1.8904|52.4862
Bristol||GB|-2.5879|51.4545
Cardiff||GB|-3.1791|51.4816
Belfast||GB|-5.9301|54.5973
Oxford||GB|-1.2577|51.752
Cambridge||GB|0.1218|52.2053
Leeds||GB|-1.5491|53.8008
Newcastle||GB|-1.6178|54.9783
Southampton||GB|-1.4044|50.9097
Plymouth||GB|-4.1427|50.3755
Aberdeen||GB|-2.0943|57.1497
Inverness||GB|-4.2247|57.4778
York||GB|-1.0815|53.9591
Dublin|Dublino|IE|-6.2603|53.3498
Cork||IE|-8.4756|51.8985
Galway||IE|-9.0568|53.2707
Paris|Parigi|FR|2.3522|48.8566
Marseille|Marsiglia|FR|5.3698|43.2965
Lyon|Lione|FR|4.8357|45.764
Toulouse|Tolosa|FR|1.4442|43.6047
Nice|Nizza|FR|7.262|43.7102
Bordeaux||FR|-0.5792|44.8378
Nantes||FR|-1.5536|47.2184
Strasbourg|Strasburgo|FR|7.7521|48.5734
Lille|Lilla|FR|3.0573|50.6292
Le Havre||FR|0.1079|49.4944
Brest||FR|-4.4861|48.3904
Rennes||FR|-1.6778|48.1173
Dijon|Digione|FR|5.0415|47.322
Montpellier||FR|3.8767|43.6108
Calais||FR|1.8587|50.9513
Ajaccio||FR|8.7369|41.9192
Grenoble||FR|5.7245|45.1885
Madrid||ES|-3.7038|40.4168
Barcelona|Barcellona|ES|2.1734|41.3851
Valencia||ES|-0.3763|39.4699
Seville|Siviglia|ES|-5.9845|37.3891
Bilbao||ES|-2.935|43.263
Málaga|Malaga|ES|-4.4214|36.7213
Zaragoza|Saragozza|ES|-0.8891|41.6488
Granada||ES|-3.5986|37.1773
Cádiz|Cadice|ES|-6.2886|36.5271
A Coruña|La Coruña|ES|-8.4115|43.3623
Palma|Palma di Maiorca|ES|2.6502|39.5696
Santiago de Compostela||ES|-8.5448|42.8782
Las Palmas||ES|-15.4134|28.1235
Lisbon|Lisbona|PT|-9.1393|38.7223
Porto|Oporto|PT|-8.6291|41.1579
Coimbra||PT|-8.4196|40.2033
Faro||PT|-7.9304|37.0194
Funchal||PT|-16.9241|32.6669
Ponta Delgada||PT|-25.6687|37.7412
Berlin|Berlino|DE|13.405|52.52
Hamburg|Amburgo|DE|9.9937|53.5511
Munich|Monaco di Baviera|DE|11.582|48.1351
Cologne|Colonia|DE|6.9603|50.9375
Frankfurt|Francoforte|DE|8.6821|50.1109
Stuttgart|Stoccarda|DE|9.1829|48.7758
Dresden|Dresda|DE|13.7373|51.0504
Leipzig|Lipsia|DE|12.3731|51.3397
Bremen|Brema|DE|8.8017|53.0793
Nuremberg|Norimberga|DE|11.0767|49.4521
Hanover|Hannover|DE|9.732|52.3759
Düsseldorf||DE|6.7735|51.2277
Kiel||DE|10.1228|54.3233
Amsterdam||NL|4.9041|52.3676
Rotterdam||NL|4.4777|51.9244
The Hague|L'Aia|NL|4.3007|52.0705
Brussels|Bruxelles|BE|4.3517|50.8503
Antwerp|Anversa|BE|4.4025|51.2194
Bruges||BE|3.2247|51.2093
Luxembourg|Lussemburgo|LU|6.1296|49.6116
Zurich|Zurigo|CH|8.5417|47.3769
Geneva|Ginevra|CH|6.1432|46.2044
Bern|Berna|CH|7.4474|46.948
Basel|Basilea|CH|7.5886|47.5596
Lugano||CH|8.9511|46.0037
Vienna||AT|16.3738|48.2082
Salzburg|Salisburgo|AT|13.055|47.8095
Innsbruck||AT|11.4041|47.2692
Graz||AT|15.4395|47.0707
Prague|Praga|CZ|14.4378|50.0755
Brno||CZ|16.6068|49.1951
Budapest||HU|19.0402|47.4979
Warsaw|Varsavia|PL|21.0122|52.2297
Kraków|Cracovia|PL|19.945|50.0647
Gdańsk|Danzica|PL|18.6466|54.352
Wrocław|Breslavia|PL|17.0385|51.1079
Poznań||PL|16.9252|52.4064
Bratislava||SK|17.1077|48.1486
Ljubljana|Lubiana|SI|14.5058|46.0569
Zagreb|Zagabria|HR|15.9819|45.815
Split|Spalato|HR|16.4402|43.5081
Dubrovnik||HR|18.0944|42.6507
Sarajevo||BA|18.4131|43.8563
Belgrade|Belgrado|RS|20.4489|44.7866
Podgorica||ME|19.2594|42.4304
Tirana||AL|19.8187|41.3275
Skopje||MK|21.4254|41.9981
Sofia||BG|23.3219|42.6977
Varna||BG|27.9147|43.2141
Bucharest|Bucarest|RO|26.1025|44.4268
Cluj-Napoca||RO|23.5899|46.7712
Constanța|Costanza|RO|28.6348|44.1598
Chișinău||MD|28.8638|47.0105
Athens|Atene|GR|23.7275|37.9838
Thessaloniki|Salonicco|GR|22.9444|40.6401
Patras|Patrasso|GR|21.7346|38.2466
Heraklion|Candia|GR|25.1442|35.3387
Istanbul||TR|28.9784|41.0082
Ankara||TR|32.8597|39.9334
Izmir|Smirne|TR|27.1428|38.4237
Antalya|Adalia|TR|30.7133|36.8969
Trabzon|Trebisonda|TR|39.7168|41.0027
Copenhagen|Copenaghen|DK|12.5683|55.6761
Aarhus||DK|10.2039|56.1629
Stockholm|Stoccolma|SE|18.0686|59.3293
Gothenburg|Göteborg|SE|11.9746|57.7089
Malmö||SE|13.0038|55.605
Oslo||NO|10.7522|59.9139
Bergen||NO|5.3221|60.3913
Trondheim||NO|10.3951|63.4305
Tromsø||NO|18.9553|69.6492
Helsinki||FI|24.9384|60.1699
Turku||FI|22.2666|60.4518
Rovaniemi||FI|25.7294|66.5039
Reykjavik||IS|-21.9426|64.1466
Tórshavn||FO|-6.7719|62.0107
Tallinn||EE|24.7536|59.437
Riga||LV|24.1052|56.9496
Vilnius||LT|25.2797|54.6872
Minsk||BY|27.5615|53.9045
Kyiv|Kiev|UA|30.5234|50.4501
Odesa|Odessa|UA|30.7233|46.4825
Lviv|Leopoli|UA|24.0297|49.8397
Kharkiv||UA|36.2304|49.9935
Moscow|Mosca|RU|37.6173|55.7558
Saint Petersburg|San Pietroburgo|RU|30.3351|59.9343
Kazan||RU|49.1088|55.7961
Nizhny Novgorod||RU|44.0059|56.3269
Rostov-on-Don|Rostov sul Don|RU|39.7015|47.2357
Volgograd||RU|44.5169|48.708
Arkhangelsk|Arcangelo|RU|40.5158|64.5399
Murmansk||RU|33.0827|68.9585
Yekaterinburg|Ekaterinburg|RU|60.6057|56.8389
Novosibirsk||RU|82.9357|55.0084
Omsk||RU|73.3682|54.9885
Krasnoyarsk||RU|92.8932|56.0153
Irkutsk||RU|104.2964|52.287
Chita||RU|113.5009|52.034
Khabarovsk||RU|135.0719|48.4802
Vladivostok||RU|131.8869|43.1198
Yakutsk||RU|129.7326|62.0355
Valletta|La Valletta|MT|14.5146|35.8989
Nicosia||CY|33.3823|35.1856
Monaco|Principato di Monaco|MC|7.4246|43.7384
Gibraltar|Gibilterra|GI|-5.3536|36.1408
Tbilisi||GE|44.8271|41.7151
Yerevan|Erevan|AM|44.5152|40.1872
Baku||AZ|49.8671|40.4093
Tehran|Teheran|IR|51.389|35.6892
Isfahan||IR|51.668|32.6546
Shiraz||IR|52.5836|29.5918
Tabriz||IR|46.2919|38.08
Mashhad||IR|59.6168|36.2605
Baghdad||IQ|44.3661|33.3152
Basra|Bassora|IQ|47.7804|30.5085
Damascus|Damasco|SY|36.2765|33.5138
Aleppo||SY|37.1343|36.2021
Beirut||LB|35.5018|33.8938
Jerusalem|Gerusalemme|IL|35.2137|31.7683
Tel Aviv||IL|34.7818|32.0853
Amman||JO|35.9106|31.9539
Riyadh|Riad|SA|46.6753|24.7136
Jeddah|Gedda|SA|39.1925|21.4858
Mecca|La Mecca|SA|39.8579|21.3891
Kuwait City|Kuwait|KW|47.9774|29.3759
Doha||QA|51.531|25.2854
Dubai||AE|55.2708|25.2048
Abu Dhabi||AE|54.3773|24.4539
Muscat|Mascate|OM|58.4059|23.588
Sanaa||YE|44.2064|15.3694
Aden||YE|45.0187|12.7855
Kabul||AF|69.2075|34.5553
Herat||AF|62.204|34.3529
Tashkent||UZ|69.2401|41.2995
Samarkand|Samarcanda|UZ|66.9597|39.6542
Bukhara||UZ|64.4286|39.7747
Almaty||KZ|76.8512|43.222
Astana||KZ|71.4491|51.1694
Bishkek||KG|74.5698|42.8746
Dushanbe||TJ|68.787|38.5598
Ashgabat||TM|58.3261|37.9601
Delhi||IN|77.209|28.6139
Mumbai|Mumbai (Bombay)|IN|72.8777|19.076
Kolkata|Calcutta|IN|88.3639|22.5726
Chennai|Chennai (Madras)|IN|80.2707|13.0827
Bengaluru|Bangalore|IN|77.5946|12.9716
Hyderabad||IN|78.4867|17.385
Ahmedabad||IN|72.5714|23.0225
Jaipur||IN|75.7873|26.9124
Lucknow||IN|80.9462|26.8467
Varanasi||IN|82.9739|25.3176
Nagpur||IN|79.0882|21.1458
Kochi||IN|76.2673|9.9312
Panaji||IN|73.8278|15.4909
Amritsar||IN|74.8723|31.634
Karachi||PK|67.0011|24.8607
Lahore||PK|74.3587|31.5204
Islamabad||PK|73.0479|33.6844
Peshawar||PK|71.5249|34.0151
Quetta||PK|66.975|30.1798
Dhaka|Dacca|BD|90.4125|23.8103
Chittagong||BD|91.7832|22.3569
Kathmandu||NP|85.324|27.7172
Colombo||LK|79.8612|6.9271
Lhasa||CN|91.1322|29.652
Thimphu||BT|89.639|27.4728
Beijing|Pechino|CN|116.4074|39.9042
Shanghai||CN|121.4737|31.2304
Guangzhou|Canton|CN|113.2644|23.1291
Hong Kong||HK|114.1694|22.3193
Chengdu||CN|104.0665|30.5728
Chongqing||CN|106.5516|29.563
Wuhan||CN|114.3055|30.5928
Xi'an||CN|108.9398|34.3416
Nanjing|Nanchino|CN|118.7969|32.0603
Tianjin||CN|117.201|39.0842
Harbin||CN|126.535|45.8038
Shenyang||CN|123.4315|41.8057
Kunming||CN|102.8329|24.8801
Lanzhou||CN|103.8343|36.0611
Ürümqi||CN|87.6168|43.8256
Kashgar||CN|75.9892|39.4677
Qingdao||CN|120.3826|36.0671
Xiamen||CN|118.0894|24.4798
Ulaanbaatar|Ulan Bator|MN|106.9057|47.8864
Seoul|Seul|KR|126.978|37.5665
Busan||KR|129.0756|35.1796
Pyongyang||KP|125.7625|39.0392
Tokyo||JP|139.6917|35.6895
Osaka||JP|135.5023|34.6937
Kyoto||JP|135.7681|35.0116
Nagoya||JP|136.9066|35.1815
Hiroshima||JP|132.4553|34.3853
Fukuoka||JP|130.4017|33.5902
Nagasaki||JP|129.8737|32.7503
Sapporo||JP|141.3545|43.0618
Sendai||JP|140.8719|38.2682
Taipei||TW|121.5654|25.033
Manila||PH|120.9842|14.5995
Cebu||PH|123.8854|10.3157
Hanoi||VN|105.8342|21.0278
Ho Chi Minh City|Ho Chi Minh (Saigon)|VN|106.6297|10.8231
Da Nang||VN|108.2022|16.0544
Phnom Penh||KH|104.9282|11.5564
Vientiane||LA|102.6331|17.9757
Bangkok||TH|100.5018|13.7563
Chiang Mai||TH|98.9853|18.7883
Yangon|Yangon (Rangoon)|MM|96.1951|16.8661
Mandalay||MM|96.0891|21.9588
Kuala Lumpur||MY|101.6869|3.139
Singapore||SG|103.8198|1.3521
Jakarta|Giacarta|ID|106.8456|-6.2088
Surabaya||ID|112.7521|-7.2575
Denpasar||ID|115.2126|-8.6705
Medan||ID|98.6722|3.5952
Makassar||ID|119.4327|-5.1477
Port Moresby||PG|147.1803|-9.4438
Cairo|Il Cairo|EG|31.2357|30.0444
Alexandria|Alessandria d'Egitto|EG|29.9187|31.2001
Luxor||EG|32.6396|25.6872
Aswan|Assuan|EG|32.8998|24.0889
Tripoli||LY|13.1913|32.8872
Benghazi|Bengasi|LY|20.0868|32.1194
Tunis|Tunisi|TN|10.1815|36.8065
Algiers|Algeri|DZ|3.0588|36.7538
Oran|Orano|DZ|-0.6331|35.6971
Tamanrasset||DZ|5.5228|22.785
Casablanca||MA|-7.5898|33.5731
Marrakesh|Marrakech|MA|-7.9811|31.6295
Tangier|Tangeri|MA|-5.834|35.7595
Fez|Fès|MA|-5.0003|34.0181
Rabat||MA|-6.8498|33.9716
Dakar||SN|-17.4677|14.7167
Nouakchott||MR|-15.9785|18.0735
Bamako||ML|-8.0029|12.6392
Timbuktu|Timbuctù|ML|-3.0026|16.7666
Niamey||NE|2.1254|13.5116
Ouagadougou||BF|-1.5197|12.3714
Abidjan||CI|-4.0083|5.36
Accra||GH|-0.187|5.6037
Lagos||NG|3.3792|6.5244
Kano||NG|8.5167|12.0022
Abuja||NG|7.4951|9.0579
Conakry||GN|-13.5784|9.6412
Freetown||SL|-13.2317|8.4657
Monrovia||LR|-10.7969|6.2907
Douala||CM|9.7679|4.0511
Yaoundé||CM|11.5021|3.848
N'Djamena||TD|15.0557|12.1348
Khartoum||SD|32.5599|15.5007
Addis Ababa|Addis Abeba|ET|38.7469|9.0227
Asmara||ER|38.9251|15.3229
Djibouti|Gibuti|DJ|43.1456|11.5886
Mogadishu|Mogadiscio|SO|45.3182|2.0469
Nairobi||KE|36.8219|-1.2921
Mombasa||KE|39.6682|-4.0435
Kampala||UG|32.5825|0.3476
Kigali||RW|30.0619|-1.9441
Dar es Salaam||TZ|39.2083|-6.7924
Zanzibar||TZ|39.1925|-6.1659
Kinshasa||CD|15.2663|-4.4419
Lubumbashi||CD|27.4794|-11.6876
Luanda||AO|13.2343|-8.839
Lusaka||ZM|28.3228|-15.3875
Harare||ZW|31.053|-17.8252
Maputo||MZ|32.5732|-25.9692
Antananarivo||MG|47.5079|-18.8792
Windhoek||NA|17.0832|-22.5609
Gaborone||BW|25.9231|-24.6282
Johannesburg||ZA|28.0473|-26.2041
Cape Town|Città del Capo|ZA|18.4241|-33.9249
Durban||ZA|31.0218|-29.8587
Port Elizabeth||ZA|25.6022|-33.9608
Libreville||GA|9.4673|0.4162
Port Louis||MU|57.5012|-20.1609
Praia||CV|-23.5133|14.933
New York||US|-74.006|40.7128
Boston||US|-71.0589|42.3601
Philadelphia|Filadelfia|US|-75.1652|39.9526
Washington||US|-77.0369|38.9072
Baltimore|Baltimora|US|-76.6122|39.2904
Chicago||US|-87.6298|41.8781
Detroit||US|-83.0458|42.3314
Pittsburgh||US|-79.9959|40.4406
Cleveland||US|-81.6944|41.4993
Buffalo||US|-78.8784|42.8864
Atlanta||US|-84.388|33.749
Miami||US|-80.1918|25.7617
New Orleans||US|-90.0715|29.9511
Houston||US|-95.3698|29.7604
Dallas||US|-96.797|32.7767
San Antonio||US|-98.4936|29.4241
St. Louis||US|-90.1994|38.627
Kansas City||US|-94.5786|39.0997
Minneapolis||US|-93.265|44.9778
Denver||US|-104.9903|39.7392
Salt Lake City||US|-111.891|40.7608
Phoenix||US|-112.074|33.4484
Santa Fe||US|-105.9378|35.687
Los Angeles||US|-118.2437|34.0522
San Francisco||US|-122.4194|37.7749
San Diego||US|-117.1611|32.7157
Seattle||US|-122.3321|47.6062
Portland||US|-122.6765|45.5152
Las Vegas||US|-115.1398|36.1699
Nashville||US|-86.7816|36.1627
Charleston||US|-79.9311|32.7765
Savannah||US|-81.0998|32.0809
Memphis||US|-90.049|35.1495
Omaha||US|-95.9345|41.2565
Anchorage||US|-149.9003|61.2181
Honolulu||US|-157.8583|21.3069
Toronto||CA|-79.3832|43.6532
Montreal|Montréal|CA|-73.5673|45.5017
Quebec City|Québec|CA|-71.208|46.8139
Ottawa||CA|-75.6972|45.4215
Halifax||CA|-63.5752|44.6488
St. John's||CA|-52.7126|47.5615
Winnipeg||CA|-97.1384|49.8951
Calgary||CA|-114.0719|51.0447
Edmonton||CA|-113.4938|53.5461
Vancouver||CA|-123.1207|49.2827
Whitehorse||CA|-135.0568|60.7212
Nuuk||GL|-51.7216|64.1814
Mexico City|Città del Messico|MX|-99.1332|19.4326
Guadalajara||MX|-103.3496|20.6597
Monterrey||MX|-100.3161|25.6866
Veracruz||MX|-96.1342|19.1738
Mérida||MX|-89.5926|20.9674
Acapulco||MX|-99.8237|16.8531
Tijuana||MX|-117.0382|32.5149
Havana|L'Avana|CU|-82.3666|23.1136
Kingston||JM|-76.8099|18.0179
Santo Domingo||DO|-69.9312|18.4861
San Juan||PR|-66.1057|18.4655
Port-au-Prince||HT|-72.3388|18.5944
Nassau||BS|-77.3554|25.0443
Hamilton||BM|-64.7839|32.2949
Guatemala City|Città del Guatemala|GT|-90.5069|14.6349
San Salvador||SV|-89.2182|13.6929
Tegucigalpa||HN|-87.2068|14.0723
Managua||NI|-86.2362|12.115
San José||CR|-84.0907|9.9281
Panama City|Panama|PA|-79.5199|8.9824
Bogotá||CO|-74.0721|4.711
Medellín||CO|-75.5636|6.2442
Cartagena||CO|-75.4794|10.391
Caracas||VE|-66.9036|10.4806
Quito||EC|-78.4678|-0.1807
Guayaquil||EC|-79.9224|-2.17
Lima||PE|-77.0428|-12.0464
Cusco||PE|-71.9675|-13.532
La Paz||BO|-68.1193|-16.4897
Santiago|Santiago del Cile|CL|-70.6693|-33.4489
Valparaíso||CL|-71.6127|-33.0472
Punta Arenas||CL|-70.9171|-53.1638
Buenos Aires||AR|-58.3816|-34.6037
Córdoba||AR|-64.1888|-31.4201
Mendoza||AR|-68.8458|-32.8895
Ushuaia||AR|-68.303|-54.8019
Montevideo||UY|-56.1645|-34.9011
Asunción||PY|-57.5759|-25.2637
São Paulo|San Paolo|BR|-46.6333|-23.5505
Rio de Janeiro||BR|-43.1729|-22.9068
Salvador|Salvador de Bahia|BR|-38.5014|-12.9777
Recife||BR|-34.8811|-8.0539
Fortaleza||BR|-38.5433|-3.7172
Belém||BR|-48.5044|-1.4558
Manaus||BR|-60.0217|-3.119
Brasília||BR|-47.8825|-15.7942
Porto Alegre||BR|-51.2177|-30.0346
Natal||BR|-35.2094|-5.7945
Paramaribo||SR|-55.2038|5.852
Georgetown||GY|-58.1551|6.8013
Cayenne|Caienna|GF|-52.335|4.9224
Sydney||AU|151.2093|-33.8688
Melbourne||AU|144.9631|-37.8136
Brisbane||AU|153.0251|-27.4698
Perth||AU|115.8605|-31.9505
Adelaide||AU|138.6007|-34.9285
Darwin||AU|130.8456|-12.4634
Hobart||AU|147.3272|-42.8821
Canberra||AU|149.13|-35.2809
Alice Springs||AU|133.8807|-23.698
Cairns||AU|145.7781|-16.9186
Auckland||NZ|174.7633|-36.8485
Wellington||NZ|174.7762|-41.2865
Christchurch||NZ|172.6362|-43.5321
Suva||FJ|178.4419|-18.1416
Nouméa||NC|166.458|-22.2758
Papeete||PF|-149.5585|-17.5516
Apia||WS|-171.7514|-13.8333
`

export interface City { en: string; it: string; cc: string; lon: number; lat: number; key: string }

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
export { fold as foldName }

export const CITIES: City[] = RAW.trim().split('\n').map(line => {
  const [en, it, cc, lon, lat] = line.split('|')
  return { en, it: it || en, cc, lon: +lon, lat: +lat, key: fold(en) + '|' + fold(it || en) }
})

let regionNames: { lang: string; dn: Intl.DisplayNames | null } | null = null
export function countryName(cc: string): string {
  const lang = getLang()
  if (!regionNames || regionNames.lang !== lang) {
    let dn: Intl.DisplayNames | null = null
    try { dn = new Intl.DisplayNames([lang], { type: 'region' }) } catch { dn = null }
    regionNames = { lang, dn }
  }
  try { return regionNames.dn?.of(cc) ?? cc } catch { return cc }
}

export const cityName = (c: City) => (getLang() === 'it' ? c.it : c.en)
export function cityToPlace(c: City): Place {
  return { name: cityName(c), country: countryName(c.cc), lon: c.lon, lat: c.lat }
}

/** Instant offline matches: prefix matches first, then substring matches. */
export function searchCities(q: string, limit = 8): Place[] {
  const f = fold(q)
  if (!f) return []
  const pre: City[] = [], sub: City[] = []
  for (const c of CITIES) {
    const [a, b] = c.key.split('|')
    if (a.startsWith(f) || b.startsWith(f)) pre.push(c)
    else if (a.includes(f) || b.includes(f)) sub.push(c)
  }
  const xpre: City[] = [], xsub: City[] = []
  if (pre.length + sub.length < limit) {
    for (const c of extras()) {
      if (c.key.startsWith(f)) xpre.push(c)
      else if (f.length >= 3 && c.key.includes(f)) xsub.push(c)
      if (xpre.length >= limit) break
    }
  }
  return [...pre, ...xpre, ...sub, ...xsub].slice(0, limit).map(cityToPlace)
}

// Smaller places (all of canton Ticino, then Swiss towns and villages), parsed on first search only.
let EXTRA: City[] | null = null
function extras(): City[] {
  if (!EXTRA) EXTRA = SWISS_RAW.trim().split('\n').map(line => { const [n, lon, lat] = line.split('|'); return { en: n, it: n, cc: 'CH', lon: +lon, lat: +lat, key: fold(n) } })
  return EXTRA
}

// Coarse grid index for nearest-city lookups (called every second by the tracker).
const CELL = 10
const grid = new Map<string, City[]>()
for (const c of CITIES) {
  const k = Math.floor((c.lon + 180) / CELL) + ':' + Math.floor((c.lat + 90) / CELL)
  let a = grid.get(k)
  if (!a) grid.set(k, (a = []))
  a.push(c)
}

/** Nearest bundled city to a point, with distance. Searches neighbouring cells first, then everything. */
export function nearestCity(lon: number, lat: number, maxKm = Infinity): { city: City; km: number } | null {
  const l = ((((lon + 180) % 360) + 360) % 360) - 180
  let best: City | null = null, bd = Infinity
  const cx = Math.floor((l + 180) / CELL), cy = Math.floor((lat + 90) / CELL)
  const nx = 360 / CELL
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const a = grid.get(((cx + dx + nx) % nx) + ':' + (cy + dy))
    if (a) for (const c of a) { const d = haversineKm([l, lat], [c.lon, c.lat]); if (d < bd) { bd = d; best = c } }
  }
  if (!best || bd > 500) {
    for (const c of CITIES) { const d = haversineKm([l, lat], [c.lon, c.lat]); if (d < bd) { bd = d; best = c } }
  }
  return best && bd <= maxKm ? { city: best, km: bd } : null
}
