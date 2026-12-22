// Contenu du jeu : régions, toupies, histoire. Le moteur est dans game.js.
// Toupie : "Nom|type|nom de l'ulti". Types : A attaque, D défense, E endurance, Q équilibre.
const REGIONS = [
  { nom: 'Port-Brise', glyph: 'swirl', pal: ['#1fa7a0', '#f4ead2', '#ff5a36'], sol: ['#1d6f78', '#0d4550'], tops: {
    R: ['Alizé du Quai|Q|Rafale de poche', 'Brisotte|E|Petit souffle', 'Galerne|A|Coup de grain'],
    SR: ['Noroît Salé|A|Gifle d’embruns', 'Bonace|D|Mer d’huile'],
    SSR: ['Mistral Tranchant|A|Grande Lame bleue', 'Suroît Royal|E|Marée sans fin'],
    UR: ['Vent Debout|Q|Cap impossible'] } },
  { nom: 'Dunes d’Ocre', glyph: 'dune', pal: ['#d98a2b', '#5a2a1a', '#ffe08a'], sol: ['#b5702f', '#6b3517'], tops: {
    R: ['Grain d’Ocre|D|Mur de sable', 'Khamsin Cadet|A|Jet brûlant', 'Rose Sèche|E|Pétale de pierre'],
    SR: ['Simoun Voilé|E|Mirage tournant', 'Caravane|D|Longue file'],
    SSR: ['Sirocco Rouge|A|Midi de braise', 'Harmattan|Q|Brume d’or'],
    UR: ['Zénith Ardent|A|Soleil à pic'] } },
  { nom: 'Givremont', glyph: 'snow', pal: ['#8fd3f0', '#23407a', '#ffffff'], sol: ['#7fb4cf', '#33617f'], tops: {
    R: ['Flocon Vif|E|Ronde blanche', 'Bise Claire|A|Pique-joues', 'Congère|D|Tas de neige'],
    SR: ['Blizzard Bas|Q|Nuit blanche', 'Séracs|D|Falaise bleue'],
    SSR: ['Burle Hurlante|A|Cri des crêtes', 'Glacier Lent|D|Mille hivers'],
    UR: ['Hiver Premier|D|Silence polaire'] } },
  { nom: 'Haute-Canopée', glyph: 'leaf', pal: ['#4f9d3a', '#2a3d17', '#f2d13c'], sol: ['#4b7a35', '#1f4420'], tops: {
    R: ['Samare|E|Hélice de graine', 'Ronce Folle|A|Griffe verte', 'Vieille Souche|D|Racines'],
    SR: ['Liane Fouet|A|Claque de sève', 'Rosée|E|Goutte à goutte'],
    SSR: ['Futaie d’Émeraude|D|Cent troncs', 'Pollen d’Orage|Q|Nuage doré'],
    UR: ['Sève Éternelle|E|Printemps sans fin'] } },
  { nom: 'Forges Basses', glyph: 'flame', pal: ['#e0402a', '#2b2422', '#ffb52e'], sol: ['#6b3a30', '#2c1a1a'], tops: {
    R: ['Escarbille|A|Étincelle', 'Enclume|D|Poids mort', 'Soufflet|E|Tirage lent'],
    SR: ['Laminoir|A|Presse rouge', 'Creuset|Q|Coulée'],
    SSR: ['Fournaise Noire|A|Gueule du four', 'Alliage Neuf|D|Trempe parfaite'],
    UR: ['Cœur de Forge|A|Dernier marteau'] } },
  { nom: 'Haut-Orage', glyph: 'bolt', pal: ['#f2c21b', '#3a2f63', '#c9f3ff'], sol: ['#544b86', '#251f49'], tops: {
    R: ['Statique|Q|Petit choc', 'Girouette|E|Plein cap', 'Fil de Cuivre|A|Court-circuit'],
    SR: ['Paratonnerre|D|Prise de terre', 'Tonnerre Roulé|A|Écho lourd'],
    SSR: ['Éclair Fourchu|A|Double impact', 'Ligne Haute|E|Courant continu'],
    UR: ['Foudre Captive|Q|Ciel fendu'] } },
  { nom: 'Fosse Marine', glyph: 'drop', pal: ['#2456c9', '#071a3d', '#5ff0d0'], sol: ['#1c4a8f', '#081f45'], tops: {
    R: ['Remous|E|Tourbillon', 'Récif|D|Dents de corail', 'Écume|A|Paquet de mer'],
    SR: ['Ressac|Q|Retour de vague', 'Fond Muet|D|Pression'],
    SSR: ['Maelström|E|Grand siphon', 'Lame de Fond|A|Mur d’eau'],
    UR: ['Abysse Ouvert|E|Onze mille mètres'] } },
  { nom: 'Œil du Cyclone', glyph: 'eye', pal: ['#8b8f9c', '#1b1d26', '#ff3d7f'], sol: ['#5b5f70', '#1e2029'], tops: {
    R: ['Débris|A|Grêle de tôle', 'Calme Relatif|D|Faux plat', 'Spirale Grise|E|Encore un tour'],
    SR: ['Mur de l’Œil|D|Cercle fermé', 'Dépression|Q|Chute de pression'],
    SSR: ['Cyclone Rose|A|Saison des pluies', 'Zéro Nœud|D|Arrêt du monde'],
    UR: ['Œil Absolu|Q|Le vent se tait'] } },
  { nom: 'Le Labo', glyph: 'atom', pal: ['#7d5cff', '#241d3d', '#e4b84f'], sol: ['#4b3f86', '#1b1636'], tops: {
    R: ['Aero Fang|A|Croc d’air', 'Solar Lynx|Q|Bond solaire', 'Blaze Tiger|A|Griffe chaude', 'Terra Rhino|D|Charge de terre'],
    SR: ['Vortex Wolf|E|Meute tournante', 'Storm Courser|A|Galop d’orage', 'Titan Hydra|D|Neuf remparts', 'Chronos Eagle|E|Heure suspendue'],
    SSR: ['Nova Phoenix|Q|Renaissance', 'Obsidian Kraken|D|Étreinte noire', 'Prism Sentinel|A|Spectre brisé'],
    UR: ['Rift Dragon|Q|Faille ouverte'] } }
];

