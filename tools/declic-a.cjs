module.exports = {
  0: {
    title: "Comment huit bits peuvent-ils valoir −6 ?",
    intro: "Un bit est un chiffre qui vaut 0 ou 1. Huit bits forment un octet. Pour retrouver le nombre qu’il représente, il faut connaître la règle de lecture.",
    frames: [
      ["Lire les bits", "Notre octet s’écrit 11111010. Découpons-le en deux groupes pour mieux le lire. Le bit tout à droite vaut 0.", ["1111", "*1010"], "8 bits"],
      ["Donner un poids", "En partant de la droite, les places valent 1, 2, 4, 8, puis le double à chaque fois. Dans 1010, on garde 8 et 2, les places où le bit vaut 1.", ["8", "0", "*2", "0"], "8 + 2 = 10"],
      ["Ajouter la gauche", "Les quatre bits de gauche valent tous 1. Ils apportent 128 + 64 + 32 + 16, soit 240. Avec les 10 de droite, on obtient la valeur non signée.", ["*240", "+ 10"], "250"],
      ["Lire avec un signe", "En complément à deux, un premier bit égal à 1 indique un nombre négatif. Avec huit bits, on retire 2⁸, soit 256, à la valeur non signée.", ["250", "*− 256"], "−6"]
    ],
    blocks: [[
      "Les guillemets indiquent du texte. On garde ainsi les huit chiffres du mot dans l’ordre.",
      "int transforme le texte en entier. Le 2 indique la base binaire. On obtient u = 250.",
      "mot[0] lit le premier chiffre. Comme il vaut « 1 », on retire 2 élevé à la puissance len(mot), ici 8. Si le chiffre était « 0 », on garderait u.",
      "print affiche 250, −6 et 0xfa. hex écrit 250 en base 16. Le texte après # est un commentaire ignoré par Python."
    ]]
  },
  1: {
    first: 1,
    title: "Comment compter les mesures au-dessus de 15 ?",
    intro: "Un compteur est une variable qui garde en mémoire combien de fois un événement se produit. Ici, on compte les mesures qui dépassent 15.",
    frames: [
      ["Partir de zéro", "Voici quatre mesures. On n’en a encore lu aucune, donc on met le compteur à zéro.", ["*13", "17", "15", "19"], "nombre = 0"],
      ["Lire 13", "13 est inférieur à 15. La première mesure ne compte pas.", ["*13", "17", "15", "19"], "nombre = 0"],
      ["Lire 17", "17 dépasse 15. On ajoute 1 au compteur, car on a trouvé une mesure qui convient.", ["13", "*17", "15", "19"], "nombre = 1"],
      ["Lire 15", "Le signe > signifie « strictement supérieur à ». Une mesure égale au seuil ne compte donc pas.", ["13", "17", "*15", "19"], "nombre = 1"],
      ["Lire 19", "19 dépasse 15. On ajoute encore 1. La liste est terminée et deux mesures ont dépassé le seuil.", ["13", "17", "15", "*19"], "nombre = 2"]
    ],
    blocks: [
      [
        "Le signe = donne une valeur à un nom. Ici, minutes contient l’entier 137.",
        "On calcule deux résultats. // donne le nombre d’heures entières, soit 2. % donne les minutes restantes, soit 17. On range ces valeurs dans heures et reste, dans cet ordre.",
        "print affiche 2 et 17. Le texte après # est une note pour le lecteur."
      ],
      [
        "def crée une fonction, un bloc de code qu’on pourra appeler avec deux données, les mesures et le seuil. Les lignes décalées appartiennent à cette fonction.",
        "Au début de chaque appel, on remet le compteur à 0.",
        "for répète les lignes décalées en dessous. À chaque passage, x prend la mesure suivante, soit 13, puis 17, 15 et 19.",
        "if pose une question. Est-ce que x dépasse le seuil ? Seules 17 et 19 vérifient cette condition.",
        "Le décalage sous if indique que l’on ajoute 1 uniquement quand la réponse est oui. nombre += 1 signifie nombre = nombre + 1.",
        "On revient au niveau de for. La boucle est terminée et return donne le résultat à la personne qui appelle la fonction.",
        "On appelle la fonction avec quatre mesures et un seuil de 15. == compare le résultat à 2. Si la comparaison est fausse, assert signale une erreur."
      ]
    ]
  },
  2: {
    title: "Comment une fonction peut-elle s’appeler elle-même ?",
    intro: "Une fonction récursive résout un problème en se rappelant sur un cas plus simple. Elle doit aussi connaître un cas où elle peut répondre directement.",
    frames: [
      ["Poser le calcul", "La factorielle de 3, écrite 3!, est le produit 3 × 2 × 1. Gardons le 3 de côté et demandons la factorielle de 2.", ["3 ×", "*2!"], "3! en attente"],
      ["Réduire encore", "Pour calculer 2!, on garde 2 et on demande 1!. À son tour, 1! demande 0!. Chaque appel attend la réponse du suivant.", ["3 ×", "2 ×", "1 ×", "*0!"], "n = 0"],
      ["S’arrêter", "Par définition, 0! vaut 1. La fonction répond sans se rappeler. Cela permet de finir le calcul de 1!.", ["3 ×", "2 ×", "*1 × 1"], "1! = 1"],
      ["Remonter", "L’appel qui attendait 1! reçoit 1. Il calcule 2 × 1 et renvoie 2.", ["3 ×", "*2 × 1"], "2! = 2"],
      ["Finir le calcul", "Le premier appel reçoit enfin 2. Il le multiplie par le 3 gardé au départ.", ["*3", "× 2"], "3! = 6"]
    ],
    blocks: [
      [
        "On définit factorielle pour un entier n positif ou nul. Par exemple, factorielle(3) cherche le produit 3 × 2 × 1.",
        "Le double signe == vérifie si n vaut 0. C’est le cas où l’on sait répondre sans autre calcul.",
        "return renvoie 1 et met fin à cet appel. Sans cet arrêt, on continuerait vers des valeurs négatives.",
        "Pour n = 3, on attend le résultat de factorielle(2), puis on le multiplie par 3. Le signe * désigne la multiplication."
      ],
      [
        "On veut calculer x élevé à la puissance n, pour n entier positif ou nul. Prenons x = 2 et n = 5.",
        "On vérifie si l’exposant est déjà nul.",
        "Une puissance d’exposant 0 vaut ici 1. Cet appel s’arrête.",
        "On divise l’exposant par 2 en gardant la partie entière avec //. Pour 5, on calcule donc puissance(2, 2) et on garde son résultat 4 dans y.",
        "% 2 donne le reste de la division par 2. Si n est pair, on multiplie y par lui-même. Comme 5 est impair, on ajoute un facteur x et on obtient 2 × 4 × 4 = 32."
      ]
    ]
  },
  3: {
    title: "Comment être sûr d’avoir trouvé le maximum ?",
    intro: "Pour vérifier un programme, on explique pourquoi son résultat est juste et pourquoi il finit par s’arrêter. Cherchons la plus grande valeur d’une liste non vide.",
    frames: [
      ["Lire le premier élément", "La liste contient 4, 9 et 2. Parmi les nombres déjà lus, le plus grand vaut 4. On le garde dans m.", ["*4", "9", "2"], "m = 4"],
      ["Comparer avec 9", "9 est plus grand que 4. Le maximum des deux premières valeurs devient 9.", ["4", "*9", "2"], "m = 9"],
      ["Comparer avec 2", "2 est plus petit que 9. On garde donc 9. Après chaque comparaison, m est le maximum de la partie déjà lue. C’est ce qu’on appelle un invariant.", ["4", "9", "*2"], "m = 9"],
      ["Justifier l’arrêt", "À chaque tour, il reste un élément de moins à lire. Il en reste maintenant zéro. Toute la liste a été examinée, donc m est bien son maximum.", ["4", "*9", "2"], "maximum = 9"]
    ],
    blocks: [[
      "La fonction reçoit une liste t qui doit contenir au moins un élément.",
      "On numérote les positions à partir de 0. t[0] vaut ici 4. On range 4 dans m et on prépare la position suivante, i = 1.",
      "while signifie « tant que ». len(t) donne le nombre d’éléments, ici 3. La boucle peut donc lire les positions 1 et 2.",
      "max choisit la plus grande des deux valeurs. Au premier tour, max(4, 9) vaut 9. Au suivant, max(9, 2) vaut encore 9.",
      "On avance d’une position. Quand i atteint 3, la condition devient fausse et la boucle s’arrête.",
      "Une fois la boucle terminée, return renvoie le maximum mémorisé, ici 9."
    ]]
  },
  4: {
    first: 1,
    title: "Comment compter les votes de chaque personne ?",
    intro: "Un dictionnaire associe une clé à une valeur. Ici, chaque nom sert de clé et la valeur indique combien de voix cette personne a reçues.",
    frames: [
      ["Préparer le dépouillement", "Les bulletins portent les noms Lina, Sami et Lina. Au départ, le dictionnaire est vide. Les accolades vides le représentent.", ["*Lina", "Sami", "Lina"], "{}"],
      ["Créer la première entrée", "Lina n’apparaît pas encore dans le dictionnaire. On part donc de 0 et on ajoute 1.", ["*Lina", "Sami", "Lina"], "Lina → 1"],
      ["Ajouter une autre clé", "Sami reçoit sa première voix. On crée une entrée pour lui sans modifier le total de Lina.", ["Lina → 1", "*Sami → 1"], "2 voix"],
      ["Mettre à jour", "Le dernier bulletin porte le nom de Lina. Sa clé existe déjà. On lit son total de 1, puis on le remplace par 2.", ["*Lina → 2", "Sami → 1"], "3 voix"]
    ],
    blocks: [
      [
        "Les crochets entourent une liste. Ici, a contient deux petites listes, comme deux lignes d’un tableau.",
        "Pour chaque ligne de a, ligne[:] crée une nouvelle liste avec les mêmes nombres. On rassemble ces copies dans b.",
        "Le premier [0] désigne la première ligne et le second [0] sa première case. On remplace le 1 de b par 9.",
        "La première case de a vaut toujours 1. Modifier une ligne de b n’a pas changé celle de a."
      ],
      [
        "La fonction effectifs reçoit une suite de noms, par exemple les trois bulletins Lina, Sami, Lina.",
        "Les accolades vides créent un dictionnaire appelé d.",
        "À chaque tour, nom prend le nom inscrit sur le bulletin suivant.",
        "d.get(nom, 0) lit le total actuel ou donne 0 si le nom est absent. On ajoute 1, puis on écrit ce nouveau total à la clé nom.",
        "Après le dernier bulletin, on renvoie le dictionnaire entier. Lina a 2 voix et Sami en a 1."
      ]
    ]
  },
  5: {
    title: "Qui passe en premier ?",
    intro: "Une file sert d’abord le premier arrivé, comme à la caisse. Une pile retire d’abord le dernier arrivé, comme lorsqu’on reprend l’assiette du dessus.",
    frames: [
      ["Former une file", "Deux travaux d’impression arrivent dans l’ordre A puis B. Représentons le début de la file à gauche.", ["*A", "B"], "Premier → A"],
      ["Ajouter à droite", "C arrive à son tour. On le place après B, à droite.", ["A", "B", "*C"], "3 travaux"],
      ["Servir à gauche", "L’imprimante retire A, arrivé le premier. B et C attendent encore.", ["*A", "B", "C"], "Sortie → A"],
      ["Changer de règle", "Reprenons les trois travaux depuis le début. Si on les empile de gauche à droite, C est au sommet. C’est lui que l’on retire en premier.", ["A", "B", "*C"], "Sortie → C"]
    ],
    blocks: [
      [
        "On importe deque, un outil Python qui permet d’ajouter ou de retirer des éléments aux deux extrémités.",
        "On crée la file avec A à gauche et B à droite. Les guillemets indiquent du texte.",
        "append ajoute C à droite. La file contient maintenant A, B et C.",
        "popleft retire et renvoie l’élément de gauche. print affiche A et la file conserve B et C."
      ],
      [
        "La fonction vérifie que les parenthèses et les crochets se referment dans le bon ordre. Prenons le texte ([ ]).",
        "On prépare une liste vide qui servira de pile pour les signes ouverts.",
        "Ce dictionnaire indique quelle ouverture doit correspondre à chaque fermeture. Par exemple, ] attend [.",
        "On parcourt le texte caractère par caractère. À chaque tour, c contient un seul caractère.",
        "On teste si c est une parenthèse ouvrante ou un crochet ouvrant.",
        "On empile chaque ouverture à droite. Dans notre exemple, on empile ( puis [.",
        "Sinon, on regarde si le caractère est une fermeture connue. On ignore les autres caractères, comme l’espace.",
        "Si la pile est vide, la fermeture est impossible. Sinon, pop retire la dernière ouverture. != vérifie si elle diffère de celle attendue.",
        "En cas d’erreur, on s’arrête avec False, qui signifie « faux ». Par exemple, (] échoue.",
        "À la fin, not pile vaut True si la pile est vide. Dans notre exemple, ] a retiré [ et ) a retiré (, donc tout est fermé."
      ]
    ]
  },
  6: {
    first: 1,
    title: "Comment calculer une moyenne depuis un fichier ?",
    intro: "Un fichier texte conserve des caractères sur plusieurs lignes. On peut lire une seule ligne à la fois et garder seulement le total et le nombre de mesures.",
    frames: [
      ["Repérer l’en-tête", "Notre fichier contient deux colonnes séparées par un point-virgule. La première ligne donne leurs noms. On la saute avant de calculer.", ["*station", "valeur"], "0 mesure"],
      ["Lire la première mesure", "La ligne A;12 contient le nom de la station A et la valeur 12. On transforme le texte « 12 » en nombre et on l’ajoute au total.", ["A", "*12"], "total = 12"],
      ["Ignorer une ligne vide", "La ligne suivante est vide. Elle ne fournit aucune mesure. Le total reste 12 et le nombre de mesures reste 1.", ["*vide", "total 12"], "1 mesure"],
      ["Lire la deuxième mesure", "La ligne B;18 apporte 18. On l’ajoute à 12 et on compte une deuxième mesure.", ["B", "*18"], "total = 30"],
      ["Diviser à la fin", "Le fichier est terminé. La moyenne est le total des valeurs divisé par le nombre de mesures lues.", ["30", "*÷ 2"], "moyenne = 15"]
    ],
    blocks: [
      [
        "open ouvre journal.txt. Le mode « a » ajoute du texte à la fin. UTF-8 permet de conserver les accents. On utilise le nom f et with referme le fichier à la sortie du bloc.",
        "write écrit le message dans le fichier. La séquence \\n ajoute un saut de ligne pour le prochain message."
      ],
      [
        "La fonction reçoit le chemin, c’est-à-dire l’adresse du fichier à lire.",
        "s garde la somme sous forme de nombre décimal et n compte les mesures. On met les deux à zéro.",
        "Sans autre précision, open ouvre le fichier en lecture. Les lignes sous with utilisent ce fichier sous le nom f.",
        "next lit la première ligne et la laisse de côté. Si le fichier est vide, None évite une erreur.",
        "for lit les lignes restantes une par une, sans devoir tout conserver en mémoire.",
        "strip enlève les espaces aux extrémités et le saut de ligne. Si le texte restant est vide, on passe à la ligne suivante.",
        "split coupe le texte au point-virgule. Pour A;12, station reçoit « A » et valeur reçoit « 12 ». On suppose que chaque ligne utile contient bien deux champs.",
        "float transforme la valeur lue en nombre. += ajoute ce nombre à la somme s.",
        "On augmente n de 1 pour cette mesure.",
        "Si n est non nul, on renvoie s divisé par n. Sinon, on renvoie None pour signaler l’absence de moyenne et éviter une division par zéro."
      ]
    ]
  },
  7: {
    first: 1,
    title: "Pourquoi Python a-t-il deux produits de tableaux ?",
    intro: "NumPy est une bibliothèque de calcul pour Python. Un tableau de nombres peut représenter des mesures case par case ou une matrice. Le calcul dépend du symbole choisi.",
    frames: [
      ["Repérer une case", "Le tableau A contient deux lignes, [1, 2] puis [3, 4]. Cherchons la première case du résultat quand on multiplie A par lui-même.", ["*1, 2", "3, 4"], "2 × 2 cases"],
      ["Multiplier case par case", "Avec le symbole *, chaque case est multipliée par la case de même position. En haut à gauche, on calcule donc 1 × 1.", ["*1", "× 1"], "1"],
      ["Choisir ligne et colonne", "Avec le symbole @, on prend la première ligne du premier tableau et la première colonne du second. On associe les nombres de même rang.", ["1, 2", "*1, 3"], "2 paires"],
      ["Additionner les produits", "On multiplie 1 par 1 puis 2 par 3. En additionnant les deux produits, on obtient la première case du produit matriciel.", ["1 × 1", "*2 × 3"], "1 + 6 = 7"]
    ],
    blocks: [
      [
        "import charge math, une collection de fonctions mathématiques qui travaillent ici sur un nombre à la fois.",
        "radians convertit l’angle de 180 degrés en radians. Le résultat x est une approximation de π.",
        "Le sinus de π vaut zéro, mais les arrondis peuvent donner un très petit nombre. isclose accepte ici un écart de 10⁻¹² avec zéro. print affiche True."
      ],
      [
        "On charge NumPy et on lui donne le nom court np pour la suite.",
        "np.array construit A à partir de deux lignes. Sa première colonne contient 1 et 3.",
        "Avec *, on multiplie les valeurs placées dans les mêmes cases. Ici, chaque valeur est élevée au carré, ce qui donne 1, 4, 9 et 16.",
        "Avec @, chaque résultat combine une ligne et une colonne. Par exemple, en haut à droite, 1 × 2 + 2 × 4 vaut 10."
      ],
      [
        "On charge NumPy pour préparer les angles et calculer leurs sinus.",
        "On charge les outils de tracé de Matplotlib sous le nom court plt.",
        "linspace crée 101 angles régulièrement espacés de 0 à 2π inclus. Cela donne 100 intervalles pour un tour complet.",
        "np.sin calcule le sinus de chaque angle. plot place les angles sur l’axe horizontal et leurs sinus sur l’axe vertical, puis relie les points.",
        "On nomme l’axe horizontal en précisant que les angles sont en radians.",
        "On nomme l’axe vertical pour indiquer que l’on lit le sinus.",
        "On ajoute une grille pour faciliter la lecture des valeurs.",
        "show affiche le graphique préparé avec les lignes précédentes."
      ]
    ]
  },
  8: {
    first: 1,
    title: "Comment passer du gris au noir et blanc ?",
    intro: "Un pixel est une petite case d’une image. En niveaux de gris sur huit bits, 0 représente le noir, 255 le blanc et les valeurs intermédiaires les gris.",
    frames: [
      ["Lire les pixels", "Prenons quatre pixels, lus ligne par ligne. 20 est sombre, 200 est clair et 127 et 128 sont deux gris très proches.", ["*20", "128", "200", "127"], "4 pixels"],
      ["Fixer le seuil", "On décide qu’un pixel devient blanc à partir de 128 inclus. Ainsi, 128 passe le test mais 127 échoue.", ["20", "*128", "200", "127"], "seuil = 128"],
      ["Construire un masque", "On garde une réponse oui ou non pour chaque case. Ce tableau de réponses s’appelle un masque. Deux réponses sont positives.", ["non", "oui", "*oui", "non"], "2 sur 4"],
      ["Remplacer les valeurs", "On met 255 aux endroits marqués oui et 0 aux endroits marqués non. La moitié des pixels devient blanche.", ["0", "255", "255", "*0"], "50 % blancs"]
    ],
    blocks: [
      [
        "On importe NumPy pour effectuer une même opération sur tous les pixels du tableau.",
        "On définit une fonction qui reçoit l’image I et doit la rendre plus claire.",
        "astype(float) autorise des valeurs au-delà de 255 avant d’ajouter 30 à chaque pixel. Par exemple, 240 devient temporairement 270.",
        "clip limite le résultat entre 0 et 255. La valeur 270 devient 255. On revient ensuite au format uint8, qui stocke les entiers de 0 à 255."
      ],
      [
        "On charge NumPy sous le nom np.",
        "On crée une image de deux lignes et deux colonnes. dtype indique le format utilisé pour stocker chaque pixel.",
        "La comparaison >= teste chaque pixel. Elle donne True pour 128 et 200, False pour 20 et 127.",
        "where choisit 255 si la réponse est vraie et 0 sinon. On convertit les valeurs en entiers sur huit bits pour obtenir l’image J.",
        "mean calcule la moyenne du masque en comptant True comme 1 et False comme 0. Le résultat affiché, 0.5, indique que 2 pixels sur 4 passent le test."
      ]
    ]
  },
  9: {
    title: "Comment estimer une distance avec trois vitesses ?",
    intro: "Une approximation est une valeur estimée à partir des données disponibles. La méthode des trapèzes suppose ici que la vitesse varie en ligne droite entre deux mesures.",
    frames: [
      ["Lire les mesures", "À 0, 2 et 4 secondes, on relève respectivement 2, 6 et 4 mètres par seconde. Deux mesures successives sont séparées de 2 secondes. C’est le pas h.", ["0 s", "*2 s", "4 s"], "h = 2 s"],
      ["Premier intervalle", "Entre 0 et 2 secondes, on estime la vitesse moyenne par (2 + 6) ÷ 2, soit 4 m/s. En 2 secondes, cela donne 8 mètres.", ["2 m/s", "*6 m/s"], "4 × 2 = 8 m"],
      ["Second intervalle", "Entre 2 et 4 secondes, la moyenne des vitesses aux extrémités vaut (6 + 4) ÷ 2, soit 5 m/s. On multiplie à nouveau par 2 secondes.", ["6 m/s", "*4 m/s"], "5 × 2 = 10 m"],
      ["Additionner", "On additionne les distances estimées. Sur un graphique vitesse-temps, chacune correspond à l’aire d’un trapèze sous la ligne reliant deux mesures.", ["8 m", "*+ 10 m"], "≈ 18 m"]
    ],
    blocks: [
      [
        "f fournit la valeur à un instant donné. On découpe l’intervalle de a à b en n morceaux égaux, avec n entier strictement positif.",
        "h est la largeur d’un morceau. De 0 à 4 secondes avec 2 morceaux, h vaut 2 secondes.",
        "Les deux valeurs extrêmes ne servent qu’une fois chacune. On leur donne un demi-poids. Ici, (2 + 4) ÷ 2 donne 3.",
        "range(1, n) parcourt les indices intérieurs de 1 à n − 1. Pour n = 2, seul i = 1 intervient.",
        "On ajoute chaque valeur intérieure en entier car elle appartient à deux trapèzes. À 2 secondes, la vitesse vaut 6. La somme passe de 3 à 9.",
        "On multiplie la somme par le pas. On retrouve 2 × 9, soit 18 mètres."
      ],
      [
        "La méthode d’Euler estime une grandeur y à partir de son taux de variation F. On fournit aussi l’instant de départ t, le pas h et le nombre de pas n.",
        "On répète le calcul n fois. Le symbole _ indique que le numéro du tour ne sert pas.",
        "On suppose que le taux actuel reste constant pendant un pas. Si y vaut 0 m, h vaut 2 s et la vitesse vaut 2 m/s, la nouvelle distance vaut 4 m.",
        "On avance l’instant de h avant de recalculer le taux au tour suivant.",
        "Une fois les n pas effectués, on renvoie la dernière estimation de y."
      ]
    ]
  }
}
