module.exports = {
  20: {
    title: "Comment trouver deux nombres inconnus ?",
    intro: "La méthode de Gauss transforme les équations pour faire disparaître une inconnue à la fois. On garde les mêmes solutions.",
    frames: [
      ["Lire les deux indices", "On cherche x et y. Leur somme vaut 5. Si on double x et qu’on triple y, la somme vaut 12.", ["*x + y = 5", "2x + 3y = 12"], "Deux inconnues"],
      ["Choisir le pivot", "Le pivot est le nombre qui va servir à éliminer x. On place en tête la ligne où son coefficient est le plus grand en valeur absolue.", ["*2x + 3y = 12", "x + y = 5"], "Pivot = 2"],
      ["Faire disparaître x", "La moitié de la première ligne donne x + 1,5y = 6. On la soustrait à la deuxième ligne. Les deux x s’annulent.", ["x − x", "*y − 1,5y", "5 − 6"], "−0,5y = −1"],
      ["Trouver y", "Il reste une seule inconnue sur la dernière ligne. Divise les deux côtés par −0,5.", ["−1", "*÷ (−0,5)"], "y = 2"],
      ["Remonter à x", "Remplace y par 2 dans la première ligne. Il reste 2x = 12 − 6, donc x = 3. On vérifie bien que 3 + 2 vaut 5.", ["2x + 3 × 2", "= 12", "*2x = 6"], "x = 3, y = 2"]
    ],
    blocks: [
      [
        "def crée une fonction appelée gauss. Chaque ligne de M contient les coefficients puis le résultat. Ainsi [1, 1, 5] représente x + y = 5.",
        "len compte les lignes de M. Ici, deux équations donnent n = 2.",
        "On traite les colonnes des inconnues une à une. range(2) donne 0 puis 1, car Python commence à compter à zéro.",
        "Pour chaque ligne i encore disponible, abs mesure la taille du coefficient sans son signe. max choisit l’indice de la plus grande valeur. Dans la première colonne, 2 l’emporte sur 1.",
        "Les deux affectations échangent les lignes en une fois. La ligne [2, 3, 12] passe en tête.",
        "On teste si le pivot sur la diagonale vaut zéro. Diviser par ce nombre serait impossible.",
        "Si le test est vrai, raise interrompt la fonction et indique pourquoi. Ici, le premier pivot vaut 2, on continue.",
        "On parcourt les lignes en dessous du pivot. Au premier tour, seule la ligne d’indice 1 reste à modifier.",
        "On calcule la fraction de la ligne du pivot à retirer. Ici, r vaut 1 / 2.",
        "On parcourt les colonnes depuis celle du pivot jusqu’au résultat inclus. La borne n + 1 est exclue.",
        "Le signe -= retire une quantité de la case. En retirant la moitié de la première ligne à la deuxième, on obtient [0, −0,5, −1].",
        "return renvoie le tableau transformé. La fonction a aussi modifié le tableau reçu."
      ],
      [
        "Cette deuxième fonction retrouve les inconnues à partir du tableau obtenu après élimination.",
        "On compte les équations. Ici, n vaut 2.",
        "On réserve deux places pour les solutions. La liste x contiendra d’abord la valeur de x, puis celle de y.",
        "Le pas −1 fait parcourir les lignes à l’envers. On commence par l’indice 1, puis on passe à 0.",
        "sum additionne les contributions des inconnues déjà trouvées. En bas, la somme est vide et vaut 0. En haut, elle vaut 3 × 2 = 6.",
        "On retire la somme du résultat de la ligne, puis on divise par le coefficient de l’inconnue. On trouve −1 / (−0,5) = 2, puis (12 − 6) / 2 = 3.",
        "La fonction rend les deux valeurs dans l’ordre des inconnues.",
        "Python commence par gauss, transmet le tableau à remontee et affiche [3.0, 2.0]."
      ]
    ]
  },
  21: {
    title: "Comment estimer une valeur entre deux mesures ?",
    intro: "L’interpolation de Lagrange fait passer une courbe par les points connus. Pour trois points d’abscisses différentes, on utilise une expression de degré au plus deux.",
    frames: [
      ["Placer les mesures", "À chaque position x correspond une mesure y. On connaît les valeurs 1, 3 et 9 aux positions 0, 1 et 2. On cherche la valeur de la courbe en 1,5.", ["0 → 1", "1 → 3", "*1,5 → ?", "2 → 9"], "x = 1,5"],
      ["Peser la première mesure", "Un poids indique par combien multiplier une mesure. Pour celle en 0, on utilise les deux autres positions, 1 et 2. Le produit vaut (0,5 / −1) × (−0,5 / −2).", ["*0 → 1", "1", "2"], "Poids = −1/8"],
      ["Peser la deuxième mesure", "Pour celle en 1, les autres positions sont 0 et 2. Le poids vaut (1,5 / 1) × (−0,5 / −1).", ["0", "*1 → 3", "2"], "Poids = 3/4"],
      ["Peser la dernière mesure", "Pour celle en 2, on utilise 0 et 1. Le poids vaut (1,5 / 2) × (0,5 / 1). Les trois poids ont pour somme 1.", ["0", "1", "*2 → 9"], "Poids = 3/8"],
      ["Réunir les contributions", "Multiplie chaque mesure par son poids, puis additionne. On obtient (−1 + 18 + 27) / 8, soit 5,5.", ["1 × (−1/8)", "3 × 3/4", "*9 × 3/8"], "P(1,5) = 5,5"]
    ],
    blocks: [[
      "La fonction reçoit les positions X, les mesures Y et la position x où l’on cherche une estimation. X et x sont deux noms différents.",
      "On vérifie trois causes d’erreur avec or. La liste X pourrait être vide, les listes de tailles différentes ou des positions répétées. set élimine les doublons pour les détecter.",
      "Si une vérification échoue, on arrête le calcul. Les « nœuds » désignent les positions des mesures.",
      "On part d’une somme nulle. Le point de 0. indique un nombre à virgule en Python.",
      "enumerate fournit à la fois le numéro i de chaque position et sa valeur xi. On commence ici par xi = 0.",
      "On démarre chaque poids à 1, car multiplier par 1 conserve la valeur.",
      "On examine toutes les positions xj pour construire le poids de xi.",
      "Le signe != signifie « différent de ». On saute la position elle-même, qui donnerait un dénominateur nul.",
      "À chaque autre position, *= multiplie le poids actuel par le rapport des deux écarts. Pour xi = 0, on trouve −1/8 après deux multiplications.",
      "On ajoute la mesure Y[i] multipliée par son poids. La première contribution vaut 1 × (−1/8).",
      "Après toutes les mesures, return donne la somme des contributions.",
      "L’appel fournit les trois positions, les trois mesures et le nombre 1.5. print affiche 5.5."
    ]]
  },
  "suite-1": {
    title: "Comment corriger une mesure sans perdre l’original ?",
    intro: "Une fonction est une petite suite d’instructions à laquelle on donne des valeurs. Elle peut renvoyer un résultat. Ses noms locaux appartiennent à l’appel en cours.",
    frames: [
      ["Garder la lecture brute", "La sonde indique 21 °C. On conserve cette lecture dans une variable appelée mesure.", ["*Sonde", "21 °C"], "mesure = 21"],
      ["Transmettre deux nombres", "La sonde indique 2 °C de trop. On appelle corriger avec 21 et −2. Dans la fonction, ces nombres s’appellent mesure et biais.", ["mesure = 21", "*biais = −2"], "21 + (−2)"],
      ["Calculer dans la fonction", "L’addition donne 19. Seul le nom mesure à l’intérieur de la fonction reçoit cette nouvelle valeur.", ["Dehors 21", "*Dedans 19"], "Résultat = 19"],
      ["Récupérer la réponse", "return transmet 19 au programme principal. On range ce résultat sous le nom temperature. La lecture brute reste disponible.", ["mesure = 21", "*temp. = 19"], "21 puis 19"]
    ],
    blocks: [[
      "def définit corriger. Les noms entre parenthèses recevront la mesure brute et la correction lors de l’appel.",
      "Python évalue d’abord la partie droite, 21 + (−2). Il associe ensuite le nom local mesure à 19.",
      "return termine l’appel et rend 19 au programme qui a demandé le calcul.",
      "Le retour à gauche marque la sortie du bloc de la fonction. Le programme principal donne la valeur 21 à sa propre variable mesure.",
      "On appelle la fonction avec 21 et −2. Le résultat renvoyé, 19, est associé au nom temperature.",
      "assert vérifie que le test est vrai. Le double signe == compare deux valeurs. Le calcul doit donner 19.",
      "On vérifie que la valeur brute est toujours 21. Une affectation au nom local ne l’a pas remplacée.",
      "print affiche les deux valeurs séparées par une espace, dans l’ordre 21 puis 19."
    ]]
  },
  "suite-3": {
    title: "Comment trouver le premier 5 sans tout lire ?",
    intro: "La recherche dichotomique exploite l’ordre d’une liste triée. À chaque comparaison, on écarte environ la moitié des cases encore à examiner.",
    frames: [
      ["Délimiter la recherche", "Les positions se numérotent à partir de 0. On cherche la première position qui contient au moins 5. La borne droite 5 est juste après la dernière case.", ["1", "3", "*5", "5", "9"], "g = 0, d = 5"],
      ["Examiner le milieu", "Au milieu, à la position 2, on trouve 5. Un autre 5 pourrait se cacher plus à gauche. On garde 2 comme réponse possible et on examine les cases avant elle.", ["1", "3", "*5"], "d = 2"],
      ["Écarter les petites valeurs", "Le nouveau milieu est à la position 1. On lit 3, trop petit. Toutes les valeurs avant lui sont encore plus petites ou égales à 3.", ["1", "*3", "5"], "g = 2"],
      ["Lire la position", "Les deux bornes se rejoignent. Les valeurs aux positions 0 et 1 sont inférieures à 5. Le premier 5 est donc dans la troisième case.", ["1", "3", "*5", "5", "9"], "Indice 2"]
    ],
    blocks: [[
      "La fonction borne reçoit une liste triée T et un seuil x. Elle cherche la première position dont la valeur atteint ou dépasse x.",
      "On fixe les deux bornes en une ligne. g vaut 0 et d vaut la longueur de T, ici 5. La case d est exclue de la zone à examiner.",
      "while répète les instructions décalées tant que la zone contient au moins une case.",
      "Le symbole // fait une division entière. Au premier tour, 5 // 2 donne l’indice 2.",
      "T[m] désigne la valeur à la position m. On teste si elle est trop petite. Au premier tour, 5 < 5 est faux.",
      "Si elle est trop petite, on continue juste après le milieu. Au deuxième tour, 3 < 5 est vrai, donc g devient 2.",
      "else introduit l’autre cas. La valeur du milieu atteint ou dépasse le seuil.",
      "On place la borne droite au milieu. Cette position reste une réponse possible si toutes les cases précédentes sont trop petites.",
      "Les bornes ont fini par se rejoindre. On renvoie leur position commune.",
      "Le test assert vérifie que la réponse pour une liste vide vaut 0. La boucle ne commence même pas.",
      "On vérifie que la présence de deux 5 renvoie bien la position du premier, soit 2.",
      "Aucune valeur n’atteint 4. Le résultat 2 correspond à la longueur de la liste, juste après la dernière case."
    ]]
  },
  "suite-4": {
    title: "Quelle part des lettres sont des A ?",
    intro: "Un dictionnaire associe une clé à une valeur. Ici, la clé est une lettre et la valeur est son nombre d’apparitions, appelé effectif.",
    frames: [
      ["Ouvrir un compteur", "On lit ABACA de gauche à droite. Pour le premier A, aucun compteur n’existe encore. On part de 0 et on ajoute 1.", ["*A", "B", "A", "C", "A"], "A = 1"],
      ["Ajouter une lettre", "La lettre B a son propre compteur. L’effectif de A reste à 1.", ["A", "*B", "A", "C", "A"], "A = 1, B = 1"],
      ["Retrouver une clé", "On rencontre A une deuxième fois. On reprend le compteur existant et on ajoute 1.", ["A", "B", "*A", "C", "A"], "A = 2"],
      ["Finir le comptage", "On ouvre un compteur pour C, puis le dernier A porte son effectif à 3. La somme des effectifs donne le nombre total de lettres.", ["*A = 3", "B = 1", "C = 1"], "Total = 5"],
      ["Passer à la fréquence", "Une fréquence est une part du total. Trois lettres sur cinq sont des A, donc leur fréquence vaut 3 / 5 = 0,6.", ["*3 A", "5 lettres"], "60 %"]
    ],
    blocks: [[
      "La fonction effectifs reçoit une série de valeurs, par exemple le texte ABACA.",
      "Les accolades vides créent un dictionnaire. Il ne contient encore aucune lettre.",
      "La boucle for prend une lettre à chaque tour et la nomme x.",
      "d.get(x, 0) lit le compteur de x, ou donne 0 si x est absent. On ajoute 1 puis on range le résultat dans d[x].",
      "Après la boucle, on rend le dictionnaire complet des effectifs.",
      "On définit une seconde fonction qui calculera la part de chaque valeur dans la série.",
      "On réutilise la première fonction pour compter chaque lettre une seule fois par apparition.",
      "d.values() fournit les effectifs. sum les additionne, ce qui donne 3 + 1 + 1 = 5.",
      "Pour chaque clé x, on divise son effectif par le total. Les accolades rassemblent les résultats dans un nouveau dictionnaire.",
      "Ce test vérifie le cas vide. Il n’y a aucune clé à parcourir, donc aucune division à effectuer.",
      "On lit la fréquence associée à A et on vérifie qu’elle vaut 0.6, soit 60 %.",
      "On affiche les effectifs bruts de ABACA. A apparaît trois fois, B et C une fois chacun."
    ]]
  },
  "suite-14": {
    title: "Que mettre dans un sac de 5 kg ?",
    intro: "Chaque objet a un poids et une valeur. On cherche la plus grande valeur possible sans dépasser 5 kg. Chaque objet peut être pris une seule fois.",
    frames: [
      ["Préparer les choix", "A pèse 2 kg et vaut 6 points. B pèse 3 kg et vaut 8 points. C pèse 4 kg et vaut 11 points. Au départ le sac est vide.", ["A · 2 kg", "B · 3 kg", "C · 4 kg", "*Sac vide"], "0 point"],
      ["Essayer A", "Dès que le sac accepte au moins 2 kg, on peut prendre A. On mémorise ce résultat pour chaque capacité de 2 à 5 kg.", ["*A · 2 kg", "3 kg libres"], "6 points"],
      ["Ajouter B", "Si on prend B, il reste 2 kg. On sait déjà que ces 2 kg peuvent rapporter 6 points grâce à A. Au total, 8 + 6 vaut 14.", ["A · 2 kg", "*B · 3 kg"], "14 points"],
      ["Comparer avec C", "En prenant C, on n’a plus que 1 kg libre. Aucun autre objet ne tient. Les 11 points de C sont inférieurs aux 14 points de A et B.", ["C seul · 11", "*A + B · 14"], "A et B"]
    ],
    blocks: [[
      "La fonction sac reçoit une liste de couples (poids, valeur) et la capacité maximale W du sac.",
      "On crée une case pour chaque capacité de 0 à W incluse. dp[c] mémorise la meilleure valeur obtenue pour une capacité c. Toutes les cases valent 0 au départ.",
      "Chaque tour lit un objet et sépare son poids p de sa valeur v. Pour A, p vaut 2 et v vaut 6.",
      "On descend de W à p inclus. Ainsi, la case de capacité c − p n’a pas encore été modifiée pour cet objet. On évite de le prendre deux fois.",
      "max garde le meilleur de deux choix. Ignorer l’objet rapporte dp[c]. Le prendre rapporte sa valeur v plus le meilleur résultat pour la place restante.",
      "Une fois tous les objets examinés, on renvoie la valeur mémorisée pour la capacité maximale.",
      "assert vérifie que le meilleur choix pour 5 kg vaut 14. Ce sont les objets de 2 et 3 kg.",
      "Un seul objet est disponible. Même avec 4 kg de place, on ne peut prendre qu’une fois cet objet de 2 kg. La valeur reste 6.",
      "Si la liste est vide, aucun objet ne peut rapporter de points. On vérifie que la fonction renvoie 0."
    ]]
  },
  "suite-16": {
    title: "Combien de trajets pour arriver à D ?",
    intro: "Imagine des villes reliées par des trajets directs. Le parcours en largeur visite d’abord les villes à un trajet du départ, puis celles à deux trajets, et ainsi de suite.",
    frames: [
      ["Partir de A", "Une file est une liste d’attente. On y place A en premier. Pour rester à A, il faut zéro trajet.", ["*A", "B", "C", "D"], "A = 0"],
      ["Voir les voisins de A", "Depuis A, on peut rejoindre B ou C directement. On note leur distance et on les place dans cet ordre dans la file.", ["A", "*B", "C"], "B = C = 1"],
      ["Explorer B", "B arrive en tête. Il mène à D. Pour arriver à D, on a pris un trajet jusqu’à B, puis un deuxième jusqu’à D.", ["A", "B", "*D"], "D = 2"],
      ["Explorer C", "C mène aussi à D. On a déjà enregistré la distance de D. Comme les villes sont traitées par distance croissante, le premier trajet trouvé vers D était déjà minimal.", ["A", "*C", "D"], "D reste à 2"],
      ["Vider la file", "D ne mène à aucune autre ville. La file est vide. E n’a jamais été découvert car aucun chemin depuis A n’y mène.", ["A · 0", "B · 1", "C · 1", "D · 2", "*E · ?"], "E inaccessible"]
    ],
    blocks: [[
      "On importe deque, un outil Python qui permet d’ajouter des éléments à droite et de les retirer à gauche efficacement.",
      "La fonction distances reçoit G, qui indique les voisins de chaque ville, et source, la ville de départ.",
      "Le dictionnaire d associe chaque ville découverte à son nombre minimal de trajets. Au départ, seule A est connue, à distance 0.",
      "On crée une file qui contient uniquement la ville de départ.",
      "La boucle while continue tant qu’une ville attend d’être examinée.",
      "popleft retire la première ville de la file et la range dans u. Au premier tour, u vaut A.",
      "On parcourt les voisins de u. Depuis A, v prend la valeur B puis la valeur C.",
      "On vérifie que v n’a pas encore de distance enregistrée. Cela évite de l’ajouter plusieurs fois à la file.",
      "Pour arriver à v, il faut un trajet de plus que pour arriver à u. Depuis B, la distance de D vaut 1 + 1.",
      "append place la ville découverte à la fin de la file. Les villes déjà en attente passent avant elle.",
      "Une fois la file vide, la fonction renvoie les distances de toutes les villes accessibles.",
      "On commence à décrire le réseau dans un dictionnaire. A mène à B et C. B mène à D.",
      "On termine la description. C mène à D. Les listes vides indiquent que ni D ni E n’ont de voisin sortant.",
      "On vérifie les quatre distances obtenues en partant de A. E est absent car il est inaccessible."
    ]]
  },
  "suite-19": {
    title: "Comment compter les copies sans oublier un élève ?",
    intro: "Une table SQL ressemble à un tableau. Une jointure relie les lignes de deux tables grâce à une information commune, ici le numéro de l’élève.",
    frames: [
      ["Identifier les élèves", "Le premier tableau contient deux élèves. Un numéro unique permet de reconnaître chacun, même si deux élèves portent le même nom.", ["*1 · Lina", "2 · Sami"], "2 élèves"],
      ["Relier les copies", "Les trois copies portent le numéro d’élève 1. Elles appartiennent à Lina. Deux ont une note. NULL indique que la troisième note manque.", ["12", "16", "*NULL"], "Lina · 3 copies"],
      ["Garder Sami", "Une jointure gauche conserve chaque élève, même si aucune copie ne lui correspond. Les colonnes de copie restent alors vides pour Sami.", ["Lina · 3", "*Sami · 0"], "2 élèves gardés"],
      ["Compter les notes", "On rassemble les lignes de chaque élève. Pour Lina, trois numéros de copie sont présents mais seules deux notes sont renseignées.", ["12", "16", "*NULL"], "2 notes"],
      ["Calculer la moyenne", "La moyenne de Lina vaut (12 + 16) / 2. La note manquante ne compte pas comme un zéro. Pour Sami, aucune moyenne ne peut être calculée.", ["*Lina · 14", "Sami · NULL"], "Moyenne 14"]
    ],
    blocks: [[
      "WITH donne un nom à un tableau utilisable pendant la requête. Eleve possède deux colonnes, le numéro id et le nom.",
      "VALUES crée deux lignes. Le numéro de Lina est 1 et celui de Sami est 2.",
      "On ferme la définition de Eleve et on commence celle de Copie. Chaque copie a son propre numéro, un numéro d’élève et une note.",
      "Les copies 10, 11 et 12 appartiennent à l’élève 1. Leurs notes sont 12, 16 et une valeur manquante indiquée par NULL.",
      "Cette parenthèse ferme la définition du second tableau. Les deux tableaux sont prêts à être utilisés.",
      "SELECT choisit les colonnes du résultat. On affiche le nom et on compte les numéros de copie présents. AS nomme ce nombre copies.",
      "COUNT(c.note) compte les notes renseignées. AVG calcule leur moyenne. Ces deux calculs ignorent les valeurs NULL.",
      "FROM choisit Eleve comme tableau de départ. On lui donne le nom court e.",
      "LEFT JOIN relie chaque élève aux copies c dont le numéro d’élève correspond au sien. Le mot LEFT garde aussi Sami, qui n’a aucune copie.",
      "GROUP BY regroupe les lignes par numéro et nom d’élève. On obtient un bilan par élève, même en cas de noms identiques.",
      "ORDER BY trie par numéro croissant. Lina apparaît avant Sami. Le point-virgule termine la requête."
    ]]
  }
}
