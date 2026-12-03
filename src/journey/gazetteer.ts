// Swiss gazetteer for instant search: every named place in canton Ticino (villages, hamlets, quarters),
// then the towns and villages of the rest of Switzerland. Built from OpenFreeMap tiles (OpenStreetMap data).
// Line format: name|lon|lat. Search only: nearest-place lookups keep using the main city list.
export const SWISS_RAW = `
Bellinzona|9.0206|46.1921
Chiasso|9.029|45.8355
Locarno|8.7955|46.1696
Mendrisio|8.9875|45.871
Acquarossa|8.9423|46.455
Agarone|8.9061|46.1788
Agno|8.9002|45.9969
Agra|8.9149|45.968
Airolo|8.6086|46.529
Alto Malcantone|8.8841|46.0504
Ambrì|8.6957|46.51
Aquila|8.949|46.5041
Aranno|8.8701|46.0171
Arbedo|9.0448|46.2153
Arcegno|8.7429|46.1624
Arogno|8.9865|45.9596
Arosio|8.9012|46.048
Arzo|8.9399|45.8753
Ascona|8.7708|46.1554
Astano|8.8159|46.0126
Aurigeno|8.7125|46.2318
Avegno|8.7461|46.2031
Balerna|9.0071|45.8492
Barbengo|8.9138|45.96
Bedano|8.9201|46.0507
Bedigliora|8.8408|46.0026
Bedretto|8.5115|46.5059
Berzona (Verzasca)|8.8601|46.2136
Besazio|8.9531|45.8732
Biasca|8.9714|46.3606
Bidogno|9.0001|46.0789
Bignasco|8.6086|46.3397
Bioggio|8.9076|46.0141
Bironico|8.933|46.1136
Bissone|8.9652|45.9507
Blenio|8.9359|46.5011
Bodio TI|8.9106|46.3794
Bogno|9.0628|46.0899
Bosco Luganese|8.9095|46.0258
Bosco/Gurin|8.4919|46.3168
Breganzona|8.9284|46.0065
Breno|8.8703|46.0329
Brione|8.7909|46.2964
Brione sopra Minusio|8.8132|46.1832
Brissago|8.7121|46.1201
Brontallo|8.6272|46.3553
Brusino Arsizio|8.9375|45.9272
Brè sopra Locarno|8.7757|46.1843
Brè sopra Lugano|8.9968|46.0115
Cademario|8.8943|46.0212
Cadempino|8.9315|46.0334
Cadenazzo|8.9459|46.151
Cadro|8.9843|46.0449
Cagiallo|8.9725|46.0661
Camanoglio|8.5488|46.3141
Camedo|8.6088|46.1555
Camignolo|8.9348|46.1056
Camorino|9.0058|46.1636
Campo|8.4961|46.2889
Campo (Blenio)|8.9354|46.5571
Caneggio|9.03|45.8726
Canobbio|8.9672|46.035
Capolago|8.9812|45.9054
Capriasca|8.9715|46.0674
Carabbia|8.9383|45.9721
Carabietta|8.9003|45.9685
Carasso|9.0139|46.2035
Carona|8.9358|45.9575
Caslano|8.8837|45.9709
Castel San Pietro|9.0085|45.8616
Castione|9.0479|46.2269
Castro|8.9276|46.4715
Cavergno|8.6073|46.3452
Caviano|8.7668|46.1075
Cavigliano|8.7191|46.1847
Certara|9.0597|46.0848
Cevio|8.6018|46.317
Chiggiogna|8.8199|46.4687
Chironico|8.8437|46.4233
Cimo|8.8901|46.0022
Claro|9.0232|46.2553
Coldrerio|8.9871|45.8538
Colla|9.0539|46.0923
Collina d'Oro|8.9179|45.9791
Comano|8.9533|46.0381
Comologno|8.5764|46.2038
Contone|8.9261|46.1488
Contra|8.8397|46.1884
Corino|8.543|46.3144
Corippo|8.841|46.2358
Costa|8.6107|46.1608
Crana|8.6116|46.2036
Cresciano|9.0055|46.2808
Croglio|8.8419|45.9885
Cugnasco|8.9234|46.1765
Cugnasco-Gerra|8.9155|46.1773
Cureglia|8.9445|46.0373
Curio|8.8631|46.002
Dalpe|8.7748|46.4731
Dino|8.9817|46.0525
Faido|8.8009|46.478
Fescoggia|8.877|46.0405
Fiesso|8.7345|46.492
Fontana|8.5792|46.3613
Frasco|8.8044|46.3378
Fusio|8.6632|46.444
Gambarogno|8.8345|46.134
Gandria|9.0028|46.0057
Genestrerio|8.9604|45.8554
Gentilino|8.9321|45.9914
Gerra|8.7838|46.1222
Gerra|8.8025|46.3192
Gerra Piano|8.9076|46.175
Giornico|8.8766|46.4017
Giubiasco|9.0134|46.1739
Giumaglio|8.6818|46.2742
Gnosca|9.0222|46.2324
Golino|8.7135|46.1785
Gordemo|8.8503|46.1869
Gordevio|8.7437|46.2262
Gordola|8.8634|46.1814
Gorduno|9.0327|46.2186
Grancia|8.9275|45.9675
Gravesano|8.9196|46.0415
Gresso|8.6157|46.2249
Gudo|8.9444|46.1757
Indemini|8.826|46.0945
Insone|9.0301|46.0866
Intragna|8.7004|46.1775
Iragna|8.9672|46.3289
Isone|8.9852|46.1292
Lamone|8.9325|46.0447
Lavertezzo|8.8386|46.2592
Lavizzara|8.6466|46.4095
Lavorgo|8.8404|46.4418
Leontica|8.9241|46.4567
Ligornetto|8.9525|45.8623
Linescio|8.5834|46.3082
Loco|8.6712|46.2022
Lodano|8.6847|46.2597
Lodrino|8.9814|46.3011
Losone|8.7634|46.168
Ludiano|8.9711|46.4186
Lumino|9.0673|46.2319
Magadino|8.8559|46.1474
Maggia|8.7067|46.247
Magliaso|8.8885|45.9818
Maglio di Colla|9.049|46.0879
Mairengo|8.791|46.4882
Malvaglia|8.9802|46.4122
Manno|8.9195|46.034
Maroggia|8.9713|45.9329
Massagno|8.9444|46.0127
Melano|8.986|45.9216
Melide|8.9476|45.9544
Mergoscia|8.8472|46.2107
Meride|8.9534|45.8905
Mezzovico|8.9189|46.0913
Miglieglia|8.857|46.0244
Minusio|8.8118|46.1755
Moghegno|8.7063|46.2412
Mogno|8.6635|46.4309
Moleno|8.9939|46.2688
Mondacce|8.8423|46.1823
Montagnola|8.9184|45.983
Monte Carasso|8.9992|46.1876
Monteggio|8.8089|45.9958
Morbio Inferiore|9.0163|45.853
Morbio Superiore|9.0206|45.8615
Morcote|8.9151|45.9227
Mosogno|8.6398|46.1985
Mugena|8.8893|46.0489
Muralto|8.8012|46.1738
Muzzano|8.9228|45.9978
Neggio|8.8789|45.9871
Niva (Vallemaggia)|8.5316|46.2921
Novaggio|8.8558|46.0108
Novazzano|8.9817|45.8414
Olivone|8.9385|46.5304
Origlio|8.9472|46.0514
Orselina|8.7957|46.1778
Osco|8.7814|46.4937
Osignano|8.9137|46.0793
Osogna|8.9874|46.3116
Palagnedra|8.6322|46.154
Paradiso|8.9462|45.9897
Pazzallo|8.942|45.9838
Peccia|8.6475|46.4072
Pedrinate|9.0137|45.8262
Personico|8.9179|46.3702
Pianezzo|9.0295|46.169
Piano di Campo|8.5164|46.2894
Piazzogna|8.8204|46.1346
Piotta|8.6732|46.5139
Pollegio|8.9436|46.3649
Ponte Capriasca|8.9495|46.06
Ponte Tresa|8.859|45.9701
Ponto Valentino|8.932|46.4817
Porza|8.9534|46.0271
Prato-Sornico|8.6545|46.3966
Preonzo|9.0004|46.265
Prugiasco|8.9307|46.4609
Pura|8.8691|45.9851
Purasca|8.8511|45.9779
Quartino|8.8967|46.1505
Quinto|8.7115|46.5109
Rancate|8.9678|45.8706
Riazzino|8.8886|46.177
Riva San Vitale|8.9706|45.9058
Riveo|8.6317|46.296
Rivera|8.923|46.123
Rodi|8.7407|46.4893
Ronco sopra Ascona|8.7263|46.1433
Rovio|8.9885|45.9331
Russo|8.6224|46.2021
S. Antonio (Valle Morobbia)|9.0592|46.1696
Sagno|9.0389|45.857
Sala Capriasca|8.9557|46.0661
Salorino|8.9937|45.8726
San Bartolomeo|8.8471|46.2319
San Carlo|8.5278|46.4088
San Nazzaro|8.8025|46.1313
Sant'Antonino|8.9744|46.1532
Savosa|8.9411|46.0181
Scareglia|9.0359|46.0902
Sementina|8.9926|46.1827
Semione|8.9719|46.4081
Sessa|8.8189|45.9998
Sigirino|8.9169|46.0814
Signôra|9.0467|46.0923
Sobrio|8.9016|46.3997
Someo|8.6645|46.2866
Sonogno|8.7863|46.3503
Sonvico|8.9905|46.0584
Sorengo|8.937|45.9982
Spruga|8.568|46.2008
Stabio|8.9376|45.8499
Tegna|8.7431|46.1865
Tenero|8.8504|46.1794
Tenero-Contra|8.8453|46.1841
Tesserete|8.9665|46.0674
Torre|8.9526|46.4886
Torricella-Taverne|8.9248|46.0657
Tremona|8.9566|45.8807
Vacallo|9.0348|45.8473
Vairano|8.812|46.1319
Valcolla|9.0483|46.0963
Vergeletto|8.6025|46.2266
Vernate|8.8876|45.9949
Verscio|8.7312|46.186
Vezia|8.9367|46.0247
Vezio|8.883|46.0455
Vico Morcote|8.9242|45.9313
Villa Luganese|8.9928|46.0516
Vira (Gambarogno)|8.8419|46.1439
Vogorno|8.8598|46.2226
Albonago|8.9743|46.0136
Cassarate|8.9704|46.0073
Castagnola|8.978|46.0013
Davesco|8.9809|46.0367
Locarno Monti|8.7888|46.1731
Molino Nuovo|8.9571|46.0129
Pregassona|8.9744|46.019
Ruvigliana|8.9789|46.0038
Soragno|8.9794|46.0322
Viganello|8.9674|46.0133
A Aréna|8.5143|46.2319
A Brünèsg|8.7597|46.2386
A Cagítt|8.711|46.262
A Canaa|8.6821|46.2449
A Can’ig|8.7125|46.2256
A Carpagnón|8.6513|46.2954
A Corlü’ign|8.7065|46.257
A C’èsg|8.7261|46.2066
A Dröi|8.6576|46.1826
A Fóo|8.7284|46.2724
A Fóo d Zóra|8.7234|46.2745
A Laghètt|8.9338|46.1885
A Lairèe|8.6953|46.247
A Laódom|8.6503|46.2974
A Madrúna|8.7011|46.2347
A Madèi|8.4978|46.2339
A Maréna|8.7091|46.2572
A Porcarésc|8.4901|46.2443
A Pòrta|9.007|46.2896
A Püscennégro|8.7465|46.3557
A Santón|8.6414|46.3036
A Talpígn|8.7173|46.2629
A Talpígn d Zótt|8.7181|46.2614
A Vèrtum|8.8593|46.195
Addi|8.8901|46.4639
Agnuzzo|8.9151|45.9935
Agro|8.8519|46.293
Aiarlo di Dentro|8.7412|46.2489
Aitessa|8.9951|46.0813
Al Barión|8.6348|46.2006
Al Bög|8.763|46.273
Al Carvádig'|8.5381|46.2396
Al Cavòo|8.7189|46.2221
Al Ciòss|8.6472|46.1994
Al Cort Antii|8.549|46.326
Al Crest’on|8.6889|46.2449
Al Crópp|8.7016|46.2583
Al Córt di Dídas|8.6924|46.1706
Al Giardígn|8.6908|46.1999
Al Guasto|8.9205|45.9777
Al Lüghétt|8.7156|46.2413
Al Masnèe|8.7625|46.2763
Al Montásc|8.7431|46.241
Al Motón|8.7355|46.2489
Al Mött dal Zücar|8.7068|46.2617
Al Partös|8.5457|46.2374
Al Piègn|8.7159|46.2435
Al Runch di Mött|8.695|46.2439
Al Sc’opòo|8.7301|46.2476
Albinasca|8.5775|46.5244
Alborello|8.9072|46.0663
All'Acqua|8.4757|46.4869
All'Oro|8.6064|46.1616
Almatro|8.9716|46.0681
Alpe Caneggio|9.0594|46.1433
Alpe Cottino|9.0842|46.0879
Alpe Döisgia|8.9807|46.4506
Alpe Morisciöi|8.7143|46.2797
Alpe Spluga|8.679|46.3151
Alpe Zot|8.7242|46.1664
Alpe d'Orino|8.9329|46.1971
Alpe di Corgella|9.0267|46.1416
Alpe di Sassello|8.913|46.2079
Altanca|8.681|46.5243
Altirolo|8.8623|46.4076
Anvéuda|8.9008|46.5408
Anzano|9.0401|46.4346
Anzonico|8.8621|46.4315
Aquino|8.8273|46.2637
Arasio|8.9099|45.9778
Arbi|9.0448|46.4404
Arla|9.0151|46.074
Arnáu|8.5147|46.2722
Artore|9.034|46.1917
Auressio|8.6837|46.2015
Badolèd|8.681|46.2508
Balbio|9.0239|45.8422
Balzara|8.4836|46.2791
Banco|8.8437|46.0105
Barchi di Colla|9.0567|46.1004
Bardüghèe|8.8724|46.2381
Barico|8.8442|45.9858
Baréta|8.992|45.9475
Bavei|8.9492|46.4001
Bedrina|8.5839|46.5271
Beredino|8.828|46.0047
Beride|8.8344|46.0011
Berzona|8.6764|46.2884
Berzona|8.6629|46.2042
Bettagno|8.9729|46.0817
Biborgo|9.0536|46.3764
Biccherolo|8.6057|46.205
Bidesco|8.9223|46.3827
Bidrè|8.9191|46.3874
Bigogno|8.9156|45.9758
Bigorio|8.9582|46.0705
Biogno|8.842|45.9972
Bisio|9.0106|45.8429
Biètt|8.6051|46.3266
Bombinasco|8.8322|46.0138
Bonzaglio|8.8107|46.0033
Bordei|8.6464|46.1481
Borgnone|8.6166|46.1596
Borisio|8.9975|46.0851
Boscero|8.9464|46.4423
Boscherina|8.9697|45.8474
Boschetto|8.6054|46.3058
Brei|8.8278|46.0116
Bresciàdiga|8.8229|46.2131
Broglio|8.661|46.3775
Bruciata|8.8232|45.9935
Brugnasco|8.6534|46.5229
Brusata|8.9633|45.8421
Bruzella|9.0362|45.8815
Busada|8.8399|46.2092
Buseno|8.816|45.9953
Büèe|8.8381|46.1035
Ca Bianche|8.7221|46.1662
Ca di Giunzi|8.543|46.3083
Cabbio|9.0462|45.8981
Cadepiano|8.9177|45.9624
Caissighera|9.0367|46.4358
Cala|8.8084|46.4178
Calgiano|8.7739|46.1127
Calnegia|8.513|46.3559
Calonico|8.8416|46.4507
Calpiogna|8.805|46.487
Camasciora|9.034|45.917
Camblee|8.6561|46.4238
Campagnore|8.9022|45.9584
Campello|8.8188|46.487
Camperio|8.9064|46.5242
Campestro|8.9715|46.0711
Campiòi|8.7209|46.2132
Campo|8.6829|46.2211
Campora|9.024|45.8739
Campra|8.8773|46.52
Canedo|8.9555|46.121
Canova|8.9651|45.8524
Cantine Di Gandria|9.0171|45.998
Canè|9.0086|46.4177
Canöva|8.9872|45.9504
Capanna Mognone|8.949|46.1972
Capidogno|8.9215|46.1154
Caprino|8.9792|45.9836
Carena|9.0864|46.1684
Carusio|9.014|46.0824
Carì|8.8212|46.4933
Cascine|8.9825|46.4375
Casenzano|8.8032|46.1285
Casima|9.0368|45.8907
Casoro|8.907|45.9524
Casserio|8.936|46.4403
Cassina d'Agno|8.8931|45.9913
Cassinela|8.9689|46.1012
Cassinone|8.7971|46.0046
Castel|8.6627|46.256
Castel di Sotto|8.9883|45.8436
Castello|8.8139|45.9959
Castelrotto|8.8374|45.9925
Catto|8.735|46.5038
Cavagnago|8.8817|46.4133
Cerentino|8.5467|46.3055
Cernesio|8.9192|45.9562
Ces|8.823|46.438
Chiazza|8.718|46.2263
Chievrèi|9.04|46.38
Chioso|8.8081|45.9953
Ciavasch|9.0156|46.429
Cicogna|8.6757|46.2531
Cimadera|9.0464|46.079
Cimalmotto|8.4896|46.2837
Ciona|8.9401|45.9667
Ciovàsc|9.0278|46.0638
Cioásc|9.0287|46.0637
Civ|8.6945|46.2645
Ciòss Prato|8.4834|46.4911
Ciòssa|8.6927|46.2627
Coglio|8.6843|46.2684
Collinasca|8.5537|46.3054
Collo|8.6691|46.2492
Collo|8.7442|46.2759
Colombaio|8.9342|45.9384
Colombera|8.959|45.852
Colètt|8.7317|46.2376
Comprovasco|8.938|46.4551
Condra|8.9542|46.0806
Conzanengo|8.9425|46.3735
Corbazzói|8.6961|46.2726
Corbella|8.5816|46.2049
Corecco|8.9405|46.3714
Corgell|8.6514|46.4166
Corsopra|8.5406|46.3069
Cortaccio|8.6808|46.1128
Cortascel|8.6805|46.2493
Corte|8.7436|46.2509
Corte Inferiore|9.0416|46.148
Corte Nuovo|8.8522|46.3056
Corte di Mezzo|9.0507|46.1481
Corte di Sopra|8.4685|46.2609
Corte di Sopra|8.8699|46.2036
Corteglia|8.9958|45.8615
Corticiasca|9.0183|46.0876
Cortignelli|8.6228|46.4114
Corzoneso|8.9336|46.4465
Costa|8.8429|46.259
Costa|8.8371|46.1861
Costa Albora|9.0668|46.1582
Costa Piana|8.8647|46.2222
Costa dal Lung|8.7456|46.2618
Costa sopra Intragna|8.6869|46.1764
Coste|8.6253|46.1738
Cozzera|8.9431|46.5695
Cozzo|9.0628|46.0967
Cragno|9.0059|45.895
Credirolo|8.6973|46.1068
Cregua|8.9828|46.4418
Cremaso|8.6851|46.1813
Crocivaglio|8.8064|45.9921
Crodolo|8.7193|46.1332
Crosetto|8.8573|46.1437
Cualguagn|8.9971|46.4189
Cumiasca|8.9262|46.449
Cumpiètt|8.9598|46.5421
Cureggia|8.9839|46.021
Curogna|8.9055|46.1848
Curona|8.6969|46.2574
Curtina|9.0243|46.0817
Cusiè|9.0408|46.4506
Córt dal Pèzz|8.51|46.2674
Dandrio|9.0536|46.4398
Dangio|8.9535|46.4945
Daro|9.0318|46.1947
Deggio|8.7133|46.5146
Devoggio|8.9816|45.9479
Diganengo|8.9328|46.3788
Dirinella|8.7571|46.1045
Dolèd|8.7058|46.228
Dongio|8.9518|46.4406
Doro|8.8205|46.4251
Drossa|8.9635|46.1163
Dunzio|8.7335|46.208
Dàigra|8.9401|46.5784
Dègro|8.9966|46.4219
Dötra|8.8795|46.5317
Düné|8.9817|46.4342
Erbagni|8.7999|46.0113
Faed di Dentro|8.6253|46.2845
Faedo|8.5428|46.3879
Faedo|8.6396|46.1708
Faidalo|8.8929|46.376
Fararenca|8.8931|46.4176
Figgione|8.8211|46.4784
Figino|8.906|45.9501
Fontana|8.5606|46.5184
Fontana|8.6971|46.2677
Fontana|9.0473|46.3792
Fontanedo|8.9144|46.1794
Fontanella|9.0285|45.8469
Fontanellata|8.5417|46.3858
Fontané|9.054|46.4496
Fontöbia|8.8598|46.2079
Fopa|8.8931|46.4586
Fopiána|8.8834|46.2051
Foppa|9.0396|46.4548
Forbetta|8.8285|46.322
Fordigia|8.8342|46.21
Fornasette|8.7898|45.9922
Foroglio|8.5474|46.3739
Fosano|8.8437|46.1389
Fossèi|8.8381|46.2131
Frasned|8.6765|46.2481
Freggio|8.7629|46.4955
Frèscen|8.8443|46.2017
Fàed|8.8111|46.2151
Gadero|8.7053|46.1245
Gaggio|8.7085|46.2278
Gana-Berzona|8.8778|46.2044
Garaverio|8.9226|45.9593
Garmagnùnach|9.0312|46.4353
Garnéi|8.8374|46.4083
Garzèd di Dentro|8.7177|46.2105
Garéi|9.0175|46.4276
Genestraio|8.8007|45.9933
Ghiariva|8.8949|46.478
Ghiera|8.9019|45.9755
Ghirone|8.9448|46.5602
Ghitello|9.0117|45.8493
Ghiüla|8.7292|46.2053
Giof|8.6567|46.5112
Giovaa|8.7252|46.253
Gola di Lago|8.9656|46.1026
Golasecca|8.8939|46.1967
Gorla|9.0048|45.8561
Gribbio|8.808|46.4544
Gromo|9.0018|46.083
Grumo|8.8448|46.4188
Grumo|8.9445|46.4806
Guasti|8.8852|45.9893
Gélt|8.4553|46.2578
Harcè|9.0021|46.4156
I Pièid|8.7224|46.2388
I Rünch|8.7264|46.2383
I Travèrs|8.7033|46.2624
In Adèva|8.7628|46.2673
In Amanzói|8.7193|46.2477
In Bagnadüü|8.6981|46.2428
In Baldígn|8.6872|46.201
In Canaa|8.7267|46.2664
In Canaa d Zótt|8.7273|46.2646
In Cortásca|8.6998|46.1729
In Crüpp|8.7182|46.2404
In Maiásc'|8.7321|46.2673
In Monc’asc’|8.7045|46.2641
In Moranzöö|8.7248|46.2486
In Parc'ürói|8.6979|46.2585
In Pianéi|8.7211|46.2413
In Pisciòla|8.727|46.2675
In Poèe|8.7457|46.2686
In Rinsg Garzöö|8.7255|46.2617
In Sasc’álp|8.7212|46.2457
In Scimonsásc|8.7173|46.2461
In Scirésgia|8.7189|46.2489
In Sommai’asc’|8.7395|46.2707
In Trièpp|8.731|46.2761
Indi i C’ignöi|8.7331|46.2643
Int in Cèir|8.7199|46.2644
Int in Giovásc'a|8.7004|46.2604
Iseo|8.8818|46.0045
L'erta|8.6695|46.2638
L'Ör Barèd|8.6789|46.2459
La Cor’ona|8.6999|46.2622
La Costa|8.8261|46.0078
La Dóva|8.7144|46.2574
La Fracorèla|8.7159|46.2485
La Piánc'a|8.7549|46.2753
La Sèla|8.7354|46.2705
Lanera|8.8247|46
Largario|8.9409|46.4945
Lasciano|8.9635|46.0844
Lasàgn|9.0129|46.2127
Lattecaldo|9.0295|45.8616
Lelgio|8.9708|46.085
Lembro|8.9949|45.9452
Lenaccio|8.9855|45.9171
Lignasca|8.8661|46.2049
Ligünc|8.5713|46.2081
Lionza|8.6185|46.1638
Lisone|8.8875|46.0219
Lisora|8.8245|45.9921
Lod|8.875|46.0428
Loderio|8.9727|46.3838
Lopagno|8.9776|46.0685
Lorentino|8.8041|46.3231
Lottigna|8.9435|46.4699
Loverciano|9.0019|45.8632
Luera|8.965|46.0999
Lugaggia|8.9729|46.0624
Lupo|8.9944|46.0756
Lurengo|8.7374|46.506
Lusanico|9.0178|46.2057
Lègri|8.972|46.2999
Lòbia|8.7226|46.2151
Löita|8.8412|46.4098
Madrano|8.6287|46.5267
Magliasina|8.8767|45.9813
Magnèll|8.449|46.2854
Malpensata|9.0447|46.0878
Malún|8.6535|46.2933
Marn|9.0051|46.2103
Marogno|8.965|46.4325
Marolta|8.9202|46.4784
Mascengo|8.7528|46.4819
Mattarella|8.6827|46.1098
Mazer|8.8438|46.3081
Medeglia|8.9693|46.1154
Medoscio|8.9034|46.1818
Melera|9.081|46.1704
Melirolo|9.0737|46.1735
Menzonio|8.6402|46.3605
Miluno|8.7139|46.1904
Molare|8.8303|46.4864
Molinazzo|8.8204|45.9891
Molino|9.0349|46.0825
Monastero di Santa Maria|9.0365|46.2572
Moncrin|9.0235|46.2756
Mondada|8.7128|46.1933
Moneto|8.6208|46.1503
Monte|8.618|46.3353
Monte|8.6631|46.1533
Monte|9.0274|45.8815
Monte Angone|8.8635|46.4437
Monte Caurì|9.0094|46.2895
Monte Rorasc|9.0087|46.2933
Monte della Chià|8.5766|46.2325
Monte della Spina|8.6657|46.2557
Monte di Comino|8.6453|46.1775
Monti Bared|8.8895|46.1982
Monti Buiè|8.8942|46.0801
Monti Idacca|8.8422|46.1025
Monti Metri|8.8633|46.1942
Monti Moneda|9.0702|46.1622
Monti Motti|8.8687|46.1965
Monti Tampori|9.0086|46.2122
Monti dei Nobili|8.9786|46.0889
Monti del Cassinello|8.9685|46.1446
Monti di Caviano|8.7706|46.1004
Monti di Cortói|8.8436|46.2152
Monti di Ditto|8.8891|46.1875
Monti di Gerra|8.801|46.1175
Monti di Gòrda|8.9094|46.4989
Monti di Piazzogna|8.8303|46.1288
Monti di Sant'Abbondio|8.7866|46.1098
Monti di Torricella|8.9074|46.0689
Monti di Vairano|8.8197|46.1255
Monzello|8.955|46.3502
Moriscio|8.8659|45.993
Mornera|8.9821|46.2085
Mosogno Sotto|8.636|46.1978
Mott|8.4983|46.4949
Motta|8.8109|46.2751
Motto (Blenio)|8.971|46.4286
Muggio|9.0427|45.9032
Mugnèe d'Zora|8.6726|46.2529
Mugnèe d'Zott|8.6735|46.256
Mun|8.8353|46.4078
Muncréch|8.9999|46.407
Muriccio|8.695|46.2701
Mèdra|9.0497|46.431
Mött|8.7231|46.2166
Nagairom|8.6642|46.2615
Nante|8.6187|46.5187
Navone|8.9611|46.415
Nerocco|8.8371|46.0131
Nivo|8.8438|46.4362
Noranco|8.9273|45.9841
Obino|9.0115|45.8642
Odogno|8.9706|46.0826
Oggio|8.987|46.0721
Olina|8.8289|46.4284
Orgnana|8.8625|46.1452
Orino|8.9818|46.4107
Orlozzoni|8.6851|46.2476
Orsino|8.8574|46.4052
Osnaga|9.0348|46.0845
Ossasco|8.5389|46.5127
Oviga|8.8346|46.2599
Pambio|8.9345|45.9883
Panadicch|9.0361|46.4326
Parnasco|8.905|46.3951
Parone|8.9804|45.9662
Paudo|9.038|46.1728
Pauzella|8.9698|45.8332
Persico|8.8078|45.9945
Pescia|8.9269|45.9434
Pezze|8.8329|46.0988
Pezzolo|8.9676|46.0773
Pian Segno|8.8417|46.5328
Pianchéra|8.9326|46.5585
Piandera Paese|9.0392|46.0825
Pianel|8.6719|46.258
Pianelli di Sotto|8.4816|46.2794
Pianezza|8.9523|46.4134
Piano|8.6074|46.2073
Piano Bruciato|8.6932|46.2743
Piano di Peccia|8.6078|46.4142
Pianrestello|8.9216|46.1801
Piantürin|8.9686|46.1416
Pianèzz|8.695|46.2607
Pianèzza|8.8942|46.4722
Piazzora|8.9699|46.3657
Piemantíu|8.4757|46.2587
Pila|8.6912|46.1788
Pinaderio|8.949|46.5154
Pirla|8.8115|45.9931
Pizzamiglio|9.0384|45.8444
Pié del Sasso|8.8876|46.4688
Pobbia|8.9973|45.8409
Ponte Brolla|8.7536|46.1866
Ponte Cremenaga|8.8089|45.9908
Pontegana|9.0152|45.8427
Pontirone|9.0206|46.3818
Pontironetto / Sant'Anna|8.9928|46.3888
Ponto Aquilesco|8.9469|46.5118
Pontéi|8.9953|46.4125
Posse|8.8438|46.2528
Pozzo|8.9392|46.4492
Pozzo|8.9443|46.3982
Prada|8.8959|46.0485
Prada di Cima|8.7213|46.2071
Prada di Fondo|8.7215|46.2061
Praossìgn|8.7235|46.2138
Prato Leventina|8.7563|46.4826
Prella|8.9538|45.8448
Premestì|8.9707|46.4451
Prezion|8.8344|45.9896
Promesciallo|8.8856|46.467
Prosito|8.9848|46.2805
Prümé|8.8821|46.0141
Pugerna|8.9791|45.9783
Puntìd|8.5426|46.3696
Purasca Superiore|8.8504|45.9804
Puscedo|8.9399|46.4187
Quartéra|8.8719|46.205
Ramello|8.8206|45.992
Rampeda|8.9695|46.3853
Rancina|8.8034|45.9952
Rancone|8.8446|46.2571
Ranzo|8.7717|46.1135
Rasa|8.6551|46.1559
Renera|8.897|46.0136
Ressiga|8.8172|45.9908
Rii|8.8396|46.1048
Rima|8.6563|46.3854
Rima di Prato|8.6551|46.39
Rinsc|8.6421|46.3016
Risciana|8.9247|45.9924
Robasacco|8.9437|46.1426
Roccabella|8.9446|46.4452
Roggiana|9.0419|45.8474
Roncaccio|8.7975|45.9936
Roncapiano|9.0327|45.9149
Roncato|8.9653|45.9543
Ronch di Bor|8.7329|46.2355
Ronchini|8.7299|46.2335
Ronchét|8.8076|45.9925
Ronco|8.4996|46.5001
Ronco|8.6967|46.5198
Ronco|8.7902|46.1235
Ronco|8.8321|45.9938
Ronco|8.9787|46.4357
Ronco|8.9831|45.9092
Ronco Regina|8.8516|45.9727
Roncone|8.9009|45.9623
Rongie|8.9784|46.4161
Ronzano|8.8975|46.4022
Rosone|9.0157|46.0675
Rossura|8.8253|46.4757
Rovedera|8.7995|45.996
Roveredo|8.9845|46.0739
Sabbione|8.5662|46.367
Sacco|8.8608|46.4032
Sagmè|8.706|46.2715
Sala|8.9742|46.0188
Salmina|8.6765|46.1677
Sambugaro|8.8376|46.262
San Bernardo|8.792|46.1868
San Carlo|8.6171|46.4111
San Carlo|8.6911|46.3917
San Defendente|8.9655|46.1843
San Giorgio|9.02|45.8482
San Martino|8.7216|46.5109
San Simone|9.0318|45.8445
San Vitale|8.9827|45.9629
Sant'Abbondio|8.773|46.11
Sant'Antonio|8.6048|46.419
Santa Margherita|8.9329|45.8393
Sascel|8.7144|46.2217
Sass da Grüm|8.8127|46.1271
Sassalto|8.6568|46.1677
Sassalto|8.6615|46.2669
Sassello bianco|8.6634|46.2691
Saureè|8.6235|46.1689
Scaiano|8.761|46.103
Scairolo|8.9245|45.9766
Scaradra|8.9413|46.4455
Scesa|8.8803|46.2007
Scinghiöra|8.6307|46.3634
Sciresa|9.036|46.3811
Scisa|8.8971|46.0166
Scudellate|9.0396|45.9217
Scíma du Bòsc'|8.5916|46.5354
Segno|8.8778|46.4186
Selva|8.4956|46.4948
Semolcina|8.9198|45.9712
Serpiano|8.9287|45.9117
Seseglio|8.9999|45.8272
Sfii|8.4796|46.2611
Sinda|8.6487|46.3014
Sira|8.8176|46.1924
Solada d'Zora|8.6688|46.266
Solada d'Zott|8.6732|46.2675
Solgone|9.005|46.3919
Somazzo|8.9914|46.0776
Somazzo|8.9924|45.8778
Sommascona|8.9169|46.5289
Somprei|8.7774|46.5075
Sonlerto|8.5377|46.3945
Sorencino|8.9246|46.1125
Soresina|8.9176|46.1203
Sotto Prato|8.8343|46.202
Spign|8.6943|46.2686
Stabio|8.9733|46.4375
Stallaccia|8.9392|46.4515
Stremadone|8.8839|45.9651
Surda|8.8964|46.4876
Sureggio|8.9708|46.0497
Suvino|8.8036|46.0046
Sèlna|8.6769|46.1759
Tarnolgio|8.7993|46.4994
Tasbo|8.957|46.3935
Tasmèi|8.7002|46.2674
Tengia|8.8305|46.4706
Termine|8.7914|45.9994
Terra Vecchia|8.656|46.1517
Terra di Fuori|8.7182|46.2274
Tiradelza|8.8038|45.9961
Toma|8.9346|46.4981
Torraccia|8.9044|45.9565
Torraccia|8.9947|45.8419
Torrazza|8.8705|45.9644
Travorno Maggiore|9.0514|46.1253
Treggia|8.9894|46.0756
Tropign|8.8539|46.2112
Törn|8.6878|46.25
Uggine|9.0605|45.893
Usc|8.9041|46.4064
Vaglio|8.9566|46.0609
Valle|8.6235|46.5289
Valle|8.6779|46.5291
Vallera|9.0453|45.8913
Valècc|8.7124|46.2268
Varenzo|8.7249|46.5027
Vedlà|8.6669|46.3871
Veglia|8.6341|46.4112
Vello|8.8772|46.0309
Verdasio|8.6363|46.1649
Verzuolo|8.8408|46.2605
Vigana|8.9971|46.1555
Vigera|8.7198|46.1644
Vigera|8.7724|46.4967
Viglio|8.9185|45.9918
Vignino|8.9193|45.9677
Villa|8.7484|46.2259
Villa|8.9919|45.8565
Villa Bedretto|8.5244|46.5102
Vira|8.922|46.0971
Visletto|8.611|46.3084
Visnov|8.9625|46.3858
Vocaglia|8.5897|46.2049
Vosa|8.6891|46.1878
Zalto|8.9708|46.1023
Zott|8.5683|46.2331
Zòi|8.6968|46.2638
i Cassínn di Cárli|9.014|46.3217
Biel/Bienne|7.2439|47.1402
Genève|6.1466|46.2018
Lausanne|6.6327|46.5218
Luzern|8.3058|47.0521
St. Gallen|9.3762|47.4256
Winterthur|8.7292|47.4992
Aarau|8.0444|47.3927
Adliswil|8.5249|47.3118
Aesch BL|7.598|47.4683
Affoltern am Albis|8.4521|47.2782
Aigle|6.9689|46.3179
Allschwil|7.5366|47.5511
Altdorf UR|8.6414|46.8821
Altstätten SG|9.5414|47.3782
Amriswil|9.2981|47.55
Appenzell|9.4099|47.33
Arbon|9.4304|47.5149
Arth|8.5239|47.0645
Baar|8.5254|47.1952
Baden|8.3087|47.4737
Bassersdorf|8.6299|47.4436
Belp|7.4984|46.8898
Bernex|6.0722|46.1747
Binningen|7.5701|47.5366
Birsfelden|7.6305|47.5542
Bremgarten AG|8.3424|47.3514
Brig|7.988|46.3163
Brugg|8.2085|47.4825
Buchs SG|9.4764|47.1628
Bulle|7.0581|46.6191
Burgdorf|7.6237|47.0571
Bussigny|6.5537|46.5512
Bülach|8.5407|47.5172
Carouge|6.1397|46.1847
Cham|8.4611|47.1824
Chur|9.5265|46.8547
Chêne-Bougeries|6.1854|46.1963
Crissier|6.5772|46.5539
Davos|9.8237|46.7962
Delémont|7.3544|47.3616
Diessenhofen|8.7492|47.6887
Dietikon|8.4031|47.4051
Dübendorf|8.6186|47.397
Ebikon|8.3385|47.0812
Ecublens VD|6.5621|46.5258
Effretikon|8.687|47.4283
Einsiedeln|8.75|47.1286
Emmen|8.2839|47.0752
Frauenfeld|8.8964|47.5562
Fribourg|7.1613|46.8056
Gland|6.2655|46.424
Glarus|9.0674|47.0422
Glattbrugg|8.5648|47.4326
Goldau|8.5508|47.0512
Gossau SG|9.2494|47.4156
Gossau ZH|8.7602|47.306
Grenchen|7.3967|47.1911
Herisau|9.2788|47.3855
Horgen|8.5977|47.2607
Horw|8.3108|47.0185
Ilanz|9.2034|46.773
Illnau|8.7255|47.4088
Interlaken|7.8585|46.6855
Ittigen|7.4815|46.9791
Jona|8.8376|47.23
Kloten|8.5862|47.4525
Kreuzlingen|9.1726|47.6464
Kriens|8.2808|47.0342
Köniz|7.4131|46.9222
Küsnacht ZH|8.5831|47.3176
Küssnacht am Rigi|8.4386|47.0839
La Chaux-de-Fonds|6.8326|47.1031
La Tour-de-Peilz|6.8569|46.4538
Lancy|6.1201|46.1843
Langenthal|7.7888|47.2116
Laufenburg|8.0602|47.5605
Le Grand-Saconnex|6.1266|46.2363
Le Locle|6.7454|47.0556
Lenzburg|8.1822|47.3873
Liestal|7.7348|47.484
Lutry|6.6868|46.5033
Lyss|7.3053|47.0721
Martigny|7.0727|46.1031
Meilen|8.6412|47.2704
Meyrin|6.0712|46.2283
Monthey|6.9478|46.2528
Montreux|6.913|46.4311
Morges|6.4983|46.5093
Moutier|7.3704|47.2796
Muri bei Bern|7.4871|46.929
Murten|7.1164|46.9289
Muttenz|7.6477|47.5251
Männedorf|8.6918|47.2532
Möhlin|7.8431|47.561
Münchenstein|7.6174|47.5188
Münsingen|7.5632|46.874
Neuchâtel|6.9293|46.9896
Neuhausen am Rheinfall|8.6197|47.6812
Nyon|6.2403|46.3821
Oberwil BL|7.5528|47.5137
Oftringen|7.921|47.3127
Olten|7.9038|47.3497
Onex|6.1008|46.1838
Opfikon|8.578|47.4323
Ostermundigen|7.4911|46.9583
Payerne|6.9391|46.8208
Pfäffikon SZ|8.7781|47.2003
Plan-les-Ouates|6.1179|46.1683
Porrentruy|7.0761|47.4171
Pratteln|7.6945|47.5192
Prilly|6.6056|46.5346
Pully|6.6617|46.5098
Rapperswil|8.8164|47.2267
Regensdorf|8.4681|47.4318
Reinach BL|7.5911|47.4935
Renens VD|6.5928|46.5349
Rheinfelden|7.7923|47.5544
Richterswil|8.7017|47.2091
Riehen|7.648|47.5817
Romanshorn|9.3776|47.5654
Rorschach|9.4914|47.478
Rotkreuz|8.4313|47.1408
Rüti ZH|8.8527|47.2579
Sarnen|8.2461|46.8957
Schaffhausen|8.6345|47.696
Schlieren|8.4445|47.3965
Schwyz|8.6536|47.0212
Sierre|7.5323|46.2922
Sion|7.3589|46.2312
Solothurn|7.5384|47.2081
Spiez|7.6775|46.692
Spreitenbach|8.364|47.4182
St. Moritz|9.8392|46.4979
Stans|8.3661|46.9571
Steffisburg|7.6354|46.7775
Steinhausen|8.486|47.1975
Stäfa|8.7349|47.2413
Suhr|8.0795|47.3732
Sursee|8.1068|47.1725
Thalwil|8.5636|47.2944
Therwil|7.5575|47.4993
Thun|7.6281|46.7583
Thusis|9.4391|46.6972
Thônex|6.1984|46.1884
Urdorf|8.4259|47.3847
Uster|8.7179|47.3512
Uzwil|9.1333|47.4371
Vernier|6.0816|46.2132
Versoix|6.169|46.2773
Vevey|6.8419|46.4603
Villars-sur-Glâne|7.1162|46.7913
Visp|7.8812|46.2913
Volketswil|8.6905|47.3899
Wald ZH|8.9132|47.2741
Wallisellen|8.592|47.4166
Weinfelden|9.1098|47.5669
Wettingen|8.3266|47.4658
Wetzikon ZH|8.7981|47.3227
Wil SG|9.0415|47.4653
Wittenbach|9.382|47.4624
Wohlen|8.2787|47.3505
Worb|7.5646|46.9309
Wädenswil|8.6701|47.2279
Yverdon-les-Bains|6.6409|46.7786
Zermatt|7.7493|46.0212
Zofingen|7.9458|47.2885
Zollikofen|7.4577|46.9959
Zollikon|8.5756|47.338
Zug|8.5174|47.168
Aadorf|8.903|47.4916
Aarberg|7.2753|47.0443
Aarburg|7.8993|47.3206
Aarwangen|7.7702|47.2391
Abländschen|7.2921|46.5786
Abtwil AG|8.3547|47.1745
Abtwil SG|9.321|47.4225
Aclens|6.5108|46.568
Adelboden|7.5588|46.4927
Adetswil|8.8435|47.3396
Adligenswil|8.3682|47.0705
Adlikon b. Andelfingen|8.6913|47.5825
Adlikon b. Regensdorf|8.4659|47.4461
Aedermannsdorf|7.6101|47.3055
Aefligen|7.5572|47.0947
Aegerten|7.2885|47.1202
Aekenmatt|7.3641|46.859
Aesch|8.6558|47.3283
Aesch (Neftenbach)|8.6795|47.5413
Aesch LU|8.2407|47.257
Aesch ZH|8.4399|47.3373
Aeschau|7.763|46.9086
Aeschi|7.6619|47.1804
Aeschi bei Spiez|7.6965|46.6584
Aeschlen bei Oberdiessbach|7.6427|46.8365
Aetigkofen|7.4659|47.1252
Aetingen|7.5056|47.1321
Aeugst am Albis|8.4863|47.268
Affeier|9.1196|46.7566
Affeltrangen|9.0319|47.5266
Affoltern im Emmental|7.7342|47.0654
Agarn|7.6653|46.2967
Agiez|6.5081|46.7199
Aire-la-Ville|6.0429|46.1906
Alberswil|8.0014|47.1506
Albeuve|7.0567|46.5174
Albinen|7.6337|46.3406
Albligen|7.3181|46.8514
Alchenflüh|7.5776|47.0837
Alchenstorf|7.6388|47.1243
Alfermée|7.2017|47.1188
Algetshausen|9.1075|47.4472
Allaman|6.3962|46.4708
Alle|7.1291|47.4258
Allens|6.51|46.6001
Allenwinden|8.5559|47.1642
Allmendingen b. Bern|7.524|46.9137
Almens|9.4564|46.7376
Alosen|8.6341|47.1401
Alpnach Dorf|8.2737|46.9412
Alpthal|8.7139|47.0735
Alt St. Johann|9.284|47.1941
Altbüron|7.8826|47.1816
Altdorf SH|8.6593|47.7842
Alten|8.6471|47.5991
Altendorf|8.8295|47.1916
Altenrhein|9.5541|47.4904
Alterswil FR|7.2604|46.7952
Alterswilen|9.1541|47.6099
Althäusern|8.3594|47.2947
Altikon|8.7808|47.5734
Altishofen|7.9612|47.2009
Altnau|9.2607|47.6124
Altwis|8.2516|47.2385
Alvaneu Bad|9.6465|46.6683
Alvaneu Dorf|9.647|46.6787
Alvaschein|9.5503|46.6751
Amden|9.1411|47.1496
Amlikon|9.0565|47.5694
Ammerswil|8.2061|47.3706
Amsoldingen|7.5815|46.7281
Amsteg|8.6703|46.7711
Andeer|9.427|46.6023
Andelfingen|8.6794|47.5953
Andermatt|8.5948|46.6341
Andiast|9.1142|46.785
Andwil SG|9.272|47.4385
Andwil TG|9.2178|47.5655
Anglikon|8.2633|47.3641
Anières|6.2238|46.2761
Antagnes|7.0129|46.2768
Anwil|7.9425|47.4527
Anzère|7.3989|46.2971
Appenzell Meistersrüte|9.4298|47.3461
Aproz|7.3123|46.2057
Aran|6.7102|46.498
Araschgen|9.5411|46.8372
Arbach|8.5299|47.1751
Arbaz|7.3835|46.2733
Arboldswil|7.717|47.4159
Arch|7.4291|47.1671
Arconciel|7.1228|46.746
Ardez|10.2012|46.7745
Ardon|7.2576|46.2105
Arezen|9.3382|46.7816
Arisdorf|7.7655|47.5124
Aristau|8.3648|47.2869
Arlesheim|7.6202|47.4931
Arnegg|9.2561|47.4434
Arnex-sur-Nyon|6.1914|46.376
Arnex-sur-Orbe|6.5188|46.6942
Arni AG|8.4201|47.3192
Arni BE|7.6655|46.9347
Arolla|7.4811|46.026
Arosa|9.6781|46.7797
Arveyes|7.0618|46.2906
Arvigo|9.114|46.3019
Arzier-Le Muids|6.208|46.46
Ascharina|9.8105|46.9604
Asp|8.0498|47.4443
Assens|6.6226|46.6128
Asuel|7.2093|47.3978
Attalens|6.849|46.5111
Attelwil|8.0433|47.2593
Attinghausen|8.6288|46.8617
Attiswil|7.6133|47.2492
Au|8.6434|47.2451
Au SG|9.6365|47.4332
Aubonne|6.3916|46.4953
Auboranges|6.805|46.5825
Auenstein|8.137|47.4168
Augst BL|7.7206|47.5338
Aumont|6.8498|46.7995
Auslikon|8.8064|47.3447
Ausserberg|7.8526|46.3153
Ausserferrera|9.4394|46.5569
Ausserpraden|9.5748|46.8256
Auswil|7.8341|47.1323
Autafond|7.0773|46.8133
Autigny|7.0201|46.737
Auvernier|6.8786|46.9764
Auw|8.3649|47.2117
Aven|7.2712|46.2363
Avenches|7.0409|46.8796
Avry-devant-Pont|7.0858|46.6864
Avry-sur-Matran|7.0709|46.7877
Avully|6.0014|46.1695
Avusy|5.9948|46.1517
Axalp|8.0366|46.7199
Ayer|7.6033|46.1788
Azmoos|9.4755|47.0809
Bachenbülach|8.5473|47.5047
Bachs|8.4397|47.5254
Bad Ragaz|9.5016|47.0025
Bad Zurzach|8.2941|47.5867
Baldegg|8.2814|47.1855
Baldingen|8.3136|47.5547
Balgach|9.6063|47.4069
Ballaigues|6.4132|46.7305
Ballens|6.3751|46.5543
Ballmoos|7.4727|47.0406
Ballwil|8.3186|47.1522
Balm|8.1661|46.7263
Balm b. Günsberg|7.558|47.2526
Balsthal|7.6948|47.314
Baltenswil|8.641|47.4316
Balterswil|8.9365|47.4522
Baltschieder|7.8647|46.3079
Bangerten|7.4489|47.0557
Bannwil|7.7366|47.2385
Barberêche|7.1591|46.8568
Bardonnex|6.1051|46.1499
Bargen|8.6102|47.7918
Bargen BE|7.263|47.0384
Barzheim|8.7216|47.7603
Basadingen|8.745|47.669
Basse-Nendaz|7.3121|46.1926
Bassecourt|7.2441|47.3371
Bassins|6.2317|46.4641
Bauen|8.5796|46.9353
Baulmes|6.5212|46.7904
Bauma|8.8793|47.3678
Bavois|6.5651|46.6853
Bazenheid|9.0684|47.4106
Beatenberg|7.7833|46.6933
Beckenried|8.4745|46.9664
Beggingen|8.5364|47.7667
Begnins|6.2493|46.4411
Beinwil|8.3423|47.2302
Beinwil SO|7.5792|47.3608
Beinwil am See|8.2027|47.2664
Belalp|7.9725|46.3714
Belfaux|7.1069|46.8216
Bellach|7.4983|47.2134
Bellelay|7.1668|47.2632
Bellerive VD|7.0232|46.9238
Bellevue|6.1544|46.255
Bellikon|8.3461|47.39
Bellmund|7.2468|47.1071
Bellwald|8.16|46.4237
Belmont-sur-Lausanne|6.68|46.5201
Belmont-sur-Yverdon|6.6242|46.7455
Belpberg|7.5221|46.8668
Belprahon|7.406|47.2828
Benglen|8.6362|47.3597
Benken SG|9.004|47.1973
Benken ZH|8.6538|47.6538
Bennau|8.7288|47.1479
Bennwil|7.7802|47.4041
Benzenschwil|8.364|47.248
Bercher|6.709|46.692
Berg|8.7327|47.5637
Berg SG|9.4067|47.4866
Berg TG|9.1682|47.5795
Berg am Irchel|8.5959|47.568
Bergdietikon|8.3865|47.3898
Bergün/Bravuogn|9.7453|46.629
Berikon|8.3701|47.3528
Beringen|8.5734|47.6976
Berken|7.7095|47.2271
Berlens|6.9529|46.6932
Berlincourt|7.2224|47.3277
Berlingen|9.0179|47.6743
Berneck|9.6102|47.4249
Bernhardzell|9.3368|47.4719
Berolle|6.3373|46.5584
Beromünster|8.1925|47.2076
Berschis|9.3464|47.106
Bertschikon|8.8139|47.5263
Bertschikon (Gossau ZH)|8.7577|47.3206
Besenbüren|8.3439|47.3123
Betlis|9.1465|47.1352
Betschwanden|9.0275|46.9464
Betten|8.0692|46.3764
Bettenhausen|7.7105|47.1734
Bettens|6.5771|46.6276
Bettingen|7.664|47.5714
Bettlach|7.4254|47.2017
Bettmeralp|8.0628|46.3906
Bettwiesen|9.0258|47.4974
Bettwil|8.2651|47.2903
Beurnevésin|7.1363|47.4925
Bevaix|6.8146|46.9303
Bever|9.8891|46.5518
Bex|7.0124|46.2514
Biberen|7.2129|46.9406
Biberist|7.5626|47.1811
Bibern|7.4547|47.1455
Bibern SH|8.677|47.7732
Biberstein|8.0821|47.4141
Bichelsee|8.9239|47.4483
Bichwil|9.137|47.4205
Biel|8.2166|46.4559
Biel-Benken BL|7.521|47.5068
Biembach im Emmental|7.625|47.002
Biessenhofen|9.2588|47.5457
Biezwil|7.4171|47.1143
Bigenthal|7.625|46.9669
Biglen|7.6279|46.9263
Billens|6.8976|46.6903
Bilten|9.0222|47.1501
Binn|8.1884|46.3656
Binz|8.6268|47.3573
Bioley-Magnoux|6.7108|46.7256
Bioley-Orjulaz|6.5984|46.6211
Birchwil|8.6349|47.4586
Birgisch|7.9562|46.3171
Birmensdorf ZH|8.4382|47.3539
Birmenstorf AG|8.2494|47.4611
Birr|8.203|47.4345
Birrhard|8.2441|47.4327
Birri|8.3634|47.2778
Birrwil|8.1965|47.2903
Birwinken|9.1977|47.5821
Bischofszell|9.2409|47.4938
Bisikon|8.6946|47.4121
Bisisthal|8.8312|46.943
Bissegg|9.0457|47.5623
Bister|8.0668|46.362
Bitsch|8.0136|46.3374
Bivio|9.6497|46.4688
Bière|6.3337|46.5374
Blankenburg|7.3897|46.5406
Blatten (Lötschen)|7.8193|46.4206
Blatten b. Naters|7.9842|46.3587
Blauen|7.5188|47.4489
Bleienbach|7.7561|47.1857
Bleiken|9.1941|47.5331
Bleiken bei Oberdiessbach|7.6398|46.8147
Blignou (Ayent)|7.3992|46.2727
Blitzingen|8.2024|46.4437
Blonay|6.8952|46.465
Blumenstein|7.5208|46.7412
Bofflens|6.4989|46.7046
Bogis-Bossey|6.1648|46.3516
Bolken|7.6637|47.1926
Boll|7.548|46.9535
Bolligen|7.4983|46.9756
Bollingen|8.8947|47.2193
Bollion|6.8262|46.8167
Boltigen|7.3908|46.6295
Bonaduz|9.3985|46.8113
Bonau|9.0452|47.5832
Boncourt|7.0128|47.4979
Bondo|9.5546|46.3349
Bonfol|7.1523|47.4767
Boningen|7.8552|47.3062
Boniswil|8.1852|47.3162
Bonstetten|8.4671|47.3155
Bonvillars|6.6706|46.8376
Boppelsen|8.4026|47.4709
Borex|6.1777|46.3791
Bossonnens|6.8495|46.5217
Bossy|6.1143|46.2792
Boswil|8.3137|47.3004
Bottens|6.6607|46.6169
Bottenwil|8.0053|47.2855
Botterens|7.1123|46.618
Bottighofen|9.2069|47.6387
Bottmingen|7.5749|47.5235
Botyre (Ayent)|7.405|46.2766
Boudevilliers|6.8905|47.0269
Boudry|6.8359|46.9487
Bougy-Villars|6.3545|46.4788
Boulens|6.7192|46.6811
Bouloz|6.882|46.6112
Bourg-Saint-Pierre|7.2088|45.9489
Bournens|6.5633|46.6042
Bourrignon|7.245|47.3967
Boussens|6.5845|46.6024
Boveresse|6.5972|46.9166
Bovernier|7.0868|46.08
Bowil|7.695|46.893
Boécourt|7.2141|47.3489
Bramois|7.4039|46.2322
Bratsch|7.7075|46.3206
Braunau|9.0723|47.5036
Braunwald|8.9985|46.9393
Breil/Brigels|9.0622|46.7674
Breiten|8.0472|46.3602
Breitenbach|7.5443|47.4078
Breitenmatt|8.8742|47.2761
Bremblens|6.5178|46.5462
Bremgarten|7.4375|46.9768
Brenles|6.8538|46.6712
Brent|6.9017|46.458
Brenzikofen|7.6164|46.815
Bressaucourt|7.0372|47.3884
Bretigny-sur-Morrens|6.6406|46.5966
Bretonnières|6.4735|46.7122
Bretzwil|7.6508|47.397
Brienz BE|8.0303|46.756
Brienz/Brinzauls|9.5957|46.6688
Brienzwiler|8.1021|46.7501
Brigerbad|7.9184|46.2997
Brislach|7.5434|47.4181
Brittern|7.491|47.1211
Brittnau|7.9466|47.2587
Broc|7.099|46.6045
Bronschhofen|9.037|47.4757
Brot-Dessous|6.7475|46.9556
Brunegg|8.2164|47.4192
Brunnadern|9.1304|47.3352
Brunnen|8.6054|46.994
Brunnenthal|7.4689|47.0869
Brunni|8.7018|47.0425
Brusio|10.1261|46.2584
Bruson|7.2186|46.0662
Brübach|9.1226|47.4628
Brügg BE|7.2773|47.1266
Brügglen|7.4957|47.1427
Brülisau|9.4561|47.2971
Brün|9.3056|46.7796
Brünisried|7.278|46.7601
Brüttelen|7.1484|47.023
Brütten|8.6753|47.4732
Brüttisellen|8.6308|47.4243
Bubendorf|7.7354|47.4467
Bubikon|8.8191|47.2683
Buch|8.7832|47.717
Buch am Irchel|8.6206|47.5494
Buch b. Frauenfeld|8.8375|47.5978
Buch bei Kümmertshausen|9.2359|47.5705
Buchackern|9.2325|47.539
Buchberg|8.5608|47.5726
Buchen im Prättigau|9.719|46.9405
Buchillon|6.423|46.4703
Buchrain|8.3472|47.0941
Buchs AG|8.0692|47.391
Buchs ZH|8.4379|47.4581
Buckten|7.8448|47.4101
Buix|7.0301|47.4807
Bullet|6.5546|46.8309
Bumbach|7.8995|46.8133
Bunt|9.0857|47.316
Buochs|8.4206|46.974
Buonas|8.4539|47.1416
Bure|7.006|47.4423
Burg AG|8.1787|47.2353
Burg im Leimental|7.4415|47.4579
Burgistein|7.5005|46.7913
Burlen|8.2276|47.5768
Bursinel|6.3053|46.4384
Bursins|6.2906|46.4515
Burtigny|6.2568|46.4687
Bussnang|9.0797|47.5581
Busswil BE|7.3221|47.0994
Busswil TG|9.0135|47.4498
Busswil bei Melchnau|7.8308|47.1862
Bussy FR|6.888|46.8354
Bussy-sur-Moudon|6.8109|46.6858
Buttenried|7.2778|46.964
Buttes|6.5514|46.8875
Buttikon|8.9527|47.1737
Buttisholz|8.0935|47.1139
Buttwil|8.3112|47.2676
Buus|7.8651|47.5055
Bäch|8.7322|47.2039
Bächlen|7.5781|46.6459
Bächli|9.195|47.3058
Bänikon|9.042|47.5558
Bärau|7.8094|46.9326
Bäretswil|8.8581|47.336
Bäriswil BE|7.5254|47.0186
Bärschwil|7.4731|47.382
Bätterkinden|7.5399|47.1318
Bättwil|7.5093|47.4899
Bévilard|7.2839|47.2366
Bôle|6.837|46.9683
Böbikon|8.3331|47.5537
Böckten|7.8387|47.4634
Bönigen|7.8949|46.6887
Bösingen|7.2274|46.8924
Böttstein|8.2218|47.5568
Bözen|8.0835|47.4958
Büblikon|8.259|47.4182
Büchel|9.5437|47.2835
Büetigen|7.3411|47.1056
Bühl bei Aarberg|7.2443|47.0713
Bühler|9.4234|47.3744
Bünzen|8.326|47.3117
Bürchen|7.8163|46.2806
Büren SO|7.6712|47.4495
Büren an der Aare|7.3723|47.1399
Büren zum Hof|7.5153|47.0955
Bürg|8.9444|47.2492
Bürglen TG|9.1529|47.5499
Bürglen UR|8.6633|46.8751
Büron|8.0946|47.2143
Büsserach|7.5405|47.3916
Bütschwil|9.072|47.3619
Büttenhardt|8.6538|47.756
Büttikon AG|8.2678|47.326
Bützberg|7.7426|47.2139
Calfreisen|9.5934|46.8414
Cama|9.1692|46.272
Camanaboda|9.2899|46.6683
Camischolas|8.7685|46.68
Carrouge VD|6.7756|46.6045
Cartigny|6.0217|46.1737
Casaccia|9.6662|46.3911
Castaneda|9.14|46.258
Castasegna|9.5173|46.3342
Castiel|9.6027|46.8393
Castrisch|9.2312|46.7759
Caux|6.9377|46.4325
Cazis|9.4304|46.7213
Celerina|9.8589|46.5122
Cerise|7.3955|46.162
Cerniat FR|7.1589|46.634
Cerniaz VD|6.8961|46.7272
Cernier|6.9054|47.0595
Chabrey|6.9812|46.9264
Chailly|6.8923|46.4544
Chalais|7.5086|46.2654
Chamblon|6.6044|46.7773
Chambésy|6.1465|46.2434
Chamoille (Sembrancher)|7.1546|46.0608
Chamoille d'Orsières|7.1542|46.0561
Chamoson|7.2233|46.2013
Champagne|6.6581|46.8303
Champex-Lac|7.1168|46.0306
Champfèr|9.8123|46.4778
Champoussin|6.8629|46.2083
Champoz|7.2992|47.2553
Champsec|7.2433|46.0568
Champtauroz|6.7892|46.7606
Champvent|6.5726|46.7828
Champéry|6.8688|46.1757
Chancy|5.9727|46.1495
Chandolin|7.3186|46.2485
Chandolin|7.5987|46.2526
Chandonne (Liddes)|7.1801|46.0043
Chanéaz|6.7417|46.7296
Chapelle (Glâne)|6.8365|46.5859
Chapelle-sur-Moudon|6.736|46.6691
Chardonne|6.8271|46.4771
Charmey (Gruyère)|7.1637|46.6198
Charmoille|7.2072|47.4235
Charrat|7.1347|46.1221
Chavannes-de-Bogis|6.1626|46.3446
Chavannes-des-Bois|6.1326|46.3147
Chavannes-le-Chêne|6.778|46.7769
Chavannes-le-Veyron|6.4509|46.6064
Chavannes-les-Forts|6.897|46.6504
Chavannes-près-Renens|6.5727|46.5285
Chavannes-sous-Orsonnens|6.9919|46.7271
Chavannes-sur-Moudon|6.8092|46.6572
Chavornay|6.5694|46.7063
Cheiry|6.8362|46.7506
Chelin|7.4453|46.2673
Chermignon-d'en-Haut|7.4751|46.2889
Chernex|6.9089|46.4456
Chesalles-sur-Moudon|6.8331|46.6753
Chesalles-sur-Oron|6.8526|46.5761
Cheseaux-Noréaz|6.6718|46.782
Cheseaux-sur-Lausanne|6.6061|46.5854
Chesières|7.0426|46.3013
Chessel|6.8944|46.3496
Chevenez|6.9998|47.392
Chevilly|6.4772|46.6428
Chevroux|6.9054|46.8899
Chexbres|6.7803|46.481
Cheyres|6.7873|46.815
Chez-les-Reuses|7.1356|46.0347
Chigny|6.4773|46.5202
Chippis|7.5406|46.2805
Choindez|7.3796|47.3218
Choulex|6.2243|46.2232
Choëx|6.9513|46.2395
Chrummatt|7.3058|46.8831
Churwalden|9.543|46.7785
Châbles|6.8097|46.8266
Châtaignier|7.1248|46.1457
Château-d'Oex|7.1303|46.4738
Châteauneuf|7.3038|46.219
Châtel-Saint-Denis|6.8997|46.5265
Châtel-sur-Montsalvens|7.1291|46.614
Châtelat|7.1945|47.2723
Châtillens|6.815|46.5678
Châtillon FR|6.8289|46.8328
Châtillon JU|7.3438|47.3275
Châtonnaye|6.9383|46.7528
Chénens|7.0024|46.7409
Chéserex|6.1738|46.3998
Chésopelloz|7.0793|46.807
Chézard-Saint-Martin|6.9213|47.0642
Chêne-Bourg|6.1935|46.1942
Chêne-Pâquier|6.7685|46.7712
Clarens|6.8931|46.4411
Clavaleyres|7.0908|46.8995
Coeuve|7.0976|47.4542
Coffrane|6.8607|47.0103
Coinsins|6.2359|46.4246
Collex|6.1225|46.2702
Collombey|6.9461|46.2677
Collombey-le-Grand|6.9489|46.2798
Collonge-Bellerive|6.2046|46.2537
Collonges|7.0347|46.1715
Cologny|6.1817|46.2164
Colombier NE|6.8599|46.9665
Colombier VD|6.4719|46.5565
Combremont-le-Grand|6.818|46.762
Combremont-le-Petit|6.8088|46.7493
Commugny|6.1758|46.3182
Compatsch|10.4015|46.9601
Concise|6.7205|46.8511
Confignon|6.0852|46.1742
Constantine|7.0115|46.9182
Conters im Prättigau|9.7976|46.902
Coppet|6.1928|46.3164
Corban|7.4761|47.3465
Corbeyrier|6.9598|46.3495
Corbières|7.1077|46.6583
Corcelles BE|7.4553|47.2856
Corcelles-Cormondrèche|6.8689|46.9852
Corcelles-le-Jorat|6.7408|46.6059
Corcelles-près-Concise|6.7079|46.8481
Corcelles-près-Payerne|6.9614|46.8332
Corcelles-sur-Chavornay|6.6012|46.7036
Cordast|7.1485|46.8756
Corgémont|7.1448|47.1948
Cormagens|7.1355|46.8348
Corminboeuf|7.1052|46.8116
Cormoret|7.053|47.1721
Cormérod|7.0875|46.8648
Cornaux NE|7.0188|47.0383
Cornol|7.1613|47.4074
Corpataux|7.0968|46.7429
Correvon|6.7374|46.7158
Corseaux|6.832|46.4723
Corserey|6.9922|46.7731
Corsier GE|6.225|46.2627
Corsier-sur-Vevey|6.8437|46.4706
Cortaillod|6.8459|46.9432
Cortébert|7.1076|47.1903
Cossonay-Ville|6.5089|46.6138
Cottens FR|7.0327|46.7521
Cottens VD|6.4548|46.5719
Cotterg|7.2106|46.0856
Courchapoix|7.4562|47.349
Courchavon|7.0571|47.4408
Courfaivre|7.2838|47.3345
Courgenay|7.1243|47.4045
Courgevaux|7.111|46.9075
Courlevon|7.1106|46.8905
Cournillens|7.1018|46.8571
Courrendlin|7.3736|47.3393
Courroux|7.3783|47.3599
Court|7.3371|47.2399
Courtaman|7.1309|46.8714
Courtedoux|7.0418|47.4102
Courtelary|7.0703|47.1785
Courtemautruy|7.1391|47.394
Courtemaîche|7.0468|47.4586
Courtepin|7.1229|46.866
Courtion|7.0702|46.8577
Courtételle|7.3163|47.3419
Cousset|6.9764|46.8189
Couvet|6.6343|46.9262
Crans VD|6.2058|46.3579
Crassier|6.1645|46.3743
Crebelley|6.9018|46.3647
Cremin|6.8432|46.7259
Cressier FR|7.1418|46.8987
Cressier NE|7.0358|47.0508
Cresta|9.5123|46.4729
Cronay|6.6966|46.7572
Croy|6.4772|46.6946
Crémines|7.4414|47.2833
Crésuz|7.1408|46.62
Cuarnens|6.4382|46.6248
Cuarny|6.6884|46.77
Cudrefin|7.0183|46.956
Cugy FR|6.891|46.8155
Cugy VD|6.6405|46.5843
Cully|6.7297|46.4883
Cumbel|9.1912|46.7252
Cumpadials|8.921|46.7229
Cunter|9.5925|46.6076
Curaglia|8.8568|46.6733
Curtilles|6.8487|46.7006
Céligny|6.195|46.3506
Dachsen|8.615|47.6662
Dachsleren|8.3906|47.4977
Dagmersellen|7.9901|47.2136
Daillens|6.5487|46.6203
Daillet|7.4632|46.2425
Daillon|7.3053|46.2558
Dalin|9.4041|46.7348
Dallenwil|8.3912|46.9331
Damphreux|7.1023|47.4758
Damvant|6.8972|47.3722
Danis|9.0549|46.7547
Dardagny|5.9948|46.1947
Dardin|9.048|46.757
Davos Monstein|9.7717|46.7117
Davos Wiesen|9.7137|46.7037
Degen|9.1703|46.7074
Degersheim|9.199|47.3736
Deisswil|7.4564|47.0348
Deitingen|7.6192|47.2143
Delley|6.9678|46.9134
Denens|6.4565|46.5183
Denezy|6.7845|46.7217
Denges|6.5403|46.5242
Densbüren|8.0539|47.4543
Derendingen|7.5866|47.1945
Dettighofen|8.952|47.6171
Develier|7.2911|47.3567
Dickbuch|8.8303|47.4962
Dicken|9.1909|47.3375
Diegten|7.8091|47.4099
Dielsdorf|8.4543|47.481
Diemerswil|7.4282|47.0195
Diemtigen|7.5666|46.6497
Diepflingen|7.8378|47.4465
Diepoldsau|9.6556|47.3859
Dierikon|8.3693|47.0969
Diesbach|9.0323|46.9519
Diessbach|7.3635|47.108
Diesse|7.1167|47.1137
Dieterswil|7.4247|47.0557
Dietfurt|9.0811|47.3461
Dietlikon|8.6156|47.4223
Dietwil|8.3931|47.1484
Dinhard|8.7682|47.5552
Dintikon|8.2281|47.3636
Disentis/Mustér|8.855|46.7042
Dittingen|7.4989|47.4383
Dizy|6.495|46.6349
Domat/Ems|9.4507|46.8351
Dombresson|6.9565|47.0711
Domdidier|7.0133|46.8672
Dommartin|6.702|46.6491
Dompierre FR|6.9907|46.8521
Dompierre VD|6.8835|46.7082
Donat|9.4299|46.6291
Donatyre|7.0576|46.8765
Donneloye|6.7155|46.7443
Donzhausen|9.1956|47.5539
Doppleschwand|8.0553|47.0181
Dorf|8.6474|47.572
Dornach|7.6176|47.4806
Dorénaz|7.0435|46.1479
Dotnacht|9.1413|47.5998
Dottikon|8.2416|47.3839
Dotzigen|7.3412|47.1197
Dozwil|9.3191|47.5759
Dranse (Liddes)|7.181|45.9889
Drône|7.3672|46.2606
Duggingen|7.6065|47.4521
Duillier|6.2355|46.4097
Dulliken|7.9425|47.3537
Dully|6.2957|46.4305
Dussnang|8.9611|47.431
Duvin|9.2119|46.7145
Dägerlen|8.7218|47.5605
Dällikon|8.4388|47.4399
Däniken SO|7.9812|47.3549
Dänikon ZH|8.4057|47.4459
Därligen|7.8094|46.6607
Därstetten|7.4922|46.6599
Dättlikon|8.6225|47.5257
Dättwil AG|8.285|47.4537
Démoret|6.757|46.7467
Dörflingen|8.7204|47.7074
Döttingen|8.2569|47.574
Düdingen|7.1904|46.8497
Dürnten|8.8422|47.2779
Dürrenroth|7.7896|47.0902
Dürrenäsch|8.1571|47.3215
Dürstelen|8.8437|47.3666
Ebersecken|7.9316|47.183
Ebertswil|8.5492|47.2265
Ebligen|7.991|46.7529
Ebmatingen|8.6407|47.351
Ebnat|9.1274|47.2591
Ebnat-Kappel|9.1234|47.2635
Ebnet|8.0168|46.34
Echallens|6.6347|46.6381
Echandens|6.541|46.5344
Echarlens|7.0759|46.6466
Eclépens|6.5285|46.6515
Ecoteaux|6.8632|46.5455
Ecublens FR|6.8089|46.6107
Ecuvillens|7.0836|46.7569
Ederswiler|7.3347|47.4257
Edlibach|8.5713|47.1823
Effingen|8.1035|47.4897
Egerkingen|7.7948|47.3225
Egg|8.6885|47.2991
Egg SZ|8.7828|47.1612
Eggen|7.8807|46.3112
Eggenwil|8.34|47.3699
Eggerberg|7.878|46.3065
Eggersriet|9.4704|47.4425
Eggerstanden|9.465|47.3325
Eggiwil|7.7975|46.8752
Eglisau|8.524|47.5733
Egliswil|8.1862|47.3499
Egnach|9.3815|47.5432
Egolzwil|8.0056|47.186
Ehrendingen|8.3418|47.4948
Ehrikon|8.8091|47.4183
Eich|8.1691|47.1515
Eichberg|9.525|47.3461
Eidberg|8.7946|47.4741
Eiken|7.9894|47.5313
Eison (St-Martin)|7.4662|46.1545
Eisten|7.8949|46.1988
Elfingen|8.099|47.5072
Elgg|8.8669|47.4902
Ellikon an der Thur|8.8243|47.5634
Elm|9.1719|46.9189
Elsau|8.8016|47.5048
Elswil|7.2569|46.8686
Embd|7.8284|46.2159
Embrach|8.5941|47.5056
Emmen-Dorf|8.3016|47.0783
Emmenmatt|7.7484|46.9482
Emmetten|8.5129|46.9566
Endingen|8.2901|47.5376
Engelberg|8.4044|46.8224
Engelburg|9.3407|47.4441
Engelswilen|9.1497|47.5941
Engersch|7.7101|46.3277
Enges|7.0134|47.0563
Enggenhütten|9.3619|47.3532
Engi|9.1523|46.9828
Engishofen|9.2499|47.5577
Englisberg|7.4692|46.8975
Engwang|9.053|47.6001
Ennenda|9.0779|47.0338
Ennetbaden|8.3154|47.4786
Ennetbürgen|8.4128|46.9852
Ennetmoos|8.3374|46.9569
Enney|7.084|46.5661
Entlebuch|8.0646|46.9922
Entschwil|7.549|46.6179
Epagny|7.0835|46.5888
Epalinges|6.6726|46.5473
Epautheyres|6.6433|46.7388
Epauvillers|7.116|47.3352
Ependes FR|7.1459|46.7542
Ependes VD|6.6084|46.7432
Epesses|6.7476|46.4913
Epiquerez|7.0565|47.3285
Eppenberg|8.0241|47.3762
Epsach|7.2198|47.069
Eptingen|7.8217|47.3848
Erde|7.2916|46.2397
Ergisch|7.7148|46.2928
Eriswil|7.8502|47.0776
Eriz|7.7988|46.7876
Erlach|7.0975|47.0433
Erlen|9.2255|47.5504
Erlenbach ZH|8.5921|47.3038
Erlenbach im Simmental|7.5534|46.6615
Erlinsbach AG|8.0134|47.3969
Erlinsbach SO|8.008|47.3968
Ermatingen|9.0799|47.6693
Ermensee|8.2409|47.2282
Ermenswil|8.885|47.2454
Ernen|8.146|46.3989
Ernetschwil|9.0001|47.2375
Erschmatt|7.6924|46.3218
Erschwil|7.5416|47.3735
Ersigen|7.5967|47.0933
Erstfeld|8.65|46.8215
Eschenbach|8.318|47.133
Eschenbach SG|8.9217|47.2402
Eschenz|8.8748|47.6473
Eschert|7.3983|47.2755
Eschlikon TG|8.9572|47.4627
Escholzmatt|7.9349|46.9141
Esmonts|6.852|46.6397
Essert-Pittet|6.5821|46.7277
Essert-sous-Champvent|6.5842|46.7925
Essert/Wallenried|7.1159|46.8737
Essertines-sur-Rolle|6.317|46.4925
Essertines-sur-Yverdon|6.6384|46.7152
Esslingen|8.7096|47.2892
Estavannens|7.1024|46.5626
Estavayer-le-Gibloux|7.0246|46.7214
Estavayer-le-Lac|6.8477|46.8497
Etagnières|6.6134|46.6001
Etiez|7.1622|46.0824
Etoy|6.4193|46.4861
Ettenhausen TG|8.8981|47.478
Ettingen|7.5441|47.4816
Ettiswil|8.0151|47.1484
Etzelkofen|7.4785|47.085
Etzgen|8.1109|47.572
Etziken|7.6479|47.1872
Etzwil|8.1936|47.5643
Etzwilen|8.8186|47.6606
Euloz|7.1154|46.1501
Euseigne|7.4236|46.172
Euthal|8.8125|47.0982
Evilard|7.2396|47.1495
Evionnaz|7.0226|46.1794
Evolène|7.4958|46.1129
Ewil|8.2157|46.8555
Eyholz|7.9102|46.2947
Eysins|6.2043|46.3807
Eywald|7.4167|46.7607
Fahrni bei Thun|7.6678|46.797
Fahrwangen|8.2414|47.2946
Fahy|6.9505|47.4184
Fajauna|9.7006|46.9698
Falera|9.2321|46.8008
Fanas|9.667|46.9849
Faoug|7.074|46.9058
Farnern|7.6229|47.2674
Farvagny-le-Grand|7.065|46.7208
Farvagny-le-Petit|7.0731|46.7291
Fatschél|9.6535|46.8392
Faulensee|7.6994|46.6779
Fehraltorf|8.752|47.3874
Fehren|7.5791|47.3968
Felben-Wellhausen|8.9399|47.5757
Feldbach|8.7855|47.2409
Feldbrunnen|7.5551|47.2205
Feldis|9.4323|46.7944
Feldmeilen|8.6207|47.2792
Felsberg|9.4776|46.846
Felsenau|8.2212|47.6033
Fenalet-sur-Bex|7.0266|46.2717
Fenin|6.9221|47.0249
Fenin-Vilars-Saules|6.9276|47.0287
Ferden|7.7592|46.3943
Ferenbalm|7.2109|46.9488
Ferlens VD|6.7868|46.5889
Ferpicloz|7.1644|46.7468
Ferreyres|6.4861|46.6578
Feschel|7.6795|46.3298
Feuerthalen|8.646|47.6915
Feusisberg|8.7486|47.1867
Feutersoey|7.2701|46.4168
Fey|6.6827|46.6755
Fey|7.269|46.1865
Fideris|9.7411|46.9147
Fiesch|8.1341|46.4029
Fieschertal|8.1428|46.4246
Fiez|6.624|46.8281
Filet|8.0498|46.3592
Filisur|9.686|46.6738
Filzbach|9.1296|47.1205
Finhaut|6.9765|46.0828
Finsterhennen|7.1809|47.0232
Finstersee|8.6296|47.1672
Finsterwald b. Entlebuch|8.1053|46.9746
Fionnay|7.3077|46.0329
Fischbach LU|7.9081|47.1516
Fischbach-Göslikon|8.3072|47.3712
Fischenthal|8.9226|47.3333
Fischingen|8.9698|47.4162
Fisibach|8.41|47.5637
Fislisbach|8.29|47.437
Flaach|8.6061|47.5755
Flanthey|7.4535|46.2704
Flawil|9.1862|47.4146
Flerden|9.4061|46.7023
Fleurier|6.58|46.9043
Flims|9.2834|46.8332
Flond|9.1653|46.7676
Flumenthal|7.5986|47.2354
Flums|9.3436|47.094
Flurlingen|8.6272|47.6861
Fläsch|9.5133|47.0268
Flüelen|8.6253|46.9027
Flüh|7.4978|47.4851
Flühli|8.0156|46.884
Font|6.8241|46.836
Fontainemelon|6.8944|47.0574
Fontaines NE|6.9004|47.0441
Fontaines-sur-Grandson|6.6194|46.8354
Fontanezier|6.6533|46.8538
Fontenais|7.0806|47.4035
Fontenelle-Dessous|7.217|46.0855
Fontenelle-Dessus|7.2177|46.0866
Fontnas|9.4892|47.0903
Forch|8.6468|47.3256
Forel (Lavaux)|6.7704|46.5419
Forel FR|6.8883|46.8759
Forel-sur-Lucens|6.8223|46.7283
Forst|7.5225|46.7635
Fortunau (Ayent)|7.4167|46.2861
Founex|6.1944|46.3338
Frasses|6.8658|46.8261
Fraubrunnen|7.5254|47.0862
Frauenkappelen|7.3356|46.9534
Fregiécourt|7.1981|47.4123
Freidorf TG|9.3987|47.486
Freienbach|8.7599|47.2044
Freienstein|8.5851|47.5311
Freienwil|8.328|47.5035
Freimettigen|7.6278|46.8677
Frenkendorf|7.7138|47.5029
Fresens|6.7474|46.8883
Frick|8.0203|47.5075
Friedlisberg|8.389|47.3626
Froideville|6.6816|46.6012
Fruthwilen|9.0664|47.661
Frutigen|7.6444|46.5874
Fräschels|7.2075|46.998
Frümsen|9.4728|47.2453
Ftan|10.2489|46.7952
Fuhren|8.3328|46.7282
Fuldera|10.3704|46.6092
Fulenbach|7.8309|47.2737
Full|8.2033|47.6164
Fully|7.1146|46.139
Furna|9.6767|46.9371
Fällanden|8.6389|47.3713
Féchy|6.3748|46.4787
Fétigny|6.914|46.7964
Füllinsdorf|7.73|47.5057
Fürstenau|9.4467|46.7203
Fürstenaubruck|9.4512|46.7132
Gachnang|8.8524|47.5397
Gadmen|8.3527|46.7382
Gaicht|7.1673|47.1089
Gais|9.4543|47.3625
Gaiserwald|9.334|47.4267
Galgenen|8.8742|47.1816
Gallenkirch|8.1249|47.4793
Galmiz|7.1586|46.9494
Gals|7.0486|47.027
Gampel|7.743|46.3153
Gampelen|7.0574|47.0142
Gams|9.4421|47.2054
Gamsen|7.9512|46.3042
Gansingen|8.1343|47.5433
Ganterschwil|9.0884|47.381
Gasenried|7.8261|46.1805
Gasenzen|9.4488|47.2112
Gebenstorf|8.2409|47.4819
Gebertingen|9.006|47.2535
Geimen|7.9841|46.3432
Geissholz|8.2064|46.7104
Gelfingen|8.2662|47.2144
Gelterfingen|7.5168|46.8416
Gelterkinden|7.8545|47.464
Geltwil|8.3224|47.2492
Gempen|7.6603|47.4752
Gempenach|7.1975|46.9406
Genolier|6.2178|46.435
Genthod|6.1571|46.2644
Gerlafingen|7.5721|47.1694
Gerlikon|8.8773|47.5367
Geroldswil|8.4118|47.4224
Gersau|8.5265|46.9923
Gerzensee|7.5431|46.8381
Geschinen|8.28|46.4959
Getwing|7.7016|46.3115
Geuensee|8.1095|47.2002
Gibswil|8.9132|47.313
Giebenach|7.7453|47.5238
Giez|6.6178|46.8118
Giffers|7.21|46.7615
Gillarens|6.8286|46.5931
Gilly|6.297|46.4575
Gimel|6.3071|46.5088
Gimmelwald|7.894|46.5468
Gingins|6.1779|46.4095
Gipf-Oberfrick|8.003|47.4975
Gippingen|8.2222|47.5878
Girenbad|8.8717|47.3099
Gisikon|8.4006|47.1263
Giswil|8.188|46.8382
Givisiez|7.1296|46.8145
Givrins|6.2018|46.429
Glarey|7.3073|46.3094
Glattfelden|8.5008|47.5598
Gletterens|6.9376|46.8953
Glion|6.9265|46.4335
Glis|7.9793|46.3105
Glovelier|7.2045|47.3344
Gluringen|8.2326|46.4641
Golaten|7.2442|46.9863
Goldach|9.4693|47.4774
Goldbach|7.6769|47.0032
Goldingen|8.9666|47.2628
Goldiwil|7.664|46.7632
Goldswil|7.8767|46.6963
Gollion|6.5088|46.5852
Gommiswald|9.0237|47.2311
Gondiswil|7.8719|47.1446
Gondo|8.14|46.1958
Gonten|9.3429|47.3262
Gontenbad|9.3722|47.3319
Gontenschwil|8.1453|47.2725
Goppenstein|7.7544|46.3681
Goppisberg|8.0507|46.3717
Gorgier|6.7805|46.9035
Gossens|6.6991|46.7383
Gossliwil|7.4321|47.1371
Gottlieben|9.1344|47.664
Gotzenwil|8.7767|47.4727
Goumoens-la-Ville|6.6048|46.6582
Graben|7.7217|47.2192
Grabs|9.4446|47.1817
Grabserberg|9.424|47.1835
Grafenried|7.5098|47.0801
Grafstal|8.7018|47.4451
Graltshausen|9.1818|47.5956
Grancy|6.4649|46.5915
Grand-Mont|6.6316|46.5624
Grandcour|6.9288|46.8719
Grandevent|6.6066|46.8388
Grandfontaine|6.9396|47.3913
Grandsivaz|6.981|46.785
Grandson|6.6418|46.8086
Grandval|7.4271|47.2835
Grandvaux|6.7161|46.4942
Grandvillard|7.085|46.5393
Granges (Veveyse)|6.8295|46.5246
Granges-Paccot|7.1442|46.824
Granges-de-Vesin|6.8444|46.8118
Granges-près-Marnand|6.8865|46.7644
Grangettes-près-Romont|6.9621|46.6783
Granois|7.3362|46.2496
Grasswil|7.6671|47.1424
Greich|8.0392|46.3667
Greifensee|8.6787|47.3662
Grellingen|7.5876|47.4412
Greng|7.0907|46.9134
Grengiols|8.0925|46.373
Grens|6.1917|46.3937
Greppen|8.4306|47.0548
Gressy|6.636|46.7491
Gretschins|9.486|47.098
Gretzenbach|7.9998|47.3552
Grimentz|7.5738|46.1803
Grimisuat|7.3859|46.2607
Grimmialp|7.4852|46.5732
Grindel|7.5026|47.3817
Grindelwald|8.0368|46.6243
Grolley|7.0669|46.8331
Grono|9.1459|46.2474
Gross|8.775|47.1123
Grossaffoltern|7.3609|47.0668
Grossdietwil|7.8877|47.1707
Grosshöchstetten|7.6381|46.9075
Grossteil|8.1737|46.8383
Grosswangen|8.0491|47.1323
Grub AR|9.5095|47.4482
Grub SG|9.5119|47.4526
Gruben|7.7069|46.2113
Grubenwald|7.3874|46.5782
Gruyères|7.0816|46.5837
Gryon|7.0637|46.2747
Grächen|7.8422|46.196
Gränichen|8.0971|47.3593
Gräslikon|8.606|47.5571
Grône|7.4583|46.251
Grünen|7.7388|47.025
Grünenmatt|7.7207|47.0069
Grüningen|8.7613|47.2819
Grüsch|9.6472|46.9792
Grüt (Gossau ZH)|8.7822|47.311
Gspon|7.9027|46.2251
Gstaad|7.2887|46.4722
Gsteig b. Gstaad|7.2673|46.3856
Gsteigwiler|7.8747|46.6536
Guarda|10.1519|46.7754
Guggisberg|7.3296|46.7675
Gumefens|7.0746|46.6768
Gundetswil|8.8235|47.5402
Gunten|7.7016|46.7135
Guntershausen|9.1888|47.5728
Guntershausen b. Aadorf|8.917|47.4747
Guntmadingen|8.557|47.6857
Gunzgen|7.8303|47.3137
Gunzwil|8.1801|47.2117
Gurbrü|7.2165|46.965
Gurmels|7.1758|46.8928
Gurtnellen|8.6231|46.7292
Gurzelen|7.5316|46.7793
Gutenburg|7.795|47.1827
Gutenswil|8.718|47.3854
Guttannen|8.2905|46.6552
Guttet|7.666|46.3248
Gy|6.2583|46.2527
Gysenstein|7.5921|46.8896
Gächlingen|8.4992|47.7027
Gähwil|9.0015|47.3977
Gänsbrunnen|7.468|47.2623
Göschenen|8.5887|46.6676
Gümligen|7.511|46.9346
Gündlischwand|7.9069|46.633
Günsberg|7.5769|47.2573
Güttingen|9.2878|47.6025
Haag (Rheintal)|9.4917|47.2121
Habkern|7.8647|46.7276
Habsburg|8.1872|47.4621
Hadlikon|8.8562|47.2881
Hafen|8.1734|47.4835
Hagenbuch ZH|8.8883|47.5205
Hagendorn|8.4314|47.2028
Hagenwil b. Amriswil|9.3078|47.5284
Hagneck|7.187|47.0569
Haldenstein|9.5267|46.878
Hallau|8.4578|47.6965
Hallwil|8.175|47.3295
Halten|7.6064|47.1689
Halten|8.2918|46.8976
Haltenegg|7.6665|46.7484
Happerswil|9.2232|47.5774
Hasle|8.0527|46.9796
Hasle bei Burgdorf|7.6493|47.0173
Haslen|9.0562|46.9803
Haslen AI|9.3677|47.368
Hasli|9.016|47.5893
Hasliberg Goldern|8.1982|46.7393
Hasliberg Hohfluh|8.1762|46.7511
Hasliberg Reuti|8.2088|46.7327
Hasliberg Wasserwendi|8.1965|46.7462
Hauenstein-Ifenthal|7.8597|47.3752
Hauptikon|8.4959|47.2302
Hauptwil|9.2514|47.4798
Hausen AG|8.2151|47.4604
Hausen am Albis|8.5342|47.2439
Haute Nendaz|7.2954|46.1839
Hauterive|7.0947|46.7566
Hauterive NE|6.9727|47.0133
Hauteville|7.1084|46.6696
Hedingen|8.449|47.2984
Heerbrugg|9.6271|47.411
Hefenhofen|9.3075|47.5588
Hegnau|8.674|47.3897
Heidbühl|7.8017|46.8721
Heiden|9.5321|47.4422
Heiligenschwendi|7.6846|46.7504
Heiligkreuz|8.0489|46.9474
Heiligkreuz|9.4182|47.0557
Heimberg|7.6059|46.7871
Heimenhausen|7.6988|47.2083
Heimenhofen|9.2112|47.5669
Heimenschwand|7.6973|46.8287
Heimisbach|7.7602|47.0114
Heimiswil|7.6573|47.0626
Heinrichswil|7.6358|47.1576
Heitenried|7.3027|46.826
Hellbühl|8.1972|47.0708
Hellikon|7.925|47.5096
Hellsau|7.6488|47.1463
Hemberg|9.1756|47.3005
Hemishofen|8.8318|47.6769
Hemmental|8.5797|47.7345
Hemmiken|7.8914|47.488
Henau|9.1166|47.4524
Hendschiken|8.2169|47.3863
Henggart|8.6836|47.5632
Henniez|6.8834|46.7422
Herbetswil|7.5936|47.2963
Herbligen|7.6082|46.8275
Herbriggen|7.7926|46.137
Herdern|8.9086|47.6059
Hergiswil NW|8.3105|46.9841
Hergiswil bei Willisau|7.9575|47.0844
Hermance|6.2438|46.3022
Hermenches|6.7602|46.6419
Hermetschwil-Staffeln|8.3414|47.3309
Hermiswil|7.6988|47.1531
Hermrigen|7.2429|47.0819
Herrenhof|9.2419|47.5975
Herrenschwanden|7.4175|46.9777
Herrliberg|8.6125|47.2906
Hersberg|7.7827|47.4924
Hersiwil|7.6352|47.1659
Hertenstein AG|8.3115|47.4867
Herznach|8.0502|47.4734
Herzogenbuchsee|7.7057|47.1881
Hessigkofen|7.4662|47.1416
Hettenschwil|8.1991|47.5771
Hettiswil|7.5561|47.0313
Hettlingen|8.7095|47.5468
Heurüti|8.8714|47.4696
Hildisrieden|8.2267|47.1513
Hilfikon|8.2468|47.332
Hilterfingen|7.6591|46.7357
Himmelried|7.598|47.4212
Hindelbank|7.5383|47.0419
Hinteregg|8.6834|47.3074
Hinterforst|9.532|47.3587
Hintergoldingen|8.9803|47.2829
Hinterkappelen|7.3774|46.9678
Hinterrhein|9.1993|46.5307
Hinwil|8.8419|47.3015
Hirschthal|8.0544|47.32
Hirzel|8.6103|47.2158
Hittnau|8.8234|47.3683
Hitzkirch|8.2632|47.225
Hochdorf|8.29|47.1665
Hochfelden|8.5161|47.5226
Hochwald|7.6402|47.4562
Hofen SH|8.6767|47.7829
Hofstetten|8.0753|46.7544
Hofstetten|8.508|47.4811
Hofstetten SO|7.5159|47.4755
Hofstetten ZH|8.8539|47.4728
Hofstetten-Flüh|7.5045|47.4775
Hohenrain|8.3157|47.1797
Hohentannen|9.2246|47.5084
Hohtenn|7.7563|46.3189
Holderbank AG|8.1687|47.4271
Holderbank SO|7.7525|47.333
Holzhäusern|8.4396|47.1541
Holziken|8.0401|47.3203
Homberg|7.6827|46.7753
Hombrechtikon|8.768|47.2523
Homburg|9.0062|47.6344
Honau|8.4066|47.1308
Horben|7.7704|46.8999
Horn|9.4627|47.4946
Hornussen|8.0634|47.5005
Horriwil|7.6223|47.1822
Hospental|8.5686|46.6189
Hottwil|8.1623|47.5475
Hubersdorf|7.5889|47.2444
Hugelshofen|9.1152|47.5986
Humlikon|8.6696|47.5762
Hundwil|9.3183|47.3657
Hunzenschwil|8.1243|47.3855
Huttwil|7.8455|47.1147
Huémoz|7.025|46.2912
Häfelfingen|7.8657|47.415
Hägendorf|7.8366|47.3332
Häggenschwil|9.345|47.4943
Hägglingen|8.2535|47.3878
Hämikon|8.2804|47.2407
Härkingen|7.816|47.307
Hätzingen|9.0377|46.9612
Häuslenen|8.9026|47.5275
Häutligen|7.6055|46.8572
Hérémence|7.4058|46.1808
Höchstetten|7.6323|47.1431
Höfen|7.5637|46.7212
Hölstein|7.7698|47.4247
Hörhausen|8.9702|47.6319
Höri|8.5063|47.5066
Hünenberg|8.426|47.1752
Hünibach|7.6484|46.7471
Hünikon (Neftenbach)|8.6684|47.5515
Hüntwangen|8.4925|47.5954
Hürnberg|7.6004|46.891
Hüsen|8.1686|46.7356
Hütten|8.668|47.1763
Hüttikon|8.3868|47.445
Hüttlingen|8.9797|47.5781
Hüttwilen|8.8719|47.6074
Ibach|8.6436|47.0123
Ibenmoos|8.3127|47.1995
Iberg|8.7783|47.4643
Icogne|7.4391|46.2908
Iffwil|7.4783|47.0648
Igis|9.5736|46.9458
Illarsaz|6.9277|46.3116
Illgau|8.726|46.989
Illhart|9.0385|47.6198
Illighausen|9.2086|47.6039
Im Fang|7.2366|46.5982
Immensee|8.4627|47.0968
Inden|7.617|46.3441
Ingenbohl|8.615|47.0007
Inkwil|7.6721|47.2009
Innerarosa|9.6594|46.7743
Innerberg|7.3087|46.9965
Innereriz|7.819|46.7874
Innerferrera|9.4429|46.5211
Innerthal|8.9184|47.1055
Innertkirchen|8.2286|46.7054
Ins|7.1057|47.0059
Inwil|8.3509|47.122
Inwil|8.5328|47.1826
Ipsach|7.233|47.1119
Iseltwald|7.9635|46.7105
Isenfluh|7.8962|46.6201
Isenthal|8.562|46.9103
Isleten|8.596|46.9193
Islikon|8.8418|47.5457
Islisberg|8.4393|47.3229
Issert|7.1257|46.0027
Istighofen|9.1481|47.5411
Isérables|7.2445|46.1621
Itaslen|8.9429|47.4391
Itingen|7.7878|47.4665
Ittenthal|8.0592|47.5185
Jaberg|7.5698|46.8182
Jassbach|7.6997|46.8489
Jaun|7.2761|46.6114
Jegenstorf|7.5086|47.0498
Jenaz|9.713|46.9275
Jenins|9.5578|47.0013
Jens|7.2636|47.099
Jeuss|7.1657|46.9033
Jonen|8.3951|47.296
Jongny|6.8414|46.4785
Jonschwil|9.0867|47.4232
Jouxtens-Mézery|6.5981|46.5533
Juriens|6.45|46.6911
Jussy|6.2692|46.2368
Kaiseraugst|7.723|47.54
Kaiserstuhl AG|8.4184|47.5684
Kaisten|8.0446|47.5386
Kalchstätten|7.3143|46.7739
Kallern|8.2953|47.3171
Kallnach|7.2363|47.0206
Kalpetran|7.8377|46.2138
Kaltbrunn|9.025|47.2134
Kaltenbach|8.8388|47.6533
Kammersrohr|7.5921|47.256
Kandergrund|7.6624|46.5423
Kandersteg|7.6757|46.4976
Kappel|9.1181|47.2673
Kappel SO|7.8496|47.323
Kappel am Albis|8.5251|47.2288
Kappelen|7.2673|47.0607
Kastanienbaum|8.3372|47.0089
Kaufdorf|7.4982|46.8379
Kefikon TG|8.8347|47.5495
Kefikon ZH|8.8304|47.5486
Kehrsatz|7.471|46.9101
Kempten|8.8157|47.3335
Kemptthal|8.7052|47.4523
Kernenried|7.5488|47.0718
Kerns|8.2754|46.9008
Kerzers|7.1959|46.9756
Kesswil|9.3174|47.5932
Kestenholz|7.755|47.282
Kienberg|7.9671|47.4396
Kiental|7.7246|46.5885
Kiesen|7.5848|46.8195
Kilchberg|8.5459|47.3225
Kilchberg BL|7.8985|47.4263
Killwangen|8.3519|47.4315
Kindhausen|8.6822|47.4059
Kippel|7.7717|46.3992
Kirchberg BE|7.5816|47.0852
Kirchberg SG|9.0399|47.4117
Kirchdorf AG|8.276|47.4966
Kirchdorf BE|7.5484|46.8199
Kirchenthurnen|7.5019|46.8233
Kirchleerau|8.0703|47.2755
Kirchlindach|7.4142|46.9997
Klarsreuti|9.2129|47.5872
Kleinandelfingen|8.6861|47.5998
Kleinbösingen|7.2042|46.8944
Kleindietwil|7.79|47.1445
Kleindöttingen|8.2464|47.5709
Kleinlützel|7.4173|47.426
Kleinwangen|8.2941|47.1951
Klingnau|8.25|47.581
Klosters Dorf|9.8751|46.8829
Knonau|8.4573|47.2251
Knutwil|8.0704|47.1994
Kobelwald|9.5472|47.319
Koblenz|8.2387|47.6088
Kollbrunn|8.776|47.4579
Konolfingen|7.621|46.8794
Koppigen|7.6015|47.1318
Kosthofen|7.3434|47.053
Kottwil|8.045|47.1623
Kradolf|9.2038|47.5253
Krattigen|7.7256|46.661
Krauchthal|7.567|47.008
Kriechenwil|7.2228|46.9108
Kriegstetten|7.5991|47.1751
Kriessern|9.6072|47.3653
Krinau|9.0505|47.3167
Krummenau|9.1699|47.2476
Kyburg|8.7443|47.4571
Kyburg-Buchegg|7.5095|47.1421
Kägiswil|8.2612|46.9226
Känerkinden|7.8363|47.412
Kölliken|8.0232|47.3353
Küblis|9.773|46.9138
Kümmertshausen|9.2403|47.5653
Künten|8.3293|47.3892
Küttigen|8.0432|47.4195
Küttigkofen|7.5156|47.1509
L'Abbaye|6.3186|46.6493
L'Abergement|6.4887|46.7538
L'Isle|6.4117|46.6188
L'Orient|6.2401|46.6015
La Balmaz|7.0294|46.158
La Brillaz|7.0167|46.7654
La Brévine|6.607|46.9802
La Chaux (Cossonay)|6.4725|46.616
La Chaux de-Ste-Croix|6.4782|46.8307
La Chaux-des-Breuleux|7.0275|47.2227
La Chaux-du-Milieu|6.7031|47.0135
La Claie-aux-Moines|6.7044|46.5411
La Côte-aux-Fées|6.4886|46.8667
La Ferrière|6.8931|47.1425
La Fontaine|7.0386|46.079
La Forclaz VD|7.0696|46.35
La Forclaz VS|7.5191|46.0858
La Fouly|7.099|45.9331
La Heutte|7.2256|47.1907
La Joux FR|6.9392|46.6294
La Mothe|6.5677|46.8193
La Neirigue|6.9552|46.6851
La Neuveville|7.0928|47.0638
La Place (Ayent)|7.4117|46.2748
La Plaine|6.001|46.1775
La Praz|6.4272|46.6675
La Punt Chamues-ch|9.9308|46.5766
La Rasse|7.0145|46.183
La Rippe|6.1516|46.3815
La Roche FR|7.1394|46.6967
La Rosière|7.158|46.0461
La Sage|7.5147|46.0988
La Sagne NE|6.7984|47.0385
La Sarraz|6.5124|46.6591
La Sonnaz|7.1201|46.8322
La Tour-de-Trême|7.0659|46.6086
La Tzoumaz|7.2349|46.1445
La Verrerie|6.9213|46.5894
La Vraconnaz|6.4832|46.8415
Laax GR|9.2581|46.8064
Lachen SZ|8.8524|47.1924
Laconnex|6.036|46.1556
Ladir|9.2027|46.7899
Lain|9.531|46.6984
Lajoux JU|7.136|47.279
Lalden|7.9003|46.3002
Lamboing|7.1362|47.1177
Lampenberg|7.7597|47.4268
Landikon|8.4621|47.3532
Landiswil|7.6782|46.9582
Landquart|9.557|46.9662
Landschlacht|9.2474|47.6263
Langenbruck|7.7681|47.3498
Langendorf|7.5154|47.2215
Langnau|8.5373|47.2877
Langnau b. Reiden|7.9621|47.2319
Langnau im Emmental|7.7883|46.9392
Langrickenbach|9.2473|47.5936
Langwies|9.7126|46.8206
Langwiesen|8.6607|47.6846
Lantsch/Lenz|9.5626|46.6854
Lanzenhäusern|7.3488|46.8422
Lanzenneunforn|8.9382|47.6235
Latterbach|7.5774|46.6643
Lauenen|7.3224|46.4247
Lauerz|8.5849|47.0323
Laufen|7.502|47.4224
Lauffohr|8.2312|47.5008
Laupen BE|7.2396|46.9033
Laupen ZH|8.9293|47.265
Laupersdorf|7.6529|47.3137
Lauperswil|7.7418|46.9645
Lausen|7.7591|47.4736
Lauterbrunnen|7.9078|46.5939
Lauwil|7.6758|47.3898
Lavey-Village|7.0182|46.22
Lavey-les-Bains|7.0158|46.2067
Lavigny|6.4046|46.5012
Lavin|10.1115|46.7678
Lax|8.1196|46.3889
Le Biolley|7.1371|46.0311
Le Bouveret|6.854|46.3829
Le Brassus|6.2123|46.584
Le Brocard|7.0513|46.0769
Le Bry|7.0843|46.7032
Le Bémont|7.0135|47.2637
Le Cerneux-Péquignot|6.6654|47.0163
Le Cerneux-Veusil|6.9573|47.1846
Le Chenit|6.2338|46.6047
Le Châble|7.2125|46.0801
Le Châtelard-près-Romont|6.9779|46.6776
Le Crêt|6.9099|46.6091
Le Day|6.3995|46.7164
Le Fays|7.0295|46.0725
Le Fuet|7.1821|47.2436
Le Guercet|7.0992|46.1043
Le Landeron|7.0702|47.0554
Le Lieu|6.2803|46.6462
Le Mont-sur-Lausanne|6.6354|46.5531
Le Mouret|7.1718|46.7487
Le Noirmont|6.9567|47.2244
Le Peuchapatte|6.9652|47.197
Le Pont|6.3256|46.6684
Le Prese|10.0789|46.293
Le Pâquier|7.0528|46.5951
Le Pâquier NE|6.9867|47.0989
Le Sentier|6.2315|46.606
Le Sépey|7.0512|46.3611
Le Trétien|6.9983|46.1017
Le Vaud|6.2355|46.4775
Leggia|9.1635|46.2629
Leibstadt|8.1757|47.5905
Leimbach AG|8.1696|47.2723
Leimbach TG|9.1869|47.5611
Leimiswil|7.7638|47.1501
Leissigen|7.7739|46.6541
Lenggenwil|9.1496|47.4754
Lengnau AG|8.3301|47.5211
Lengnau BE|7.3661|47.1821
Lengwil|9.1944|47.6246
Lenk|7.4417|46.4559
Lens|7.4462|46.2799
Lentigny|7.0037|46.7595
Lenzerheide|9.5584|46.728
Les Agettes|7.3753|46.2082
Les Arlaches|7.1279|45.9954
Les Avants|6.9437|46.4537
Les Bayards|6.5156|46.9156
Les Bioux|6.2716|46.6216
Les Bois|6.9049|47.1763
Les Brenets|6.706|47.0679
Les Breuleux|7.0055|47.2116
Les Charbonnières|6.315|46.6664
Les Clées|6.4627|46.7321
Les Condémines|7.2552|46.1765
Les Cullayes|6.7537|46.5731
Les Diablerets|7.1566|46.3511
Les Enfers|7.0473|47.2886
Les Geneveys-sur-Coffrane|6.8524|47.0147
Les Genevez JU|7.1294|47.2568
Les Granges (Salvan)|7.0221|46.1283
Les Haudères|7.5076|46.0827
Les Hauts-Geneveys|6.8726|47.0466
Les Marécottes|7.009|46.1129
Les Moulins|7.1071|46.4606
Les Neyres|6.9345|46.2532
Les Paccots|6.9466|46.522
Les Planchettes|6.7707|47.1067
Les Plans-sur-Bex|7.0903|46.257
Les Pommerats|6.9855|47.2712
Les Ponts-de-Martel|6.7317|46.9991
Les Posses-sur-Bex|7.0471|46.2713
Les Rasses|6.5402|46.8292
Les Reussilles|7.0838|47.2245
Les Sciernes-d'Albeuve|7.0351|46.4969
Les Thioleyres|6.8121|46.5406
Les Tuileries|6.6265|46.7984
Les Valettes|7.0751|46.0757
Les Verrières|6.4821|46.9045
Les Évouettes|6.8762|46.3638
Lessoc|7.0621|46.5052
Leuggelbach|9.0458|46.9774
Leuggern|8.2172|47.5798
Leuk|7.6353|46.317
Leukerbad|7.6267|46.3793
Leutwil|8.1731|47.3095
Leuzigen|7.4586|47.1747
Levron|7.1633|46.0992
Leysin|7.0149|46.3439
Leytron|7.2068|46.186
Libingen|9.0225|47.3293
Lichtensteig|9.0875|47.3231
Liddes|7.1865|45.9917
Liebistorf|7.1907|46.9073
Liedertswil|7.718|47.3916
Lieli|8.3997|47.3428
Lieli LU|8.2992|47.2079
Lienz|9.516|47.2775
Liesberg|7.4315|47.4039
Ligerz|7.1358|47.0845
Lignerolle|6.456|46.7408
Lignières|7.0661|47.0828
Limpach|7.4945|47.1088
Lindau|8.6723|47.4427
Linden|7.6771|46.8485
Linn|8.1309|47.4701
Linthal|8.9972|46.919
Littauerboden|8.2659|47.0645
Littenheid|9.008|47.4427
Lohn SH|8.6704|47.7557
Lohn-Ammannsegg|7.5268|47.1711
Lohnstorf|7.5098|46.8071
Lommis|8.9939|47.5167
Lonay|6.5206|46.5266
Longirod|6.2581|46.4944
Lossy|7.1107|46.8331
Lostallo|9.1956|46.3129
Lostorf|7.9462|47.3852
Lotzwil|7.7896|47.1904
Lourtier|7.2648|46.0499
Lovatens|6.8642|46.6918
Lovens|7.021|46.773
Loveresse|7.2357|47.2424
Loye|7.4743|46.2453
Luc (Ayent)|7.4178|46.2827
Lucens|6.839|46.7084
Luchsingen|9.037|46.9667
Lufingen|8.5944|47.4899
Lugnez|7.0982|47.4829
Lugnorre|7.0721|46.9501
Luins|6.2711|46.4428
Lully|6.0738|46.1644
Lully|6.8445|46.834
Lully VD|6.4647|46.5052
Lumbrein|9.137|46.6852
Lungern|8.1607|46.7857
Lupfig|8.2014|47.4397
Lupsingen|7.6939|47.4467
Lurtigen|7.1723|46.9286
Lussery-Villars|6.5272|46.6332
Lussy-sur-Morges|6.4509|46.5029
Luterbach|7.5839|47.2146
Luthern|7.9169|47.059
Lutzenberg|9.5616|47.4594
Luven|9.1989|46.7611
Lyssach|7.5819|47.0651
Längenbühl|7.5391|46.7576
Läufelfingen|7.8547|47.3958
Léchelles|7.0145|46.8285
Löhningen|8.551|47.7017
Lü|10.369|46.6226
Lüchingen|9.5533|47.386
Lüen|9.6125|46.8332
Lüscherz|7.1512|47.0459
Lüsslingen|7.5014|47.1914
Lüterkofen|7.5129|47.1629
Lüterswil|7.4395|47.1206
Lütisburg|9.0808|47.3945
Lütschental|7.9505|46.6376
Lützelflüh|7.6886|47.0093
L’Auberson|6.4617|46.8183
Madetswil|8.7925|47.4113
Madiswil|7.7981|47.1651
Madulain|9.9389|46.5869
Magden|7.8116|47.5284
Magglingen|7.2159|47.1403
Magnedens|7.0812|46.7424
Mahren|7.919|47.3809
Maienfeld|9.5309|47.0077
Maisprach|7.8427|47.5245
Maladers|9.5604|46.8363
Malans GR|9.5761|46.9822
Malans SG|9.4776|47.0913
Malapalud|6.6411|46.6212
Malix|9.5314|46.8119
Malleray|7.2719|47.2383
Maloja|9.6954|46.4016
Malters|8.1831|47.0384
Mammern|8.9157|47.6462
Mandach|8.1859|47.5468
Mannenbach-Salenstein|9.052|47.6723
Mannens|6.9691|46.7938
Mannried|7.3847|46.5665
Maracon|6.8728|46.55
Marbach LU|7.9012|46.8549
Marbach SG|9.5686|47.392
Marchissy|6.2469|46.488
Mariastein|7.49|47.4763
Marin-Epagnier|6.9999|47.0091
Marly|7.1602|46.7748
Marnand|6.8999|46.7565
Marsens|7.0641|46.6557
Marthalen|8.6501|47.6258
Martherenges|6.7532|46.6609
Martina|10.4633|46.8849
Martisberg|8.1006|46.3857
Maschwanden|8.4266|47.235
Mase|7.4314|46.1947
Masein|9.4269|46.7022
Maseltrangen|9.052|47.1906
Massongex|6.9879|46.2428
Massonnens|6.9753|46.6992
Mastrils|9.5425|46.9668
Mathod|6.5647|46.7668
Matran|7.0973|46.7862
Matt|9.1711|46.9597
Matten|7.4222|46.4968
Matten|7.8686|46.6799
Mattstetten|7.5138|47.0301
Mattwil|9.2067|47.578
Matzendorf|7.6292|47.3066
Matzingen|8.9341|47.52
Mauborget|6.6147|46.8559
Mauensee|8.0671|47.1685
Maules|6.9904|46.6379
Maur|8.6692|47.3403
Mauren TG|9.1569|47.5657
Mayoux|7.5831|46.2102
Mazembroz|7.1385|46.1526
Meggen|8.3734|47.0471
Meienberg|8.3748|47.1986
Meienried|7.338|47.1401
Meierhof|9.1002|46.7489
Meierskappel|8.4436|47.124
Meikirch|7.3635|47.0089
Meinier|6.2334|46.2467
Meinisberg|7.3464|47.1594
Meiniswil|7.7407|47.2313
Meiringen|8.1871|46.7286
Meisterschwanden|8.2277|47.295
Melchnau|7.8518|47.1825
Melchsee-Frutt|8.2695|46.7741
Melchtal|8.2892|46.8342
Mellikon|8.3517|47.5672
Mellingen|8.2747|47.4195
Mels|9.4193|47.0467
Meltingen|7.5898|47.3877
Menziken|8.1873|47.2409
Menzingen|8.5899|47.1783
Menznau|8.0401|47.0838
Merenschwand|8.3733|47.2607
Merishausen|8.61|47.7609
Merligen|7.7386|46.6964
Merlischachen|8.4072|47.0656
Mervelier|7.4985|47.3438
Merzligen|7.2494|47.0887
Mesocco|9.2325|46.3922
Messen|7.4474|47.0904
Mettau|8.1275|47.5639
Mettembert|7.322|47.3981
Mettendorf TG|8.9701|47.5773
Mettlen|9.1235|47.5311
Mettmenstetten|8.4637|47.2435
Metzerlen|7.4659|47.466
Mex VD|6.5538|46.5785
Mex VS|7|46.185
Meyriez|7.1068|46.9235
Middes|6.9492|46.7681
Mies|6.1723|46.306
Miex|6.867|46.3387
Mirchel|7.6481|46.8952
Misery|7.0676|46.852
Mission|7.5925|46.19
Missy|6.9698|46.8799
Mitlödi|9.0799|47.0115
Miège|7.5474|46.3112
Miécourt|7.1748|47.4271
Miéville|7.0291|46.1484
Mogelsberg|9.1358|47.3608
Moiry VD|6.4552|46.6486
Molinis|9.655|46.8265
Mollens|7.5201|46.3154
Mollens VD|6.3635|46.5772
Mollie-Margot|6.7506|46.5566
Mollis|9.0744|47.0934
Molondin|6.7493|46.7607
Moléson-sur-Gruyères|7.0371|46.5642
Mon|9.564|46.65
Monnaz|6.4794|46.5287
Mont-Tramelan|7.0523|47.2067
Mont-la-Ville|6.4078|46.6455
Mont-sur-Rolle|6.3366|46.471
Montagnier|7.2235|46.0747
Montagny-la-Ville|6.9954|46.818
Montagny-les-Monts|6.9907|46.8092
Montagny-près-Yverdon|6.6118|46.7915
Montalchez|6.7445|46.8976
Montana|7.4824|46.3126
Montana-Village|7.4891|46.2973
Montblesson|6.6801|46.5403
Montbovon|7.0437|46.4877
Montbrelloz|6.8858|46.8539
Montcherand|6.5102|46.7331
Montenol|7.1489|47.3509
Montet (Broye)|6.871|46.8152
Montet (Glâne)|6.8141|46.6439
Montezillon|6.8363|46.9867
Montfaucon|7.0513|47.2822
Montfavergier|7.0897|47.3095
Montherod|6.366|46.4986
Montignez|7.0582|47.487
Montlingen|9.5892|47.3345
Montmagny|7.0105|46.9266
Montmollin|6.8448|46.9946
Montpreveyres|6.7408|46.5813
Montricher|6.3758|46.6002
Montsevelier|7.5078|47.361
Montsoflo|7.1523|46.6889
Montévraz|7.177|46.7409
Moosleerau|8.0631|47.2692
Moosseedorf|7.4839|47.0164
Morcles|7.0364|46.2089
Morens FR|6.907|46.8438
Morgins|6.8581|46.2377
Morissen|9.1806|46.7299
Morlon|7.0854|46.6259
Moron|7.1874|47.2613
Morrens VD|6.6268|46.5905
Morschach|8.6192|46.9821
Mosen|8.2264|47.2439
Mosnang|9.04|47.3622
Moudon|6.8004|46.6681
Movelier|7.3181|47.4094
Muhen|8.0536|47.3408
Muldain|9.5257|46.6933
Mumpf|7.9208|47.5454
Mumpé Medel|8.8473|46.6895
Mund|7.9411|46.3153
Muntelier|7.1306|46.9386
Muolen|9.3237|47.5211
Muotathal|8.7658|46.9747
Mur (Vully) FR|7.0628|46.9445
Mur (Vully) VD|7.06|46.9441
Muraz|6.9266|46.2786
Murg|9.215|47.1137
Murgenthal|7.8365|47.2671
Muri|8.3378|47.2756
Muriaux|6.9795|47.246
Murist|6.8072|46.7906
Mutrux|6.7262|46.8825
Mutten|9.5|46.6781
Mâche|7.3916|46.1558
Mägenwil|8.2302|47.4122
Märstetten|9.0678|47.5926
Märwil|9.0748|47.5344
Ménières|6.8808|46.7831
Mézery-près-Donneloye|6.7263|46.7484
Mézières FR|6.9264|46.6784
Mézières VD|6.7706|46.5958
Môtier (Vully)|7.0841|46.9478
Môtiers NE|6.6108|46.9105
Mönchaltorf|8.7223|47.3128
Mönthal|8.144|47.5184
Mörel|8.0444|46.3551
Mörigen|7.2138|47.0846
Möriken AG|8.1823|47.4159
Mörschwil|9.4228|47.4676
Mötschwil|7.5686|47.0495
Mühlau|8.3887|47.2291
Mühleberg|7.2616|46.9534
Mühledorf BE|7.5386|46.8289
Mühledorf SO|7.4766|47.1355
Mühlehorn|9.1732|47.1169
Mühlethal|7.9796|47.3015
Mühlethurnen|7.5096|46.8141
Mülchi|7.4761|47.1007
Mülenen|7.6928|46.6399
Müllheim Dorf|9.002|47.602
Mülligen|8.2402|47.4572
Mümliswil|7.7039|47.3428
Münchenbuchsee|7.4505|47.0216
Münchenwiler|7.1255|46.9125
Münchringen|7.5207|47.0449
Münchwilen|7.963|47.5379
Münchwilen TG|8.9976|47.4778
Münster VS|8.2632|46.4871
Münsterlingen|9.233|47.6313
Müntschemier|7.1442|46.9962
Mürren|7.8929|46.5591
Müselbach|9.042|47.3913
Müstair|10.4466|46.6271
Müswangen|8.2889|47.2383
Nant|7.1037|46.9552
Naters|7.9884|46.3243
Nax|7.425|46.2268
Naz|6.6957|46.658
Nebikon|7.9738|47.1897
Neerach|8.4716|47.5112
Neftenbach|8.668|47.5282
Neirivue|7.0596|46.526
Nendaz|7.3051|46.1867
Nennigkofen|7.4942|47.1864
Nenzlingen|7.5622|47.4477
Neschwil|8.7879|47.4296
Nesselnbach|8.2921|47.3889
Nesslau|9.202|47.2226
Netstal|9.0529|47.0611
Neu St. Johann|9.1936|47.2314
Neudorf|8.2097|47.1771
Neuendorf|7.7971|47.2962
Neuenegg|7.3035|46.8955
Neuenhof|8.3226|47.4469
Neuenkirch|8.203|47.1002
Neuenschwand|7.7791|46.9052
Neuhaus SG|8.9465|47.2432
Neuheim|8.5751|47.2046
Neukirch|9.37|47.5286
Neunkirch|8.5001|47.69
Neuparadies|8.6877|47.6789
Neyruz FR|7.0648|46.7651
Neyruz-sur-Moudon|6.7873|46.6973
Nidau|7.2411|47.125
Nidfurn|9.0544|46.9863
Niederbipp|7.6933|47.2685
Niederbuchsiten|7.7714|47.2978
Niederbüren|9.2042|47.4661
Niederdorf|7.751|47.4051
Niedergesteln|7.7818|46.3134
Niederglatt ZH|8.503|47.4918
Niedergösgen|7.9927|47.3732
Niederhasli|8.4858|47.4813
Niederhelfenschwil|9.1856|47.4749
Niederhünigen|7.6387|46.8773
Niederlenz|8.1757|47.402
Niedermettlen|7.3282|46.8719
Niedermuhlern|7.4655|46.8615
Niederneunforn|8.7828|47.5957
Niederried bei Interlaken|7.9307|46.7191
Niederrohrdorf|8.3046|47.4254
Niederstetten|9.0835|47.4515
Niederstocken|7.5859|46.7073
Niederteufen|9.3734|47.3897
Niederurnen|9.0536|47.1256
Niederuzwil|9.1422|47.4452
Niederwald|8.1898|46.4359
Niederweningen|8.38|47.5076
Niederwil AG|8.2948|47.3764
Niederwil SG|9.1962|47.4378
Niederwil SO|7.5715|47.2517
Niederwil ZH|8.718|47.5787
Niederönz|7.6919|47.1847
Niederösch|7.6142|47.1175
Nierlet-les-Bois|7.0547|46.8217
Niouc|7.551|46.2708
Nods|7.0818|47.113
Noflen BE|7.5458|46.8058
Noiraigue|6.7249|46.9546
Noréaz|7.0282|46.8021
Nottwil|8.1319|47.1379
Novalles|6.5957|46.8285
Noville|6.8996|46.3817
Noës|7.5057|46.28
Nufenen|9.2436|46.5394
Nuglar|7.6937|47.4701
Nunningen|7.6197|47.394
Nuolen|8.8876|47.2037
Nussbaumen AG|8.2879|47.4885
Nussbaumen TG|8.829|47.6259
Nussberg|8.8068|47.4676
Nusshof|7.8048|47.4919
Nuvilly|6.831|46.783
Näfels|9.063|47.0998
Nänikon|8.6924|47.3696
Nöschikon|8.4928|47.4954
Nürensdorf|8.6479|47.4472
Ober-Lüchingen|9.5544|47.3901
Oberaach|9.2688|47.5573
Oberalikon|8.3592|47.199
Oberbalm|7.4026|46.8731
Oberbipp|7.661|47.2613
Oberbuchsiten|7.7652|47.3118
Oberburg|7.6256|47.039
Oberbussnang|9.0875|47.5487
Oberbözberg|8.1549|47.4975
Oberbüren|9.1611|47.4507
Oberdiessbach|7.6193|46.84
Oberdorf BL|7.7516|47.3938
Oberdorf NW|8.3856|46.9576
Oberdorf SO|7.5028|47.2299
Oberdürnten|8.8609|47.2787
Oberegg|9.5506|47.4229
Oberembrach|8.6186|47.4876
Oberems|7.6958|46.2817
Oberengstringen|8.4627|47.4092
Oberentfelden|8.0471|47.3568
Oberflachs|8.1295|47.4418
Obergerlafingen|7.584|47.1624
Obergesteln|8.3248|46.5138
Oberglatt|8.5204|47.4768
Obergoldbach|7.6724|46.9604
Obergösgen|7.9512|47.3641
Oberhallau|8.4784|47.7051
Oberhelfenschwil|9.1114|47.3557
Oberhittnau|8.824|47.3608
Oberhof|8.0068|47.4504
Oberhofen|7.6924|46.9012
Oberhofen|7.6687|46.7314
Oberhofen|8.8788|47.4339
Oberhofen AG|8.1316|47.5537
Oberhofen TG|9.1946|47.6191
Oberhünigen|7.6579|46.8808
Oberiberg|8.7834|47.0392
Oberkirch LU|8.1152|47.1557
Oberkulm|8.1216|47.2989
Oberlangenegg|7.7342|46.7998
Oberlindach|7.4279|47.0041
Oberlunkhofen|8.3905|47.3119
Obermeilen|8.655|47.2644
Obermumpf|7.9382|47.5293
Obernau|8.2536|47.0321
Oberneunforn|8.7678|47.606
Oberohringen|8.7095|47.5285
Oberried am Brienzersee|7.962|46.7375
Oberrieden|8.5762|47.2779
Oberriet SG|9.5675|47.3208
Oberrindal|9.1183|47.4078
Oberrohrdorf|8.3164|47.4218
Oberrüti|8.3954|47.1669
Oberschan|9.4756|47.0984
Oberschlatt|8.8473|47.4639
Oberschneisingen|8.3577|47.5228
Oberschrot|7.2834|46.7443
Obersiggenthal|8.2974|47.4931
Oberstammheim|8.7986|47.6318
Obersteckholz|7.8167|47.1988
Oberstetten|9.09|47.4479
Oberstocken|7.554|46.7178
Oberterzen|9.256|47.1024
Oberthal|7.674|46.9165
Oberurnen|9.0597|47.1153
Oberuzwil|9.1224|47.43
Oberwald|8.3521|46.5329
Oberwangen TG|8.9738|47.4299
Oberweningen|8.4057|47.5013
Oberwil|8.3844|47.3339
Oberwil|8.5088|47.149
Oberwil|8.716|47.5733
Oberwil|8.6403|47.4647
Oberwil bei Büren|7.4065|47.1301
Oberwil im Simmental|7.4358|46.6572
Oberzeihen|8.0853|47.4657
Oberägeri|8.6133|47.1347
Oberönz|7.6945|47.1799
Oberösch|7.6103|47.1079
Obfelden|8.4197|47.2618
Obstalden|9.1505|47.1171
Ochlenberg|7.7357|47.1502
Ocourt|7.0776|47.3514
Oekingen|7.6047|47.1785
Oensingen|7.711|47.2875
Oerlingen|8.6748|47.6254
Oeschenbach|7.7527|47.115
Oeschgen|8.0171|47.5191
Oetwil am See|8.7216|47.2703
Oetwil an der Limmat|8.3964|47.4278
Oey|7.578|46.6584
Ogens|6.7227|46.7111
Ohmstal|7.9527|47.1641
Ohringen|8.7063|47.5276
Oleyres|7.0384|46.8535
Ollon VD|6.995|46.2973
Olsberg|7.7836|47.5214
Oltingen|7.9349|47.4323
Onnens FR|7.037|46.775
Onnens VD|6.6885|46.8391
Opfertshofen SH|8.661|47.7771
Oppens|6.6923|46.7143
Oppligen|7.5955|46.8199
Orbe|6.5318|46.7242
Orges|6.5875|46.8082
Ormalingen|7.8755|47.4696
Orny|6.5256|46.6676
Oron-la-Ville|6.8275|46.5709
Oron-le-Châtel|6.8425|46.5756
Orpund|7.3031|47.1399
Orsières|7.1454|46.0301
Orsonnens|6.9949|46.716
Ortschwaben|7.3984|46.9948
Orvin|7.2127|47.1607
Orzens|6.683|46.7239
Ossingen|8.7283|47.6128
Osterfingen|8.4859|47.6628
Otelfingen|8.3892|47.4609
Othmarsingen|8.2163|47.4024
Ottenbach|8.4061|47.2817
Ottenhusen|8.3282|47.1646
Ottikon|8.7168|47.4355
Ottikon (Gossau ZH)|8.7804|47.2959
Oulens-sous-Echallens|6.5781|46.6433
Oulens-sur-Lucens|6.8088|46.7043
Ovronnaz|7.1724|46.199
Pagig|9.6383|46.838
Pailly|6.6745|46.7013
Palézieux|6.8304|46.555
Pampigny|6.4285|46.5807
Pany|9.7714|46.9284
Parpan|9.5598|46.7596
Paspels|9.4441|46.7487
Passugg|9.5475|46.8294
Paudex|6.6733|46.5057
Peist|9.6737|46.8328
Peney|6.5611|46.8027
Peney-le-Jorat|6.7281|46.6309
Pensier|7.1392|46.8437
Penthalaz|6.5252|46.6113
Penthaz|6.5404|46.5978
Penthéréaz|6.6036|46.6819
Perlen|8.3604|47.1098
Perly-Certoux|6.0918|46.1573
Perrefitte|7.3428|47.2754
Perroy|6.3643|46.4681
Peseux|6.8907|46.9887
Peyres-Possens|6.7072|46.6626
Pfaffhausen|8.6232|47.3659
Pfaffnau|7.8984|47.2274
Pfeffikon LU|8.1773|47.2494
Pfeffingen|7.589|47.458
Pfungen|8.6454|47.5161
Pfyn|8.9565|47.5959
Pfäfers|9.5012|46.9909
Pfäffikon ZH|8.782|47.3656
Pian San Giacomo|9.2269|46.4204
Pied du Château|7.0463|46.0793
Pieterlen|7.3362|47.175
Pigniu|9.1159|46.8095
Pitasch|9.2173|46.7313
Pizy|6.3523|46.4923
Plaffeien|7.2865|46.7414
Plagne|7.2881|47.1887
Plan-Conthey|7.3044|46.228
Plasselb|7.2517|46.7355
Pleigne|7.2924|47.4075
Pleujouse|7.2119|47.4122
Pohlern|7.538|46.7244
Poliez-Pittet|6.6826|46.6277
Poliez-le-Grand|6.6636|46.6378
Pompaples|6.5107|46.6666
Pomy|6.6664|46.7609
Pont|6.8538|46.5892
Pont de la Morge|7.314|46.2241
Pont-la-Ville|7.111|46.699
Pontenet|7.2546|47.2416
Ponthaux|7.0432|46.816
Pontresina|9.9043|46.49
Porsel|6.8667|46.6012
Port|7.2542|47.115
Portalban|6.956|46.9181
Posat|7.0564|46.7367
Poschiavo|10.0582|46.3264
Posieux|7.0977|46.7643
Prada|10.0727|46.3089
Praden|9.5816|46.8241
Pragg-Jenaz|9.706|46.9387
Prahins|6.7399|46.7347
Prangins|6.2488|46.3948
Pratval|9.4463|46.7315
Praz (Vully)|7.0972|46.9528
Praz-de-Fort|7.1251|45.9895
Pregny|6.1392|46.2352
Premier|6.4443|46.7048
Premploz|7.294|46.2424
Presinge|6.2564|46.2192
Prez-vers-Noréaz|7.0151|46.7859
Prez-vers-Siviriez|6.8737|46.6382
Pringy|7.0715|46.5813
Prolin|7.3966|46.1657
Provence|6.727|46.8915
Präz|9.4054|46.7423
Préverenges|6.5267|46.5184
Prévondavaux|6.7935|46.7277
Prévonloup|6.882|46.6999
Prêles|7.1309|47.0992
Puidoux|6.7824|46.5008
Puplinge|6.2317|46.2106
Péry|7.2463|47.1918
Quarten|9.2407|47.1072
Quinten|9.2162|47.13
Raat|8.4585|47.5457
Rabius|8.9588|46.7341
Radelfingen|7.2731|47.0219
Rafz|8.5403|47.6116
Rain|8.2564|47.1292
Ramiswil|7.6581|47.3455
Ramlinsburg|7.7649|47.4499
Ramosch|10.3823|46.8345
Ramsei|7.7079|46.9974
Ramsen|8.8116|47.7068
Rances|6.53|46.7603
Randa|7.7824|46.1003
Randogne|7.5016|46.3116
Ranflüh|7.7397|46.9884
Rans|9.4812|47.1345
Raperswilen|9.0424|47.633
Rapperswil BE|7.4103|47.0628
Raron|7.7996|46.3099
Ravetg|9.4185|46.7836
Ravoire|7.045|46.0958
Realp|8.502|46.5989
Rebeuvelier|7.4152|47.3244
Rebstein|9.5822|47.3985
Rebévelier|7.1918|47.2913
Recherswil|7.5943|47.1612
Rechthalten|7.2401|46.7675
Reckenwil|8.9911|47.6347
Reckingen|8.2432|46.4696
Reconvilier|7.2248|47.2358
Regensberg|8.4374|47.4828
Rehetobel|9.4804|47.4267
Reichenbach im Kandertal|7.6908|46.6236
Reichenburg|8.9754|47.1692
Reiden|7.973|47.246
Reidenbach|7.3777|46.6223
Reigoldswil|7.6918|47.3974
Reinach|8.1828|47.254
Reisiswil|7.8453|47.1644
Reitnau|8.0449|47.2513
Rekingen|8.3204|47.5707
Remaufens|6.8797|46.5276
Remetschwil|8.328|47.409
Remigen|8.1904|47.5164
Renan BE|6.9268|47.1262
Rennaz|6.9191|46.3757
Retschwil|8.2442|47.1961
Reuenthal|8.2026|47.6036
Reute AR|9.5727|47.4196
Reutigen|7.6237|46.6943
Reutlingen|8.7514|47.5283
Reverolle|6.4385|46.5416
Rheinau|8.6017|47.6439
Rheineck|9.5841|47.4706
Rheinklingen|8.8078|47.6745
Rheinsulz|8.091|47.5556
Rhäzüns|9.398|46.7989
Riaz|7.0616|46.6402
Richensee|8.2514|47.2203
Richenthal|7.9398|47.2139
Richigen|7.5823|46.9182
Ricken SG|9.0443|47.2626
Rickenbach BL|7.8513|47.4846
Rickenbach LU|8.1535|47.2213
Rickenbach SO|7.8572|47.3405
Rickenbach ZH|8.7963|47.5523
Rickenbach bei Schwyz|8.6669|47.0157
Rickenbach bei Wil|9.0507|47.4478
Ricketwil|8.7997|47.486
Riddes|7.2228|46.1719
Ried bei Kerzers|7.1856|46.9556
Ried-Brig|8.0167|46.315
Ried-Mörel|8.0322|46.3573
Rieden AG|8.3028|47.4837
Rieden SG|9.0483|47.2202
Riederalp|8.0335|46.3782
Riedern|9.0515|47.0499
Riedholz|7.5695|47.2311
Riedikon|8.7122|47.3321
Riedt|8.4711|47.5009
Riedt b. Erlen|9.2143|47.5451
Riein|9.2332|46.7444
Riemenstalden|8.6646|46.947
Riet (Neftenbach)|8.687|47.5364
Rietheim|8.2779|47.6008
Riex|6.7358|46.4935
Riffenmatt|7.3533|46.7653
Rifferswil|8.4972|47.2416
Riggenschwil|9.1538|47.4177
Riggisberg|7.4798|46.8107
Riken AG|7.8492|47.276
Rikon im Tösstal|8.7992|47.4448
Ringgenberg BE|7.8961|46.7044
Ringwil|8.8553|47.3149
Riniken|8.1877|47.494
Riod|7.3898|46.1614
Riom|9.5817|46.6093
Risch|8.4642|47.1329
Ritzingen|8.2238|46.4573
Rivaz|6.7787|46.4763
Rive Haute (Liddes)|7.1704|46.0068
Rizenbach|7.2269|46.9433
Roche|6.9309|46.3611
Roche-d'Or|6.954|47.3669
Rochefort|6.8085|46.9779
Roches|7.382|47.3019
Rocourt|6.957|47.3905
Rodels|9.4453|46.7361
Rodersdorf|7.4567|47.4806
Rofisbach|9.4524|47.226
Roggenburg|7.3402|47.4339
Roggliswil|7.8827|47.2112
Roggwil|7.8231|47.2411
Roggwil TG|9.3955|47.4998
Rohr|7.9538|47.41
Rohrbach|7.8151|47.1357
Rohrbachgraben|7.7984|47.1184
Rolle|6.338|46.4602
Romainmôtier|6.4612|46.6933
Romairon|6.6394|46.8499
Romanel-sur-Lausanne|6.6056|46.5621
Romanel-sur-Morges|6.5101|46.5564
Romanens|6.9733|46.6519
Rombach|8.0483|47.4038
Romont BE|7.3408|47.1892
Romont FR|6.9156|46.692
Romoos|8.0283|47.0115
Rona|9.6252|46.5603
Rongellen|9.4458|46.6768
Root|8.3911|47.1154
Ropraz|6.7516|46.6153
Rorbas|8.5771|47.5303
Rorschacherberg|9.4945|47.4687
Rossa|9.1265|46.3734
Rossemaison|7.3432|47.3458
Rossenges|6.7765|46.652
Rossens FR|7.1032|46.7204
Rossinière|7.083|46.4675
Rossrüti|9.0596|47.4737
Rosswald|8.0427|46.3045
Rothenbrunnen|9.4273|46.7684
Rothenburg|8.2724|47.094
Rothenfluh|7.9146|47.4609
Rothenhausen|9.1007|47.5497
Rothenthurm|8.6749|47.1047
Rothrist|7.8826|47.3029
Rottenschwil|8.3639|47.3141
Rougemont|7.2107|46.49
Roumaz|7.3481|46.2468
Roveredo GR|9.125|46.2349
Rovray|6.7644|46.785
Rubigen|7.5445|46.8989
Rudolfingen|8.6739|47.6408
Rudolfstetten|8.3794|47.3695
Rue|6.8215|46.6199
Rueras|8.7522|46.6766
Rueun|9.1497|46.7791
Rueyres|6.6926|46.6938
Rueyres-Saint-Laurent|7.034|46.7159
Rueyres-les-Prés|6.9164|46.8593
Rufi|9.0497|47.1801
Rumein|9.1644|46.711
Rumendingen|7.6431|47.1055
Rumisberg|7.6412|47.2634
Rupperswil|8.1274|47.4027
Ruppoldsried|7.4243|47.0875
Ruschein|9.192|46.7853
Russikon|8.7766|47.3948
Russin|6.013|46.1876
Russy|7.0013|46.8421
Ruswil|8.1262|47.0839
Rutschwil|8.7306|47.5565
Rämismühle|8.8194|47.4405
Räterschen|8.7974|47.4988
Réchy|7.4953|46.2613
Réclère|6.922|47.3756
Römerswil LU|8.2442|47.1689
Röschenz|7.476|47.4239
Röthenbach|7.6814|47.2054
Röthenbach im Emmental|7.7436|46.8537
Rüderswil|7.7227|46.9829
Rüdlingen|8.5722|47.579
Rüdtligen|7.5688|47.0874
Rüeggisberg|7.4397|46.8215
Rüegsau|7.6727|47.0252
Rüegsauschachen|7.6618|47.0183
Rüegsbach|7.691|47.035
Rüeterswil|8.9893|47.2585
Rüfenach|8.2057|47.5081
Rümikon|8.3756|47.5659
Rümikon|8.7831|47.5032
Rümlang|8.5299|47.4507
Rümligen|7.4961|46.8308
Rümlingen|7.8498|47.4244
Rünenberg|7.8813|47.4321
Rüschegg|7.4037|46.7713
Rüschegg Gambach|7.3755|46.7765
Rüschegg Heubach|7.4066|46.7823
Rüschegg-Graben|7.4028|46.7953
Rüschlikon|8.5547|47.3075
Rüte|9.4571|47.3037
Rüthi (Rheintal)|9.5372|47.2956
Rüti|9.0157|46.9371
Rüti bei Büren|7.4064|47.1512
Rüti bei Lyssach|7.5779|47.0555
Rüti bei Riggisberg|7.4505|46.7828
Rütihof|8.2693|47.4383
Rütschelen|7.7739|47.1732
Rüttenen|7.5308|47.2316
S-chanf|9.9855|46.6125
Saanen|7.2616|46.4898
Saanenmöser|7.3118|46.5182
Saas im Prättigau|9.8085|46.9108
Saas-Almagell|7.9582|46.0939
Saas-Balen|7.9282|46.154
Saas-Fee|7.9247|46.1073
Saas-Grund|7.937|46.1278
Sachseln|8.2392|46.8689
Sack|8.7616|47.3317
Safenwil|7.9842|47.3188
Safien Platz|9.3161|46.6818
Safnern|7.3221|47.1501
Sagogn|9.2577|46.7919
Saicourt|7.2072|47.2436
Saignelégier|6.9964|47.2558
Saillon|7.1849|46.1716
Saint-Aubin-Sauges|6.7738|46.8946
Saint-Barthélemy|6.6002|46.6356
Saint-Blaise|6.9879|47.0131
Saint-Brais|7.1126|47.3053
Saint-Cergue|6.1581|46.4461
Saint-Cierges|6.735|46.6903
Saint-George|6.2603|46.5138
Saint-Germain|7.3502|46.2507
Saint-Gingolph|6.8039|46.393
Saint-Imier|6.9972|47.1518
Saint-Luc|7.5965|46.2206
Saint-Légier-La Chiésaz|6.876|46.4723
Saint-Léonard|7.4204|46.2547
Saint-Maurice|7.0045|46.2198
Saint-Oyens|6.3064|46.498
Saint-Pierre-de-Clages|7.237|46.1921
Saint-Prex|6.4586|46.4809
Saint-Saphorin|6.7959|46.4732
Saint-Saphorin-sur Morges|6.4868|46.5465
Saint-Triphon|6.9785|46.2926
Sainte-Croix|6.5009|46.8225
Saland|8.8543|47.3917
Salavaux|7.0221|46.9172
Salenstein|9.0592|47.6695
Salez|9.501|47.2368
Salgesch|7.5699|46.3116
Salins|7.3571|46.2111
Salmsach|9.3719|47.5536
Salouf|9.5753|46.6244
Salvan|7.0208|46.122
Salvenach|7.1507|46.9113
Samedan|9.8746|46.5332
Samnaun|10.3601|46.9443
Samstagern|8.6776|47.1922
San Bernardino|9.1923|46.4627
San Carlo|10.06|46.3415
San Vittore|9.1062|46.239
Sankt Antoni|7.2607|46.8206
Sankt Antönien|9.8135|46.9697
Sankt German|7.8216|46.3127
Sankt Niklaus|7.8025|46.177
Sankt Peterzell|9.1763|47.3177
Sankt Silvester|7.2193|46.7411
Sankt Urban|7.8385|47.2322
Santa Maria in Calanca|9.1443|46.2634
Sargans|9.4402|47.0483
Sarmenstorf|8.2485|47.3099
Sarn|9.4099|46.72
Sarreyer|7.2511|46.063
Sarzens|6.8497|46.682
Sassel|6.8571|46.7766
Satigny|6.0331|46.2158
Sattel|8.6335|47.081
Saubraz|6.3302|46.5145
Saulcy|7.154|47.3016
Saules|6.9396|47.0381
Saules BE|7.2189|47.2449
Savagnier|6.9566|47.0504
Savigny|6.7316|46.5384
Savièse|7.3478|46.2535
Savognin|9.598|46.5969
Sax|9.4573|47.2314
Saxeten|7.8328|46.637
Saxon|7.1807|46.1453
Saxonne (Ayent)|7.4063|46.2795
Saxé|7.1317|46.1494
Says|9.5771|46.9038
Schachen|8.1436|47.0359
Schachen b. Reute|9.5605|47.4257
Schafhausen|7.6557|46.9955
Schafisheim|8.1432|47.3781
Schalchen|8.8264|47.4072
Schalunen|7.5255|47.1097
Schangnau|7.8611|46.8277
Scharans|9.4597|46.7181
Scharnachtal|7.698|46.6149
Schattdorf|8.6509|46.8637
Schattenhalb|8.1922|46.7174
Scheid|9.4488|46.7767
Schelten|7.553|47.3313
Schenkon|8.1324|47.1775
Scherz|8.184|47.4463
Scherzingen|9.2214|47.633
Scheunen|7.4598|47.0708
Scheuren|7.3183|47.133
Schiers|9.69|46.9689
Schindellegi|8.7112|47.1756
Schinznach Bad|8.1677|47.4515
Schinznach Dorf|8.1423|47.4468
Schlans|9.0151|46.7531
Schlatt|8.2138|47.5651
Schlatt TG|8.704|47.6619
Schlattingen|8.7694|47.6662
Schleinikon|8.3972|47.4972
Schleitheim|8.4846|47.7489
Schlierbach|8.111|47.2241
Schlossrued|8.0879|47.2906
Schlosswil|7.6074|46.9084
Schluein|9.2283|46.7886
Schmerikon|8.9416|47.2256
Schmidighischere|8.1842|46.3645
Schmiedrued|8.1034|47.2701
Schmitten|9.6729|46.6876
Schmitten FR|7.2474|46.8561
Schnaus|9.1799|46.7766
Schneisingen|8.3645|47.5184
Schnottwil|7.3912|47.1098
Schocherswil|9.2664|47.5374
Schongau|8.2662|47.2678
Schottikon|8.812|47.4996
Schuders|9.7392|46.9926
Schupfart|7.9658|47.5145
Schwaderloch|8.1435|47.5854
Schwadernau|7.3044|47.129
Schwanden|7.402|47.0364
Schwanden|7.724|46.7381
Schwanden|8.0551|46.7589
Schwanden|9.0714|46.9956
Schwanden im Emmental|7.6947|46.9872
Schwarzenbach LU|8.2119|47.2318
Schwarzenbach SG|9.0764|47.4422
Schwarzenberg|8.1735|47.0146
Schwarzenburg|7.3412|46.8179
Schwarzenegg|7.7155|46.7967
Schwarzenmatt|7.3689|46.6237
Schwarzhäusern|7.7669|47.2524
Schwarzsee|7.2884|46.6703
Schwellbrunn|9.2491|47.3523
Schwende|9.4346|47.3007
Schwendibach|7.6585|46.7691
Schwerzenbach|8.6522|47.3816
Schwyzerbrugg|8.7167|47.15
Schwändi|9.0671|47.0055
Schänis|9.0467|47.1592
Schöfflisdorf|8.4162|47.4999
Schöftland|8.0528|47.3055
Schönbühl|7.5005|47.0168
Schönenbaumgarten|9.2309|47.6138
Schönenberg|8.6416|47.1937
Schönenberg an der Thur|9.1987|47.5213
Schönenbuch|7.502|47.5373
Schönengrund|9.2268|47.328
Schönenwerd|8.0054|47.3722
Schönholzerswilen|9.1392|47.5166
Schönried|7.2866|46.5035
Schötz|7.9885|47.1698
Schübelbach|8.9288|47.1727
Schüpbach|7.736|46.9273
Schüpfen|7.3779|47.0394
Schüpfheim|8.018|46.9517
Schüpfheim|8.4667|47.5374
Scuol|10.2996|46.7977
Sedrun|8.7762|46.6809
Seeberg|7.6625|47.1546
Seedorf BE|7.3116|47.035
Seedorf UR|8.6116|46.8822
Seegräben|8.771|47.3421
Seehof|7.5183|47.305
Seelisberg|8.5858|46.978
Seelmatten|8.8937|47.4546
Seengen|8.2079|47.3253
Seewen SO|7.6583|47.4355
Seewen SZ|8.6304|47.0295
Seewil|7.4089|47.0478
Seewis Dorf|9.6365|46.9885
Seewis im Prättigau|9.6368|46.982
Seftigen|7.5396|46.7888
Seigneux|6.8786|46.7274
Seiry|6.8303|46.8127
Seleute|7.1132|47.3664
Selkingen|8.2135|46.4539
Seltisberg|7.7154|47.4598
Selzach|7.4549|47.2055
Sembrancher|7.1517|46.0785
Sempach|8.192|47.1354
Semsales|6.9291|46.574
Senarclens|6.4868|46.6005
Sennhof|8.7598|47.4673
Sennwald|9.5038|47.2615
Sensine|7.3066|46.2404
Sent|10.3377|46.817
Senèdes|7.1421|46.7424
Seon|8.1594|47.346
Sergey|6.4996|46.7505
Serneus|9.8389|46.8897
Servion|6.7845|46.5768
Seuzach|8.7338|47.5346
Sevelen|9.4869|47.1206
Sevgein|9.221|46.7655
Siat|9.1631|46.7908
Siblingen|8.5198|47.7151
Siebnen|8.8987|47.1755
Siegershausen|9.1678|47.6103
Siglistorf|8.3809|47.5454
Signau|7.7256|46.9189
Signy|6.2018|46.3907
Sigriswil|7.7161|46.7164
Sihlbrugg|8.5766|47.2179
Silenen|8.6695|46.7921
Sils im Domleschg|9.4539|46.7002
Sils im Engadin|9.7638|46.4287
Silvaplana|9.7959|46.4599
Simplon Dorf|8.0563|46.1956
Sins|8.3946|47.191
Sirnach|8.9934|47.4614
Siselen|7.1883|47.0325
Sisikon|8.6211|46.9493
Sissach|7.8126|47.4635
Sisseln|7.9894|47.5535
Sitterdorf|9.2459|47.5026
Siviriez|6.877|46.6577
Soazza|9.2216|46.3662
Soglio|9.5399|46.3421
Som-la-Proz|7.1318|46.0191
Sommentier|6.9124|46.6384
Sommeri|9.2901|47.5673
Sommerseili|8.0266|46.3547
Sonceboz-Sombeval|7.1706|47.1968
Sonnental|9.1358|47.4592
Sonterswil|9.0782|47.6215
Sonvilier|6.9665|47.1391
Sool|9.0855|47.0002
Soral|6.0438|46.1444
Sorens|7.0612|46.6702
Sornard|7.3033|46.1883
Sornetan|7.2172|47.2751
Sorte|9.1844|46.2926
Sorvilier|7.3048|47.2387
Sottens|6.7421|46.6555
Soubey|7.0486|47.3082
Souboz|7.2439|47.2746
Soulce|7.2702|47.304
Soyhières|7.3697|47.3901
Speicher|9.4425|47.4126
Spiringen|8.7276|46.8727
Spitzen|8.62|47.2106
Splügen|9.3234|46.5531
Sporz|9.5409|46.7136
St-Aubin FR|6.9802|46.89
St-Jean VS|7.5856|46.1961
St-Livres|6.3865|46.5089
St-Martin FR|6.8691|46.5763
St-Martin VS|7.4422|46.1734
St-Romain (Ayent)|7.412|46.2835
St-Sulpice NE|6.5639|46.9095
St-Sulpice VD|6.5581|46.5101
St-Ursanne|7.1539|47.3646
St. Gallenkappel|8.9675|47.2452
St. Margarethen TG|9.0008|47.4886
St. Margrethen SG|9.641|47.451
St. Pantaleon|7.691|47.4602
St. Pelagiberg|9.2999|47.4873
St. Peter|9.6469|46.8334
St. Stephan|7.3962|46.5087
St. Ursen|7.2183|46.79
Sta. Maria Val Müstair|10.4233|46.6013
Staad|7.4064|47.1642
Staad SG|9.5369|47.4803
Stad|9.0849|47.6736
Stadel|8.7611|47.5347
Stadel b. Niederglatt|8.4676|47.5281
Staffelbach|8.0419|47.2835
Stalden|8.7837|46.9771
Stalden (Sarnen)|8.2113|46.887
Stalden VS|7.8704|46.2326
Staldenried|7.8834|46.2296
Stallikon|8.4901|47.3269
Stampa|9.5906|46.3433
Stansstad|8.3374|46.9798
Starrkirch-Wil|7.9251|47.3465
Staubhusen|9.1572|47.4651
Staufen|8.1665|47.38
Stechelberg|7.9022|46.545
Steckborn|8.9815|47.6653
Steg VS|7.7486|46.3145
Steg im Tösstal|8.9351|47.3514
Stein|7.954|47.5451
Stein AR|9.3431|47.3726
Stein SG|9.2283|47.1992
Stein am Rhein|8.8597|47.6597
Steinach|9.4391|47.5006
Steinebrunn|9.3431|47.534
Steinegg|9.4314|47.3213
Steinen|8.6108|47.0501
Steinerberg|8.5865|47.0562
Steinmaur|8.4555|47.499
Stels|9.7152|46.9657
Sternenberg|8.9114|47.3871
Stetten AG|8.3074|47.3995
Stetten SH|8.6591|47.7368
Stettfurt|8.9545|47.525
Stettlen|7.5252|46.9583
Stierva|9.542|46.6637
Stilli|8.2315|47.5151
Stolzenberg|9.1487|47.4274
Stoos|8.6666|46.9774
Strengelbach|7.929|47.279
Strohwilen|9.0161|47.5522
Studen|8.8363|47.0742
Studen BE|7.3015|47.1117
Stüsslingen|7.9713|47.3929
Suberg|7.3387|47.0606
Subingen|7.6159|47.1939
Suchy|6.5994|46.7232
Suen (St-Martin)|7.4372|46.1804
Sufers|9.3664|46.5707
Sugiez|7.1127|46.9617
Sugnens|6.6719|46.655
Sulgen|9.1817|47.5453
Sullens|6.5661|46.5931
Sulz|8.0962|47.5347
Sulz|8.7895|47.5388
Sulz LU|8.2844|47.2211
Sulzbach|8.7461|47.3275
Sumiswald|7.745|47.0286
Sumvitg|8.9385|46.7284
Sundlauenen|7.7937|46.6863
Sur|9.6311|46.5211
Surava|9.6126|46.6655
Surcuolm|9.1438|46.758
Surlej|9.8118|46.4578
Surpierre|6.8608|46.7446
Surrein|8.9486|46.7221
Susch|10.0797|46.7494
Suscévaz|6.578|46.7642
Susten|7.6406|46.3109
Sutz-Lattrigen|7.215|47.0988
Syens|6.7783|46.6457
Sâles (Gruyère)|6.9744|46.6366
Säriswil|7.3346|46.9912
Sédeilles|6.9344|46.7482
Sévaz|6.8746|46.8383
Sévery|6.4388|46.5759
Sézegnin|6.0105|46.144
Sézenove|6.0571|46.1637
Sörenberg|8.0349|46.8222
Tafers|7.2168|46.8153
Tagelswangen|8.671|47.4303
Tamins|9.4065|46.8293
Tann|8.8536|47.2714
Tannay|6.1757|46.309
Tannenboden|9.2853|47.0935
Tannenheim|9.3024|47.0903
Tarasp|10.2608|46.778
Tartar|9.4192|46.7198
Tartegnin|6.3157|46.4667
Tatroz|6.8683|46.5259
Tavanasa|9.0593|46.7546
Tavannes|7.1987|47.2201
Tecknau|7.8833|47.4501
Tegerfelden|8.2859|47.5608
Tenna|9.339|46.747
Tenniken|7.8117|47.4364
Tentlingen|7.1984|46.7698
Termen|8.0227|46.3284
Territet|6.9246|46.425
Tersnaus|9.1842|46.6918
Teufen AR|9.3947|47.3928
Teufen ZH|8.5678|47.5504
Teufenthal AG|8.1152|47.3301
Teuffenthal bei Thun|7.7107|46.7689
Thal|9.563|47.4694
Thalheim|8.1|47.4367
Thalheim an der Thur|8.7539|47.5786
Thayngen|8.7062|47.747
Theilingen|8.767|47.4215
Thel|7.6527|46.3246
Thielle|7.0302|47.0218
Thierachern|7.575|46.7543
Thierrens|6.755|46.7034
Thundorf|8.9636|47.5456
Thunstetten|7.7583|47.2024
Thörigen|7.7288|47.1733
Thürnen|7.8295|47.4557
Tiefencastel|9.5765|46.6616
Tinizong|9.6172|46.5828
Titterten|7.7172|47.4015
Tobel|9.0316|47.5153
Toffen|7.4919|46.8597
Tolochenaz|6.4734|46.5047
Tomils|9.4423|46.7621
Torgon|6.8765|46.3202
Torny-le-Grand|6.9653|46.7708
Trachselwald|7.7386|47.0168
Trachslau|8.7254|47.0995
Tramelan|7.103|47.2237
Trasadingen|8.4304|47.668
Travers|6.6764|46.9413
Treiten|7.1624|47.0089
Trey|6.9252|46.7693
Treycovagnes|6.6093|46.7739
Treytorrens|6.8004|46.7731
Treyvaux|7.1364|46.7274
Triboltingen|9.1092|47.6613
Triengen|8.0768|47.2352
Trient|6.9954|46.056
Trimbach|7.9023|47.3631
Trimmis|9.5634|46.8971
Trimstein|7.581|46.9047
Trin|9.3622|46.8282
Trin Mulin|9.3405|46.8327
Trogen|9.4651|47.408
Trogne (St-Martin)|7.4513|46.1686
Troinex|6.1478|46.1616
Troistorrents|6.9162|46.2286
Trub|7.879|46.9418
Trubschachen|7.8467|46.9229
Trun|8.9897|46.7434
Trungen|9.022|47.4789
Truttikon|8.7277|47.6296
Trélex|6.2049|46.415
Trübbach|9.4819|47.0728
Trüllikon|8.6934|47.6377
Tschappina|9.3827|46.6872
Tscheppach|7.4798|47.1469
Tscherlach|9.3336|47.1192
Tschiertschen|9.6066|46.8174
Tschierv|10.3356|46.6266
Tschlin|10.4253|46.8692
Tschugg|7.0764|47.0263
Tufertschwil|9.098|47.3939
Tuggen|8.9425|47.2023
Turbenthal|8.8485|47.4368
Turgi|8.2519|47.4932
Turtmann|7.7018|46.3011
Tuttwil|8.9438|47.4838
Twann|7.1548|47.094
Tägerig|8.2776|47.4049
Tägerschen|9.0302|47.5085
Tägertschi|7.5856|46.8763
Tägerwilen|9.1311|47.6564
Täsch|7.777|46.0677
Täuffelen|7.1993|47.0683
Törbel|7.8515|46.2385
Tübach|9.4509|47.4858
Tüscherz|7.193|47.1133
Udligenswil|8.3997|47.091
Ueberstorf|7.3114|46.8651
Uebeschi|7.5543|46.7388
Ueken|8.0486|47.4845
Uerkheim|8.0253|47.3052
Uesslingen|8.8318|47.5808
Uetendorf|7.5694|46.7741
Uetikon am See|8.6831|47.2694
Uetliburg SG|9.0263|47.2411
Uettligen|7.386|46.9878
Uezwil|8.2759|47.3172
Uf Ibrig|8.6793|47.0012
Uffikon|8.0188|47.2121
Ufhusen|7.8956|47.1166
Uhwiesen|8.6351|47.671
Uitikon|8.4531|47.3706
Ulisbach|9.1014|47.2865
Ulmiz|7.2006|46.9321
Ulrichen|8.305|46.5066
Umiken|8.1893|47.4825
Undervelier|7.2241|47.3033
Unterbach|8.113|46.7391
Unterbäch VS|7.7999|46.2853
Untereggen|9.4497|47.4516
Unterems|7.6962|46.2923
Unterendingen|8.2891|47.547
Unterengstringen|8.4491|47.4131
Unterentfelden|8.0424|47.367
Unterhörstetten|8.9793|47.6184
Unteriberg|8.8035|47.0598
Unterkulm|8.1147|47.3104
Unterlangenegg|7.6991|46.7969
Unterlunkhofen|8.3805|47.3222
Unterramsern|7.4824|47.1192
Unterrindal|9.0903|47.4087
Unterschlatt|8.8282|47.4699
Unterschottikon|8.8117|47.5007
Unterschächen|8.7704|46.8631
Unterseen|7.8496|46.6872
Untersiggenthal|8.2575|47.4992
Unterstammheim|8.7907|47.639
Untersteckholz|7.8439|47.2062
Unterterzen|9.2523|47.1139
Untervaz|9.5348|46.9286
Unterwasser|9.309|47.1978
Unterägeri|8.5845|47.1374
Uors|9.1825|46.7008
Urmein|9.4019|46.6917
Urnerboden|8.9018|46.8895
Urnäsch|9.2834|47.3179
Ursenbach|7.7712|47.1369
Ursins|6.6683|46.7349
Ursprung|8.157|47.4833
Ursy|6.836|46.635
Urtenen|7.5016|47.0271
Uttigen|7.5792|46.7937
Uttwil|9.3404|47.5836
Utzenstorf|7.5578|47.1294
Uvrier|7.4164|46.2498
Uznach|8.9856|47.2251
Val-d'Illiez|6.8928|46.204
Valangin|6.9073|47.0158
Valbella|9.5542|46.7458
Valchava|10.4074|46.6007
Valendas|9.2816|46.7874
Valeyres|6.6553|46.7458
Valeyres-sous Montagny|6.6106|46.7984
Valeyres-sous-Rances|6.5249|46.7528
Vallamand|7.0401|46.93
Vallon|6.9516|46.8825
Vallorbe|6.3792|46.712
Vals|9.1805|46.6166
Vandoeuvres|6.2025|46.2214
Varen|7.6078|46.3187
Vattiz|9.1591|46.7069
Vauderens|6.8507|46.6209
Vauffelin|7.299|47.1873
Vaugondry|6.6369|46.8466
Vaulion|6.3894|46.6884
Vaulruz|6.9882|46.6208
Vaumarcus|6.7525|46.8772
Vechigen|7.5629|46.9494
Vechigen Dorf|7.561|46.9462
Vehweid|7.5229|46.8886
Vella|9.1731|46.7193
Vellerat|7.371|47.3191
Veltheim AG|8.1461|47.4377
Vendlincourt|7.1485|47.4513
Vens|7.1265|46.0883
Venthône|7.5291|46.3068
Verbier|7.2287|46.0961
Verdabbio|9.157|46.2684
Vermes|7.4742|47.3288
Vernamiège|7.4313|46.211
Vernay|6.8874|46.8746
Vernayaz|7.0394|46.1365
Vers-chez-les-Blanc|6.6929|46.5534
Versam|9.3364|46.7928
Vessy|6.1586|46.1723
Vex|7.3983|46.2114
Veyras|7.5367|46.3032
Veyrier|6.1857|46.1668
Veysonnaz|7.3363|46.1955
Veytaux|6.9276|46.4216
Vich|6.2505|46.4294
Vicosoprano|9.6217|46.3507
Vicques|7.413|47.3487
Vignogn|9.1557|46.6986
Villa (Evolène)|7.5124|46.1068
Villarbeney|7.1096|46.6293
Villarepos|7.0729|46.8835
Villargiroud|7.0016|46.7041
Villarimboud|6.9613|46.7389
Villarlod|7.0219|46.7052
Villars-Bramard|6.899|46.7192
Villars-Burquin|6.6279|46.8471
Villars-Epeney|6.697|46.7817
Villars-Mendraz|6.7293|46.6462
Villars-Sainte-Croix|6.5616|46.5676
Villars-Tiercelin|6.7045|46.6254
Villars-le-Comte|6.799|46.7106
Villars-le-Grand|6.9902|46.9056
Villars-le-Terroir|6.6387|46.6569
Villars-sous-Champvent|6.5833|46.7861
Villars-sous-Mont|7.069|46.5397
Villars-sous-Yens|6.4286|46.5102
Villars-sur-Ollon|7.0553|46.2978
Villarsel|7.1694|46.7627
Villarsel-le-Gibloux|7.0161|46.7141
Villarsiviriaux|7.0107|46.6995
Villarvolard|7.1085|46.6455
Villarzel|6.9119|46.7479
Villaz-St-Pierre|6.9571|46.7207
Villeneuve|6.9248|46.3966
Villeneuve FR|6.8707|46.7482
Villeret|7.0178|47.1583
Villette|7.2128|46.0824
Villette (Lavaux)|6.7095|46.4945
Villiers|6.9713|47.0746
Villigen|8.2147|47.5263
Villmergen|8.2449|47.3472
Villnachern|8.1605|47.4722
Villy|7.226|46.1517
Vilters|9.4505|47.0254
Vinelz|7.1105|47.0328
Vinzel|6.2794|46.4476
Vionnaz|6.9|46.3112
Visperterminen|7.903|46.259
Vissoie|7.5854|46.2153
Vitznau|8.4847|47.0091
Vnà|10.3633|46.8434
Vogelbuch|7.2239|46.9466
Volken|8.6251|47.5746
Vollèges|7.1697|46.088
Vordemwald|7.9009|47.2767
Vorderthal|8.9009|47.122
Vouvry|6.8887|46.3372
Vrin|9.0984|46.6556
Vuadens|7.0233|46.6174
Vuarmarens|6.8271|46.6448
Vuarrens|6.6476|46.6863
Vucherens|6.777|46.6247
Vufflens-la-Ville|6.5387|46.5784
Vufflens-le-Château|6.4691|46.5264
Vugelles|6.5757|46.8239
Vuibroye|6.8053|46.5718
Vuippens|7.0738|46.6587
Vuissens|6.7654|46.7377
Vuisternens-devant-Romont|6.9292|46.6531
Vuisternens-en-Ogoz|7.055|46.7085
Vuiteboeuf|6.5494|46.8074
Vulliens|6.7928|46.6213
Vullierens|6.4816|46.5731
Vättis|9.4415|46.9098
Vérossaz|6.9841|46.2129
Vésenaz|6.1982|46.2399
Vétroz|7.2813|46.2253
Waag|8.8008|47.0467
Wachseldorn|7.7241|46.8185
Wagen|8.8871|47.2315
Wagenhausen|8.8481|47.6598
Wahlen b. Laufen|7.5149|47.4021
Wahlendorf|7.3368|47.0049
Wahlern|7.3531|46.8271
Walchwil|8.5148|47.1005
Wald|7.4637|46.8853
Wald|9.2231|47.3287
Wald AR|9.4917|47.4149
Walde AG|8.1107|47.2626
Walde SG|9.0108|47.2707
Waldegg|8.4609|47.3623
Waldenburg|7.7485|47.3834
Waldkirch|9.285|47.4698
Waldstatt|9.2838|47.3563
Walenstadt|9.314|47.1229
Walenstadtberg|9.2904|47.1375
Walkringen|7.6204|46.9474
Wallbach|8.1567|47.4635
Wallbach AG|7.9028|47.5599
Wallenwil|8.9565|47.4571
Walliswil bei Niederbipp|7.6918|47.2357
Walliswil bei Wangen|7.6851|47.2311
Walperswil|7.2269|47.0598
Waltalingen|8.7791|47.622
Waltensburg/Vuorz|9.116|46.7767
Waltenschwil|8.3025|47.3345
Waltenstein|8.8207|47.4791
Walterswil|7.9654|47.3245
Walterswil BE|7.7768|47.1127
Walzenhausen|9.6018|47.4507
Wangen SZ|8.8954|47.1923
Wangen an der Aare|7.6552|47.2353
Wangen b. Olten|7.8708|47.3418
Wangen bei Dübendorf|8.6457|47.4108
Wangenried|7.6586|47.2169
Wangs|9.4325|47.0326
Wanzwil|7.6932|47.2002
Warth|8.8739|47.5842
Wasen|7.7944|47.0429
Wasen|8.3961|47.5032
Wassen|8.5996|46.7069
Wasterkingen|8.4707|47.59
Watt|9.1599|47.4319
Wattenwil|7.5077|46.7692
Wattwil|9.0871|47.3004
Wauwil|8.0262|47.1843
Wavre|7.0222|47.0255
Weesen|9.0974|47.1347
Wegenstetten|7.9338|47.4995
Weggis|8.4346|47.0323
Weiach|8.4376|47.5566
Weiningen|8.4366|47.42
Weiningen TG|8.8858|47.5885
Weissbad|9.4343|47.3087
Weissenbach|7.3745|46.6066
Weissenburg|7.475|46.6583
Weisslingen|8.7641|47.4319
Weisstannen|9.3443|46.9892
Weite-Wartau|9.4968|47.0913
Welschenrohr|7.5252|47.2807
Wengen|7.9217|46.6054
Wengi|7.4001|47.0838
Wenslingen|7.9076|47.4405
Wermatswil|8.7446|47.3623
Wernetshausen|8.8643|47.2988
Werthenstein|8.1018|47.0554
Wettswil|8.4735|47.3391
Wichtrach|7.5783|46.8457
Widen|8.3595|47.3696
Widnau|9.6356|47.4053
Wiedlisbach|7.6471|47.2524
Wienacht-Tobel|9.5366|47.4647
Wiesendangen|8.789|47.5213
Wiezikon b. Sirnach|8.986|47.4504
Wiggiswil|7.4687|47.0304
Wigoltingen|9.032|47.5967
Wikon|7.9676|47.2628
Wil AG|8.152|47.561
Wil ZH|8.5049|47.6055
Wila|8.8453|47.42
Wilchingen|8.4669|47.6674
Wildberg|8.8166|47.4269
Wildegg|8.1636|47.4154
Wildensbuch|8.6762|47.6527
Wilderswil|7.863|46.6634
Wildhaus|9.3507|47.2033
Wilen|9.1564|47.4342
Wilen|9.6175|47.441
Wilen (Gottshaus)|9.2836|47.4933
Wilen (Sarnen)|8.2245|46.8814
Wilen b. Wollerau|8.7342|47.1986
Wilen bei Wil|9.0342|47.4517
Wiler|7.6701|46.319
Wiler (Lötschen)|7.7836|46.404
Wiler bei Utzenstorf|7.5584|47.1513
Wileroltigen|7.2387|46.9708
Wiliberg|8.0147|47.2684
Willadingen|7.6152|47.1457
Willerzell|8.7936|47.1304
Willisau|7.9966|47.1215
Wimmis|7.6368|46.6734
Windisch|8.218|47.4793
Windlach|8.4745|47.5418
Wingreis|7.1751|47.1021
Winikon|8.0511|47.2361
Winistorf|7.6486|47.158
Winkel|8.5538|47.4933
Winterberg ZH|8.6916|47.4569
Wintersingen|7.8232|47.495
Winznau|7.9306|47.3657
Wisen SO|7.886|47.3923
Wislikofen|8.3622|47.5579
Wittenwil|8.9223|47.5032
Witterswil|7.5249|47.4859
Wittinsburg|7.8399|47.4252
Wittnau|7.9754|47.4811
Wohlen|7.3559|46.9709
Wohlenschwil|8.2579|47.4125
Wolfenschiessen|8.3955|46.9081
Wolfertswil|9.1826|47.3947
Wolfhalden|9.5507|47.4527
Wolfhausen|8.8009|47.2571
Wolfisberg|7.6612|47.273
Wolfwil|7.7947|47.2697
Wolhusen|8.0725|47.058
Wollerau|8.7195|47.1957
Worben|7.2963|47.1006
Wuppenau|9.1087|47.4965
Wynau|7.8127|47.2586
Wynigen|7.6685|47.1076
Wyssachen|7.8242|47.0834
Wäldi|9.0955|47.6344
Wängi|8.9533|47.4967
Wölflinswil|7.9977|47.4608
Wünnewil|7.2762|46.8747
Würenlingen|8.257|47.5321
Würenlos|8.3618|47.4421
Yens|6.4181|46.5188
Yvonand|6.7445|46.7983
Yvorne|6.9587|46.3317
Zarcuns|8.7616|46.6799
Zauggenried|7.5399|47.0731
Zeglingen|7.9064|47.4171
Zeihen|8.0856|47.4765
Zeiningen|7.8716|47.5415
Zell LU|7.9228|47.138
Zell ZH|8.8228|47.448
Zeneggen|7.8656|46.2732
Zernez|10.0943|46.698
Zetzwil|8.1508|47.2863
Zezikon|9.022|47.5355
Ziefen|7.7064|47.4306
Ziegelbrücke|9.0615|47.1337
Zielebach|7.5771|47.1583
Zignau|9.0063|46.7408
Zihlschlacht|9.2568|47.5204
Zillis|9.4431|46.6338
Zimmerwald|7.4704|46.8805
Zinal|7.6268|46.1363
Zizers|9.5665|46.937
Zollbrück|7.7354|46.975
Zollhaus|7.3104|46.7118
Zorten|9.5362|46.6953
Zuben|9.2356|47.608
Zuchwil|7.5594|47.2038
Zuckenriet|9.162|47.4848
Zufikon|8.358|47.3483
Zullwil|7.6|47.3905
Zumholz|7.2914|46.7543
Zumikon|8.6238|47.3324
Zunzgen|7.8046|47.4504
Zuoz|9.9608|46.6013
Zuzgen|7.9002|47.5254
Zuzwil BE|7.4716|47.0514
Zuzwil SG|9.1096|47.4713
Zweidlen|8.4694|47.562
Zweilütschinen|7.9014|46.6311
Zweisimmen|7.3738|46.5533
Zwieselberg|7.6167|46.7091
Zwillikon|8.4311|47.2881
Zwingen|7.5281|47.4378
Zwischbergen|8.1165|46.1622
Zwischenflüh|7.5154|46.6071
Zäziwil|7.6611|46.901
Züberwangen|9.0854|47.4663
Échichens|6.4979|46.5266
Ürikon|8.7574|47.2351
`
