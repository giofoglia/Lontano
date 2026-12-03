// Curated list of major historical world ports used to pick embarkation / arrival harbours.
// Line format: English name|Italian name (empty if same)|lon|lat
// The point is the town's quay, roughly: scripts/build-sea.mjs snaps it to navigable water at the nearest
// shore (the dock) and works out the way to open sea. After editing this list re-run that script.
import { getLang } from '../lib/i18n'

const RAW = `
London|Londra|0.05|51.5
Southampton||-1.4044|50.8970
Liverpool||-2.9916|53.4084
Glasgow||-4.2918|55.8642
Dover||1.3134|51.1279
Plymouth||-4.1427|50.3655
Bristol||-2.7|51.5
Hull||-0.3274|53.7457
Newcastle||-1.45|55.0
Edinburgh|Edimburgo|-3.17|55.98
Aberdeen||-2.0743|57.1437
Belfast||-5.9101|54.6173
Dublin|Dublino|-6.2003|53.3448
Cork||-8.2943|51.8503
Holyhead||-4.6321|53.3094
Le Havre||0.1079|49.4844
Calais||1.8587|50.9663
Cherbourg||-1.6222|49.6437
Brest||-4.4861|48.3804
Saint-Nazaire||-2.2|47.27
Bordeaux||-0.5592|44.8578
Marseille|Marsiglia|5.3598|43.2965
Nice|Nizza|7.285|43.695
Ajaccio||8.7469|41.9192
Antwerp|Anversa|4.4025|51.2294
Rotterdam||4.4277|51.9144
Amsterdam||4.9041|52.3776
Hamburg|Amburgo|9.9637|53.5411
Bremerhaven||8.5809|53.5396
Kiel||10.1428|54.3233
Lübeck|Lubecca|10.6866|53.8655
Copenhagen|Copenaghen|12.5983|55.6861
Gothenburg|Göteborg|11.9446|57.7
Stockholm|Stoccolma|18.0986|59.3193
Oslo||10.7422|59.9039
Bergen||5.3121|60.3943
Trondheim||10.3951|63.4405
Tromsø||18.9653|69.6492
Helsinki||24.9584|60.1599
Tallinn||24.7636|59.447
Riga||24.0852|56.9596
Gdańsk|Danzica|18.6666|54.372
Saint Petersburg|San Pietroburgo|30.25|59.93
Arkhangelsk|Arcangelo|40.5158|64.5499
Murmansk||33.0627|68.9785
Reykjavik||-21.9426|64.1516
Tórshavn||-6.7619|62.0107
Lisbon|Lisbona|-9.1393|38.7023
Porto|Oporto|-8.6691|41.1479
A Coruña|La Coruña|-8.3915|43.3723
Bilbao||-3.035|43.343
Cádiz|Cadice|-6.2886|36.5371
Málaga|Malaga|-4.4214|36.7113
Valencia||-0.3263|39.4499
Barcelona|Barcellona|2.1834|41.3651
Palma|Palma di Maiorca|2.6402|39.5596
Gibraltar|Gibilterra|-5.3636|36.1408
Genoa|Genova|8.9263|44.4056
Livorno||10.3006|43.5485
Civitavecchia||11.7865|42.0924
Naples|Napoli|14.2681|40.8418
Palermo||13.3715|38.1257
Messina||15.564|38.1938
Catania||15.0973|37.4979
Cagliari||9.1117|39.2138
Olbia||9.5236|40.9234
Bari||16.8719|41.1371
Brindisi||17.9518|40.6427
Ancona||13.5089|43.6258
Venice|Venezia|12.3455|45.4308
Trieste||13.7568|45.6495
Taranto||17.2197|40.4744
Split|Spalato|16.442|43.5035
Dubrovnik||18.0844|42.6557
Durrës|Durazzo|19.4465|41.3131
Piraeus|Il Pireo|23.637|37.942
Thessaloniki|Salonicco|22.9344|40.6301
Heraklion|Candia|25.1442|35.3487
Patras|Patrasso|21.7246|38.2516
Valletta|La Valletta|14.5196|35.8989
Istanbul||28.9784|41.0182
Izmir|Smirne|27.1328|38.4337
Trabzon|Trebisonda|39.7368|41.0127
Odesa|Odessa|30.7533|46.4925
Constanța|Costanza|28.6648|44.1598
Varna||27.9247|43.1941
Sevastopol|Sebastopoli|33.5254|44.6166
Batumi||41.6367|41.6568
Limassol||33.0413|34.6686
Beirut||35.5118|33.9038
Haifa||34.9996|32.824
Alexandria|Alessandria d'Egitto|29.8887|31.2001
Port Said|Porto Said|32.3019|31.2653
Suez||32.5498|29.9468
Tripoli||13.1913|32.9072
Benghazi|Bengasi|20.0568|32.1194
Tunis|Tunisi|10.3015|36.8165
Algiers|Algeri|3.0688|36.7738
Oran|Orano|-0.6431|35.7171
Tangier|Tangeri|-5.804|35.7895
Casablanca||-7.6098|33.6031
Las Palmas||-15.4134|28.1435
Funchal||-16.9141|32.6469
Ponta Delgada||-25.6687|37.7362
Praia||-23.5133|14.913
Dakar||-17.4277|14.6767
Freetown||-13.2317|8.4957
Monrovia||-10.8069|6.3207
Abidjan||-4.0183|5.25
Accra||-0.197|5.5337
Lagos||3.387|6.448
Douala||9.6879|4.0511
Libreville||9.4373|0.4162
Luanda||13.2443|-8.799
Walvis Bay||14.4953|-22.9476
Cape Town|Città del Capo|18.4341|-33.9049
Port Elizabeth||25.6322|-33.9608
Durban||31.0418|-29.8687
Maputo||32.5665|-25.9745
Toamasina||49.4223|-18.1492
Port Louis||57.4912|-20.1609
Dar es Salaam||39.2983|-6.8224
Zanzibar||39.1825|-6.1559
Mombasa||39.6682|-4.0635
Mogadishu|Mogadiscio|45.3382|2.0369
Djibouti|Gibuti|43.1456|11.6086
Massawa|Massaua|39.47|15.6097
Port Sudan||37.2364|19.6158
Jeddah|Gedda|39.1625|21.4858
Aden||45.0087|12.7855
Muscat|Mascate|58.5659|23.628
Dubai||55.2708|25.2748
Kuwait City|Kuwait|47.9774|29.3959
Basra|Bassora|47.8204|30.5085
Bandar Abbas||56.2666|27.1632
Karachi||66.9811|24.8307
Mumbai|Mumbai (Bombay)|72.8377|18.936
Panaji||73.8078|15.4909
Kochi||76.2473|9.9612
Colombo||79.8412|6.9471
Chennai|Chennai (Madras)|80.3007|13.0927
Kolkata|Calcutta|88.3339|22.5526
Chittagong||91.7932|22.3069
Yangon|Yangon (Rangoon)|96.1651|16.7661
Penang||100.3454|5.4141
Singapore||103.8398|1.2621
Jakarta|Giacarta|106.8856|-6.1088
Surabaya||112.7421|-7.1975
Makassar||119.4027|-5.1377
Bangkok||100.5718|13.6063
Ho Chi Minh City|Ho Chi Minh (Saigon)|106.7197|10.7631
Da Nang||108.2222|16.0844
Haiphong||106.7181|20.8449
Manila||120.9642|14.5895
Cebu||123.9054|10.2957
Hong Kong||114.1694|22.2893
Guangzhou|Canton|113.4|23.08
Xiamen||118.0694|24.4498
Shanghai||121.5037|31.2404
Qingdao||120.3226|36.0571
Tianjin||117.7216|38.9834
Dalian||121.6547|38.924
Busan||129.0556|35.0996
Incheon||126.6052|37.4563
Nagasaki||129.8637|32.7403
Fukuoka||130.3917|33.6102
Kobe||135.2055|34.6801
Yokohama||139.658|35.4437
Hakodate||140.7188|41.7787
Keelung||121.7392|25.1376
Vladivostok||131.8869|43.1098
Darwin||130.8356|-12.4734
Fremantle||115.7353|-32.0569
Adelaide||138.5007|-34.8485
Melbourne||144.9231|-37.8436
Hobart||147.3372|-42.8921
Sydney||151.2193|-33.8588
Brisbane||153.1151|-27.3898
Cairns||145.78|-16.929
Port Moresby||147.1503|-9.4738
Auckland||174.7733|-36.8385
Wellington||174.7862|-41.2865
Lyttelton||172.72|-43.61
Suva||178.4319|-18.1416
Nouméa||166.438|-22.2758
Papeete||-149.5685|-17.5316
Apia||-171.7614|-13.8233
Honolulu||-157.8683|21.2969
Anchorage||-149.9203|61.2381
Vancouver||-123.1107|49.2927
Seattle||-122.3521|47.6062
San Francisco||-122.3994|37.8049
Los Angeles||-118.2637|33.7322
San Diego||-117.1745|32.7155
Acapulco||-99.9037|16.8431
Panama City|Panama|-79.5399|8.9424
Colón||-79.9|9.369
Guayaquil||-79.8824|-2.2
Callao||-77.15|-12.05
Valparaíso||-71.6227|-33.0372
Punta Arenas||-70.9071|-53.1638
Ushuaia||-68.303|-54.8119
Buenos Aires||-58.3616|-34.6037
Montevideo||-56.2045|-34.9111
Rio Grande||-52.0986|-32.035
Santos||-46.3036|-23.9808
Rio de Janeiro||-43.181|-22.893
Salvador|Salvador de Bahia|-38.5214|-12.9677
Recife||-34.8611|-8.0539
Fortaleza||-38.5233|-3.7072
Natal||-35.1994|-5.7745
Belém||-48.5044|-1.4458
Cayenne|Caienna|-52.335|4.9424
Paramaribo||-55.1538|5.832
Georgetown||-58.1651|6.8213
La Guaira||-66.9346|10.611
Cartagena||-75.5494|10.401
Veracruz||-96.1242|19.2038
Havana|L'Avana|-82.3566|23.1436
Kingston||-76.8099|17.9679
Santo Domingo||-69.8812|18.4661
San Juan||-66.1157|18.4655
Port-au-Prince||-72.3488|18.5544
Nassau||-77.3454|25.0843
Hamilton||-64.7839|32.2949
Miami||-80.1718|25.7717
Savannah||-81.0898|32.0809
Charleston||-79.9211|32.7765
Baltimore|Baltimora|-76.5922|39.2704
Philadelphia|Filadelfia|-75.1352|39.9426
New York||-74.016|40.7028
Boston||-71.0389|42.3601
Halifax||-63.5652|44.6388
St. John's||-52.7026|47.5615
Quebec City|Québec|-71.198|46.8139
New Orleans||-90.0615|29.9411
Galveston||-94.7877|29.3113
Nuuk||-51.7316|64.1714
`

export interface Port { en: string; it: string; lon: number; lat: number }

export const PORTS: Port[] = RAW.trim().split('\n').map(line => {
  const [en, it, lon, lat] = line.split('|')
  return { en, it: it || en, lon: +lon, lat: +lat }
})

export const portName = (p: Port) => (getLang() === 'it' ? p.it : p.en)