// Histoire. Duel : [adversaire, toupie, niveau, réplique avant, réplique après défaite]
const STORY = [
  { titre: 'La toupie du grenier', intro: 'Dans l’Archipel, chaque vent peut être enfermé dans une toupie. Maë Corvin trouve celle de son grand-père la veille du tournoi de Port-Brise. Elle n’a jamais tiré un cordon de sa vie.',
    fin: 'Isandre ramasse sa toupie sans un mot, puis te tend une carte de l’Archipel. Sur chaque île, le vent faiblit. Quelqu’un le vole.',
    duels: [
      ['Tino, vendeur de beignets', 'Brisotte', 1, 'Un duel contre un beignet. Si je perds, tu en as deux.', 'Bon. Sucre ou cannelle ?'],
      ['Les jumelles Ravel', 'Alizé du Quai', 1, 'On lance à deux, on gagne à deux.', 'On perd à deux aussi, apparemment.'],
      ['Capitaine Orsol', 'Galerne', 2, 'Vingt ans que je lis le vent, petite. Montre-moi ta voile.', 'Ce coup de cordon… c’est celui de ton grand-père.'],
      ['Nour la Docker', 'Bonace', 2, 'Rien ne bouge ma toupie. Même pas la grue.', 'La grue va se moquer de moi.'],
      ['Isandre Vauquelin', 'Noroît Salé', 4, 'Tu tires de travers et tu respires trop fort. Finissons vite.', 'Recommence. Non. Pas maintenant. Mais un jour.']] },
  { titre: 'Le désert qui ne souffle plus', intro: 'Aux Dunes d’Ocre, les moulins sont à l’arrêt. Des camions gris, marqués d’une ligne droite, repartent chaque nuit vers le large.',
    fin: 'Dans le dernier camion : des centaines de toupies vides. La ligne droite est l’emblème de la Compagnie du Calme Plat.',
    duels: [
      ['Sefi, guide', 'Grain d’Ocre', 3, 'Pour traverser, il faut me battre ou me payer. Me battre, c’est moins cher.', 'Par ici. Marche dans mes pas.'],
      ['Le Vieux Meunier', 'Rose Sèche', 3, 'Mon moulin ne tourne plus. Ma toupie, si.', 'Ça fait du bien de sentir un courant d’air.'],
      ['Bachir Trois-Doigts', 'Khamsin Cadet', 4, 'J’ai perdu les autres au cordon. Je plaisante. Ou pas.', 'Garde tes doigts, championne.'],
      ['Chauffeur gris', 'Caravane', 4, 'Rien à voir ici. Circulez.', 'Je ne fais que conduire, moi !'],
      ['Contremaître Dalb', 'Sirocco Rouge', 5, 'Ce vent a un propriétaire, maintenant.', 'La Directrice en saura quelque chose.']] },
  { titre: 'L’école des crêtes', intro: 'À Givremont, la maîtresse Yrsa enseigne la défense. Isandre y est déjà. Bien sûr.',
    fin: 'Yrsa te confie son secret : on ne résiste pas au vent, on lui laisse une porte.',
    duels: [
      ['Pim, élève de première année', 'Flocon Vif', 5, 'Je suis le plus petit mais je tourne le plus longtemps !', 'Encore ! Encore !'],
      ['Aldur le Muet', 'Congère', 5, '…', '… (il sourit)'],
      ['Sœur Vesle', 'Bise Claire', 6, 'Trois heures de méditation, puis je te bats.', 'Quatre heures, demain.'],
      ['Isandre Vauquelin', 'Blizzard Bas', 6, 'Ici, je m’entraîne depuis mes six ans. Tu es chez moi.', 'Tu apprends trop vite. C’est agaçant.'],
      ['Maîtresse Yrsa', 'Glacier Lent', 7, 'Fais-moi bouger d’un pas et la leçon est finie.', 'Un pas. La leçon est finie.']] },
  { titre: 'Les cimes en colère', intro: 'La Haute-Canopée refuse les étrangers depuis que des machines grises pompent l’air entre les arbres.',
    fin: 'Les pompes s’arrêtent. La forêt inspire d’un seul coup, et tout le monde est décoiffé.',
    duels: [
      ['Lichen, sentinelle', 'Ronce Folle', 7, 'Un pas de plus et tu descends sans échelle.', 'D’accord. Mais tu enlèves tes chaussures.'],
      ['Grand-Tante Oumé', 'Vieille Souche', 7, 'J’ai cent deux ans et un très bon poignet.', 'Cent deux ans et une défaite.'],
      ['Koba l’Équilibriste', 'Liane Fouet', 8, 'Je me bats sur une corde. Toi aussi.', 'Je ne suis pas tombé, j’ai atterri.'],
      ['Pompiste gris', 'Rosée', 8, 'L’air non utilisé est de l’air gaspillé.', 'Ma prime… envolée.'],
      ['Reine Sylve', 'Futaie d’Émeraude', 9, 'La forêt te regarde. Mérite-la.', 'La forêt t’a vue. Reviens quand tu veux.']] },
  { titre: 'Métal chaud', intro: 'C’est aux Forges Basses que la Compagnie fabrique ses toupies vides. Les forgerons n’ont pas eu le choix.',
    fin: 'Les forgerons éteignent les fours de la Compagnie. Il ne reste qu’une commande, déjà livrée : une toupie sans vent, pour la Directrice.',
    duels: [
      ['Brasque, apprenti', 'Escarbille', 9, 'Attention, c’est chaud. Moi aussi.', 'Je retourne au seau d’eau.'],
      ['Mère Enclume', 'Enclume', 9, 'J’ai plié du plus dur que toi.', 'Tu n’as pas plié. Bien.'],
      ['Fonte et Fer', 'Laminoir', 10, 'On travaille à la chaîne.', 'La chaîne a lâché.'],
      ['Inspecteur Creux', 'Creuset', 10, 'Votre toupie n’est pas aux normes.', 'Je vais devoir remplir un formulaire.'],
      ['Maître Hadrien Suie', 'Fournaise Noire', 11, 'J’ai forgé leur arme. Bats-moi, que j’aie une raison d’arrêter.', 'Merci. Éteignez tout.']] },
  { titre: 'Neuf cents volts', intro: 'Au sommet du Haut-Orage se tient le Grand Tournoi. Toute l’île regarde. La Compagnie aussi.',
    fin: 'Tu gagnes le tournoi. Pendant la remise du prix, l’orage s’éteint comme une lampe. Isandre a disparu avec les hommes en gris.',
    duels: [
      ['Zip', 'Statique', 11, 'Jesuistropvitepourtoi !', 'Attendsattendsattends.'],
      ['Madame Galva', 'Fil de Cuivre', 11, 'Je suis au courant de tout.', 'Celle-là, je ne l’avais pas vue venir.'],
      ['Le Paratonnerre humain', 'Paratonnerre', 12, 'Frappe. J’adore ça.', 'Encore une ? Non ? Dommage.'],
      ['Commentateur Vox', 'Tonnerre Roulé', 12, 'Et voici… MOI, mesdames et messieurs !', 'Et voici… ma défaite !'],
      ['Isandre Vauquelin', 'Éclair Fourchu', 13, 'La finale. Pas d’excuse, pas de retenue.', 'La Compagnie m’a promis un vent qui ne perd jamais…']] },
  { titre: 'Sous la surface', intro: 'Le siège de la Compagnie du Calme Plat est au fond de la Fosse Marine, là où aucun vent n’a jamais soufflé.',
    fin: 'Isandre lâche sa toupie vide. « Elle ne perd pas. Elle ne gagne pas non plus. » Vous remontez ensemble vers l’Œil.',
    duels: [
      ['Vigie Morse', 'Récif', 13, 'Mot de passe ?', 'C’était « mot de passe ».'],
      ['Docteure Ombelle', 'Remous', 13, 'Intéressant. Je vais noter votre chute.', 'Résultat non reproductible, j’espère.'],
      ['Garde Double-Fond', 'Fond Muet', 14, 'La pression monte.', 'La pression retombe.'],
      ['Directeur adjoint Plum', 'Maelström', 14, 'J’ai une réunion dans quatre minutes.', 'Je serai en retard.'],
      ['Isandre, vent éteint', 'Lame de Fond', 15, 'Plus de vent. Plus de bruit. Enfin.', 'Maë… il fait froid, ici.']] },
  { titre: 'Le Calme Plat', intro: 'Au centre du cyclone, tous les vents volés tournent autour d’une seule personne : Blanche Aréthuse, la Directrice, qui n’a jamais supporté le bruit.',
    fin: 'Les vents rentrent chez eux. Sur le quai de Port-Brise, Blanche écoute les drapeaux claquer. Isandre tend son lanceur : « Revanche ? »',
    duels: [
      ['Les Trois Consignes', 'Mur de l’Œil', 15, 'Ne pas courir. Ne pas crier. Ne pas gagner.', 'Consigne enfreinte.'],
      ['Machine n° 8', 'Débris', 16, 'CALME. CALME. CALME.', 'C A L…'],
      ['Contremaître Dalb', 'Dépression', 16, 'Encore toi ! J’ai été muté à cause de toi !', 'Je démissionne.'],
      ['L’ombre du grand-père', 'Cyclone Rose', 17, 'Je n’ai pas perdu cette toupie, Maë. Je te l’ai laissée.', 'Voilà. Maintenant elle est à toi.'],
      ['Blanche Aréthuse', 'Œil Absolu', 18, 'Écoute. Tu entends ? Rien. N’est-ce pas magnifique ?', 'Oh… c’était donc ça, le bruit du vent.']] }
];
