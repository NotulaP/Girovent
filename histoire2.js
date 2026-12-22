// Suite de l'histoire : saisons 2 à 4. À charger après data.js et catalogue.js.
// Chapitre : [saison, région de l'arène, titre, intro, fin, duels]. Duel : 'adversaire|toupie|avant|après'.
// Pour prolonger l'histoire, ajoute des chapitres À LA FIN de SUITE : la progression des joueurs est comptée en duels.
const SAISONS = ['Le Calme Plat', 'La Coupe des Neuf Vents', 'Les Toupies Mères', 'La Spirale'];
const SUITE = [
  [1, 0, 'L’invitation', 'Trois mois ont passé. Une enveloppe argentée arrive à Port-Brise : la Coupe des Neuf Vents réunit les meilleurs lanceurs du monde. Il faut une équipe de quatre. Maë en a une et demie.',
    'Isandre accepte, Nour accepte, Zip a accepté avant la question. L’équipe Corvin embarque.', [
    'Tino, vendeur de beignets|Alizé du Quai|Je me suis entraîné ! Entre deux fournées, mais quand même.|Je serai votre cuisinier d’équipe, alors.',
    'Les jumelles Ravel|Galerne|Cette fois, on a répété.|On a répété la mauvaise partie.',
    'Nour la Docker|Bonace|Tu veux de moi dans l’équipe ? Prouve que tu peux me bouger.|Je signe où ?',
    'Zip|Statique|J’aidéjàfaitmavalise !|Onpartquand ?',
    'Isandre Vauquelin|Mistral Tranchant|Je viens à une condition : que tu sois toujours aussi pénible à battre.|Condition remplie.']],
  [1, 9, 'Le bateau des champions', 'Dix jours de traversée, trente-deux équipes à bord, une seule arène sur le pont. Personne ne dort.',
    'Au matin, la côte apparaît. L’équipe Vectris, en combinaison blanche, n’a pas joué un seul duel : elle a pris des notes.', [
    'Mousse Pélot|Dragoon Storm|Le pont tangue. Moi, j’ai l’habitude.|C’est toi qui as le pied marin.',
    'Marta Vols, équipe du Levant|Driger S|Chez nous, on salue avant de frapper.|Et on salue après avoir perdu.',
    'Le Grand Ulysse|Wolborg|J’ai gagné ce tournoi il y a trente ans.|Il y a trente ans, tu n’étais pas née.',
    'Cuisinier Bao|Galman|Celui qui perd fait la vaisselle de trente-deux équipes.|Où est l’éponge ?',
    'Kessia, équipe Vectris|Dranzer S|Continue. J’ai besoin de données.|Donnée intéressante : je peux perdre.']],
  [1, 10, 'Les poules', 'Premier tour. Quatre matchs, trois victoires nécessaires. Le public scande des noms que l’équipe ne connaît pas encore. Le sien, par exemple.',
    'Qualifiés ! Mais dans les vestiaires, Nour remarque que les toupies de Vectris reproduisent exactement ses mouvements.', [
    'Ravi Solene|Flame Sagittario C145S|Ma flèche part toujours la première.|Et elle revient la dernière.',
    'Ingrid Tor|Rock Leone 145WB|Trois murs. Choisis lequel tu veux heurter.|Tu as pris la porte.',
    'Les Frères Quartz|Dark Bull H145SD|On charge. C’est tout le plan.|Il fallait un deuxième plan.',
    'Doña Celeste|Flame Libra T125ES|Écoute la vibration du sable.|Le sable s’est tu.',
    'Kaan le Fauve|Dark Wolf DF145FS|Je n’ai jamais perdu devant un public.|Ils applaudissent. Pour toi.']],
  [1, 4, 'La copie', 'Vectris aligne une lanceuse identique à Maë : même geste, même toupie, même tic avant de tirer. L’Institut copie les vents.',
    'La copie se fige. Elle n’a jamais appris à rater, alors elle ne sait pas recommencer. Maë, si.', [
    'Technicien Orme|Escarbille|Simple étalonnage. Ne prenez rien personnellement.|Étalonnage à refaire.',
    'Copie de Nour|Bonace|Rien ne bouge ma toupie. Rien ne bouge ma toupie.|Erreur. Bougée.',
    'Copie de Zip|Statique|Je suis trop vite pour toi.|Il manquait la joie.',
    'Copie d’Isandre|Noroît Salé|Tu tires de travers et tu respires trop fort.|La vraie l’aurait dit mieux.',
    'Copie de Maë|Mistral Tranchant|Un duel contre toi-même. Statistiquement, une de nous gagne.|Laquelle… suis-je ?']],
  [1, 2, 'Huitièmes sous la neige', 'Le tournoi passe par Givremont. Yrsa n’est plus maîtresse : elle est capitaine de l’équipe adverse.',
    'Yrsa ajuste l’écharpe de Maë. « Tu as gardé la porte ouverte. C’est bien. Ferme-la, maintenant, il fait froid. »', [
    'Pim, deuxième année|Flocon Vif|J’ai grandi de deux centimètres !|Et j’ai appris un mot : revanche.',
    'Aldur le Muet|Congère|… !|… (il applaudit)',
    'Sœur Vesle|Bise Claire|Cinq heures de méditation.|Six, demain.',
    'Halvard des Séracs|Séracs|Un glacier avance d’un mètre par jour. Je ne suis pas pressé.|Tu m’as fait fondre.',
    'Capitaine Yrsa|Glacier Lent|La leçon est finie depuis longtemps. Aujourd’hui, je veux gagner.|Enfin, une élève qui me bat proprement.']],
  [1, 11, 'Quarts de feu', 'Un stade creusé dans un volcan éteint. Presque éteint. L’équipe Magma joue à domicile et n’a jamais perdu ici.',
    'Le volcan gronde pour saluer. Kessia, de Vectris, attend Maë à la sortie : « Il faut que tu voies quelque chose. »', [
    'Braise|Burn Phoenix 135MS|Tu transpires déjà ?|C’est moi qui fonds.',
    'Cendre|Rock Aries ED145D|Braise était l’échauffement.|Nous étions tous l’échauffement.',
    'Obsidienne|Poison Serpent SW145SD|Le verre noir coupe sans bruit.|Le verre casse aussi.',
    'Le Commentateur Vox|Tonnerre Roulé|Duel exceptionnel : votre serviteur, en direct !|Je vous rends l’antenne.',
    'Capitaine Tephra|Fournaise Noire|Ce volcan dort parce que je le lui demande.|Il s’est réveillé pour te regarder.']],
  [1, 12, 'Le laboratoire blanc', 'Sous le stade, des centaines de bocaux : un souffle de chaque joueur du tournoi. Orso Valmer, directeur de Vectris, prépare une toupie qui les contient tous.',
    'Kessia ouvre les bocaux un par un. « J’en avais assez de prendre des notes. » Il en manque un : celui de Maë.', [
    'Vigile de nuit|Fil de Cuivre|Badge, s’il vous plaît.|Je n’ai rien vu, je dormais.',
    'Docteure Ombelle|Remous|Encore vous ! J’ai changé d’employeur, pas de méthode.|Je vais changer de méthode.',
    'Prototype 7|Zéro Nœud|JE SUIS SEPT AVIS À LA FOIS.|SEPT AVIS. AUCUNE IDÉE.',
    'Prototype 8|Prism Sentinel|JE SUIS LA VERSION CORRIGÉE.|CORRECTION REQUISE.',
    'Kessia, dernière donnée|Dranzer V2|Une dernière fois, sans carnet. Pour savoir.|Je préfère sans carnet.']],
  [1, 5, 'La finale des Neuf Vents', 'Haut-Orage, cent mille spectateurs. En face, Orso Valmer en personne et sa toupie aux neuf cents souffles.',
    'La toupie de Valmer explose en neuf cents courants d’air qui décoiffent le stade. L’équipe Corvin soulève la Coupe. Au fond du socle, quelqu’un a gravé une carte.', [
    'Première ligne Vectris|Laminoir|Probabilité de victoire : 81 %.|Recalcul.',
    'Deuxième ligne Vectris|Creuset|Probabilité : 64 %.|Recalcul.',
    'Troisième ligne Vectris|Alliage Neuf|Probabilité : 50 %. Tiens.|Tiens, tiens.',
    'Orso Valmer|Storm Pegasus 105RF|Le talent est une erreur de mesure, mademoiselle.|Impossible. Je vous avais mesurée.',
    'Orso Valmer, neuf cents souffles|Foudre Captive|Voici tous vos adversaires. En même temps !|Ils… ils soufflent tous dans ton sens.']],

  [2, 0, 'Le socle de la Coupe', 'La carte mène à neuf îles qui n’existent sur aucun registre. Le grand-père de Maë y avait dessiné neuf petites toupies, et un point d’interrogation.',
    'La première Toupie Mère s’éveille au fond du port. Elle n’appartient à personne ; elle accepte de prêter son vent.', [
    'Archiviste Moll|Vieille Souche|On ne sort pas de documents. On les gagne.|Page quarante-sept. Ne la cornez pas.',
    'Capitaine Orsol|Galerne|Ton grand-père m’avait fait jurer de me taire. Ou de perdre.|J’ai perdu. Je parle.',
    'Plongeur Iago|Récif|Ce qui est au fond reste au fond.|Bon. Prends la grande échelle.',
    'Écho du quai|Brisotte|Bonjour. Bonjour. Bonjour.|Au revoir. Au revoir.',
    'Gardien de Brise|Vent Debout|Neuf vents, neuf portes. Je suis la plus petite.|Ouvre la suivante avec douceur.']],
  [2, 1, 'La ville sous le sable', 'Une tempête découvre des toits. Quelqu’un est déjà là : des chasseurs de reliques au manteau noir, menés par un certain Séraphin Noct.',
    'Noct s’enfuit avec un éclat de la deuxième Toupie Mère. « Garde le vent. Moi, je prends ce qu’il y a derrière. »', [
    'Sefi, guide|Grain d’Ocre|Tarif spécial ruines : le double.|Tarif spécial amie : rien.',
    'Pilleur Dag|Khamsin Cadet|Premier arrivé, premier servi.|Deuxième servi, alors.',
    'Pilleuse Dora|Simoun Voilé|Tu ne me vois pas.|Tu m’as vue.',
    'Statue aux yeux d’or|Rose Sèche|Mille ans sans jouer. Doucement.|Mille ans d’attente. Ça valait.',
    'Séraphin Noct|Zénith Ardent|Les Toupies Mères ne donnent pas le vent. Elles le retiennent.|Demande-toi ce qu’elles empêchent d’entrer.']],
  [2, 2, 'Le col du silence', 'Au-dessus de Givremont, aucun son ne passe. On se bat par gestes et on se comprend mieux qu’en bas.',
    'Isandre signe : « J’ai eu peur, dans la Fosse. » Maë répond d’une main : « Moi aussi. »', [
    'Ermite Björn|Blizzard Bas|(il montre la neige, puis toi, puis la neige)|(il se montre, puis la neige)',
    'Louve blanche|Dark Wolf DF145FS|(elle gronde sans bruit)|(elle s’assoit à tes pieds)',
    'Chasseuse Kelda|Burle Hurlante|(elle pose un doigt sur ses lèvres)|(elle lève deux pouces)',
    'Aldur le Muet|Séracs|(ici, il est très bavard)|(il n’arrête pas de raconter le duel)',
    'Gardienne du Givre|Hiver Premier|(elle trace une porte dans l’air)|(elle l’ouvre)']],
  [2, 3, 'L’arbre qui marche', 'La quatrième Toupie Mère est au sommet d’un arbre. L’arbre n’est jamais au même endroit deux matins de suite.',
    'L’arbre s’arrête enfin, essoufflé. Il voulait seulement qu’on lui coure après.', [
    'Lichen, sentinelle|Ronce Folle|Suivez la piste. Elle vous suit aussi.|Je vous couvre. Littéralement, de feuilles.',
    'Trois Écureuils en manteau|Samare|Nous sommes un homme tout à fait normal.|Fuyez, vous autres !',
    'Koba l’Équilibriste|Liane Fouet|Aujourd’hui, sans corde.|Aïe. Avec corde, demain.',
    'Grand-Tante Oumé|Rosée|Cent trois ans, maintenant. J’ai progressé.|Cent quatre, et je te bats.',
    'Gardien des Racines|Sève Éternelle|Tu es montée sans casser une branche. Monte encore.|Prends une graine. Pas deux.']],
  [2, 4, 'Le marteau d’Hadrien', 'Les chasseurs de Noct occupent les Forges. Ils fondent des toupies ordinaires pour nourrir leur éclat noir.',
    'Maître Suie frappe une dernière fois. Le métal rendu aux toupies chante si fort que Noct lâche prise et fuit.', [
    'Brasque, compagnon|Escarbille|Je ne suis plus apprenti !|Bon, un peu.',
    'Fondeur noir|Laminoir|Tout se recycle. Même toi.|Même moi, apparemment.',
    'Mère Enclume|Enclume|Montre-moi si le voyage t’a trempée.|Trempée à cœur.',
    'Lieutenante Scorie|Creuset|Noct nous a promis un monde sans défaite.|Un monde sans jeu, tu veux dire.',
    'Gardien du Foyer|Cœur de Forge|Le feu ne garde rien. Il transforme.|Emporte la chaleur, laisse la colère.']],
  [2, 5, 'La cage de foudre', 'Zip a disparu. Son message : « Jesuisdanslorage ». La sixième Toupie Mère l’a pris pour un éclair et ne veut plus le rendre.',
    'Zip ressort les cheveux droits et, pour la première fois, parle lentement. Ça dure quatre secondes.', [
    'Madame Galva|Fil de Cuivre|J’étais au courant que tu viendrais.|Celle-là non plus, je ne l’avais pas vue.',
    'Nuage grondeur|Tonnerre Roulé|BROUM.|Broum…',
    'Le Paratonnerre humain|Paratonnerre|J’attends ce duel depuis des mois. Frappe !|Quel bonheur.',
    'Zip, chargé à bloc|Éclair Fourchu|!!!!!!|Ah. C’est plus calme, comme ça.',
    'Gardienne des Éclairs|Foudre Captive|Il court comme les miens. Je le voulais pour ami.|Alors venez me voir, tous.']],
  [2, 6, 'Onze mille mètres', 'La septième dort au fond de la Fosse, sous l’ancien siège de la Compagnie. Blanche Aréthuse propose de servir de guide.',
    'Blanche reste en bas pour réparer ce qu’elle a cassé. « Ici, le silence est à sa place. »', [
    'Vigie Morse|Récif|Mot de passe ?|« Bonjour ». C’est mieux, non ?',
    'Garde Double-Fond|Fond Muet|J’ai gardé le poste. Personne ne m’a dit d’arrêter.|Je peux arrêter ? Merci.',
    'Pieuvre des câbles|Obsidian Kraken|(huit bras, une toupie dans chacun)|(huit bras levés)',
    'Blanche Aréthuse|Maelström|Je dois savoir si j’ai changé. Ne retiens rien.|J’ai aimé le bruit que ça fait.',
    'Gardien des Abysses|Abysse Ouvert|Si peu de lumière, et tu tournes encore.|Remonte lentement.']],
  [2, 7, 'La neuvième porte', 'La huitième et la neuvième sont une seule et même toupie, brisée au centre du Cyclone. Noct a recollé la moitié qu’il ne fallait pas.',
    'La porte claque. Trop tard : quelque chose est passé. Noct, livide, tend l’éclat noir à Maë. « Je croyais que c’était la victoire, derrière. »', [
    'Garde noir|Débris|On ne passe pas.|On passe.',
    'Lieutenante Scorie|Mur de l’Œil|Dernière ligne avant Noct.|Va. Avant que je change d’avis.',
    'Reflet d’Isandre|Lame de Fond|Tu te souviens du froid ?|Moi non plus, je ne veux pas y retourner.',
    'Séraphin Noct|Cyclone Rose|Une seule porte me sépare d’une vie sans défaite !|Il n’y a… rien. Il n’y a rien du tout.',
    'Gardien brisé|Œil Absolu|Moitié jour, moitié nuit. Recolle-moi ou tombe.|Trop tard, petite. Elle tourne déjà.']],

  [3, 13, 'Le premier jour gris', 'Les toupies s’arrêtent en plein duel. Les drapeaux pendent. Dans le ciel, une spirale sombre tourne à l’envers, sans hâte.',
    'Seules les toupies touchées par les neuf vents tournent encore. Il faut les réunir, et vite.', [
    'Tino, inquiet|Alizé du Quai|Même la pâte ne lève plus. Joue avec moi, juste pour voir.|Ça tourne ! Un peu !',
    'Enfant du quai|Brisotte|La mienne ne marche plus. Tu m’apprends ?|Encore une fois !',
    'Ombre tournante|Spirale Grise|…|…',
    'Ombre plus grande|Débris|…|… !',
    'Nour, à contre-vent|Fond Muet|Si je tiens contre toi, je tiendrai contre ça.|Alors je tiendrai avec toi.']],
  [3, 14, 'Rappeler les anciens', 'L’équipe se disperse pour convaincre tous ceux qu’elle a battus. Certains n’ont pas oublié. Aucun n’a pardonné gratuitement.',
    'Ils disent oui. Tous. Même Dalb, qui demande un contrat.', [
    'Contremaître Dalb|Sirocco Rouge|Embauche-moi ! Après t’avoir écrasée !|Horaires fixes, ou rien.',
    'Reine Sylve|Futaie d’Émeraude|La forêt retient son souffle. Rends-le-lui.|Mes sentinelles sont à toi.',
    'Maître Hadrien Suie|Fournaise Noire|J’ai une dernière toupie à forger. Montre-moi pour qui.|Je sais comment la tremper.',
    'Kaan le Fauve|Dranzer F|Plus de public. Juste nous.|C’était mon meilleur match.',
    'Ingrid Tor|Dark Bull H145SD|Quatre murs, cette fois.|Tu as construit une fenêtre.']],
  [3, 15, 'Les Immobiles', 'La Spirale a ses serviteurs : des lanceurs figés dans leur plus belle victoire, qui refusent d’en jouer une autre.',
    'Une fissure de couleur court sur leurs visages. L’un d’eux demande l’heure. Puis rit.', [
    'Champion de 1911|Dragoon S|Je suis champion.|Quel jour sommes-nous ?',
    'Championne de 1954|Draciel S|Je suis championne. N’approche pas.|Oh. J’avais oublié le trac.',
    'Champion sans date|Driger S|Je suis. Je suis. Je suis.|J’étais.',
    'Le Grand Ulysse, figé|Wolborg|Trente ans… ce match dure depuis trente ans…|Merci, petite. J’avais des crampes.',
    'L’Horloger|Chronos Eagle|Pourquoi risquer demain quand hier était parfait ?|Tic… tac.']],
  [3, 16, 'Le trou dans la carte', 'Port-Brise s’efface. D’abord les couleurs, puis les noms. Maë oublie celui de sa propre rue.',
    'Isandre lui a écrit son nom dans la main. « Au cas où. » Maë le lit et tire le cordon.', [
    'Passant sans visage|Calme Relatif|Vous êtes d’ici ?|Moi, oui. Je crois. Oui !',
    'Souvenir de Tino|Galerne|Sucre ou…|Cannelle ! C’était cannelle.',
    'Souvenir des Ravel|Alizé du Quai|On lance à…|À deux !',
    'Capitaine Orsol, perdu|Noroît Salé|Où est la mer ?|Droit devant. Toujours droit devant.',
    'Maë d’avant|Vent Debout|Tu n’as jamais tiré un cordon de ta vie.|Tu vas adorer.']],
  [3, 17, 'La dernière forge', 'Neuf vents, un seul métal. Hadrien, Brasque et Mère Enclume forgent pendant que les autres tiennent la porte.',
    'La toupie sort du feu. Elle n’a pas de nom. Hadrien hausse les épaules : « Ce n’est pas à moi de le trouver. »', [
    'Vague d’ombres|Mur de l’Œil|…|…',
    'Prototype 8, retourné|Prism Sentinel|JE GARDE LA PORTE AVEC VOUS. TEST DE CONFIANCE.|CONFIANCE : ÉTABLIE.',
    'Séraphin Noct, repenti|Harmattan|Frappe-moi pour de vrai. Je dois savoir encaisser.|Je tiendrai l’aile gauche.',
    'Kessia, sans carnet|Suroît Royal|Je t’ai observée un an. Je connais tout.|Sauf ça. Ça, c’est nouveau.',
    'Isandre Vauquelin|Cyclone Rose|Avant d’y aller. Pas d’excuse, pas de retenue.|Voilà. Maintenant je n’ai plus peur.']],
  [3, 18, 'À l’envers du vent', 'De l’autre côté de la Spirale, tout tourne dans l’autre sens. On y perd avant de jouer. On y tombe vers le haut.',
    'Au centre, un vieil homme est assis, un cordon à la main. Il lève la tête. « Tu en as mis, du temps, Maë. »', [
    'Gardien à rebours|Spirale Grise|.udrep sa uT|.eugalb enu tiaté’C',
    'Reflet de Blanche|Zéro Nœud|Reste. Ici, plus rien ne fait mal.|C’est bien ça, le problème.',
    'Reflet de Valmer|Alliage Neuf|Ici, je t’ai mesurée !|Mesure… infinie.',
    'Reflet de Noct|Zénith Ardent|Ici, je gagne toujours !|Et je m’ennuie toujours.',
    'Tous les vaincus|Dépression|Et si, cette fois, c’était nous ?|Vas-y. On pousse derrière toi.']],
  [3, 7, 'Le premier vent', 'Aurèle Corvin, son grand-père, retient la Spirale depuis dix ans, d’un seul cordon. Il est fatigué. Elle non.',
    'Le premier vent du monde traverse Port-Brise. Les drapeaux claquent, la pâte lève, Aurèle pose sa main sur le grenier. « Alors, comment l’as-tu appelée ? » Maë sourit et lui tend le lanceur. « Joue, tu verras. »', [
    'Aurèle Corvin|Vent Debout|Une dernière leçon, puis je te passe le cordon.|Tu tires de travers. Comme moi.',
    'La Spirale, première boucle|Mur de l’Œil|ARRÊTE-TOI.|TU TOURNES ENCORE.',
    'La Spirale, deuxième boucle|Maelström|TOUT S’ARRÊTE.|PAS TOI.',
    'La Spirale, cœur|Abysse Ouvert|JE SUIS LA FIN DE CHAQUE DUEL.|ALORS… RECOMMENCE.',
    'Le Premier Vent|Œil Absolu|Neuf vents t’ont prêté leur souffle. Je suis celui qui les a faits. Amusons-nous.|Quel beau bruit.']]
];
STORY.forEach(c => c.s = 0);
{ let n = STORY.reduce((s, c) => s + c.duels.length, 0); const n0 = n;
  for (const [s, reg, titre, intro, fin, l] of SUITE) STORY.push({ s, reg, titre, intro, fin, duels: l.map((x, i) => { const [a, t, av, ap] = x.split('|'); return [a, t, Math.round(16 + (n++ - n0) * .22 + (i === l.length - 1 ? 2 : 0)), av, ap]; }) }); }
