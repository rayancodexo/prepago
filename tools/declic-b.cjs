module.exports = {
  10: {
    title: 'Combien de comparaisons faut-il faire ?',
    intro: 'La complexité décrit comment le travail augmente quand on ajoute des données. Pour compter les paires de notes identiques, prenons comme unité de travail une comparaison de deux notes.',
    frames: [
      ['Partir de la première note', 'Dans la liste 7, 4, 7, 9, on compare le premier 7 à chacune des trois notes suivantes. Il est égal au deuxième 7. On a donc trouvé une paire en trois tests.', ['*7', '4', '7', '9'], '3 tests'],
      ['Avancer d’une case', 'Le 4 a déjà été comparé au premier 7. On regarde seulement à droite, vers 7 et 9. Aucun des deux ne vaut 4.', ['7', '*4', '7', '9'], '3 + 2 = 5'],
      ['Comparer les deux dernières notes', 'Le deuxième 7 n’a plus qu’un voisin à droite, le 9. Les deux notes sont différentes. Le 9 n’a personne à sa droite.', ['7', '4', '*7', '9'], '5 + 1 = 6'],
      ['Distinguer le travail du résultat', 'On a fait six comparaisons pour trouver une seule paire égale. Le programme renvoie le nombre de paires, alors que la complexité mesure ici le nombre de tests.', ['3 tests', '2 tests', '*1 test', '0 test'], '1 paire'],
      ['Ajouter une cinquième note', 'La nouvelle note doit être comparée aux quatre précédentes. On passe de 6 à 10 tests. Avec n notes, la somme de 1 à n − 1 donne n(n − 1)/2 tests.', ['7', '4', '7', '9', '*5'], '6 + 4 = 10']
    ],
    blocks: [[
      'def crée une fonction nommée paires_egales. La liste à examiner s’appelle t dans cette fonction.',
      'On démarre le compteur de paires égales à zéro. Le signe = enregistre la valeur dans total.',
      'len(t) donne le nombre de notes. Pour quatre notes, range(4) fait prendre à i les positions 0, 1, 2 et 3. Python compte les positions à partir de 0.',
      'Pour chaque i, cette deuxième boucle place j à droite de i. Quand i vaut 0, j prend 1, 2 et 3. Quand i vaut 3, il ne reste aucune position à tester.',
      'Les crochets lisent une valeur à une position. Le double signe == demande si les valeurs sont égales, comme aux positions 0 et 2 de notre liste.',
      'Cette ligne décalée sous if s’exécute seulement en cas d’égalité. += 1 ajoute une unité au compteur.',
      'Une fois les deux boucles terminées, return transmet le résultat à celui qui a appelé la fonction. Ici, on reçoit 1.'
    ]]
  },
  11: {
    title: 'Où placer une nouvelle valeur dans une liste triée ?',
    intro: 'Le tri par insertion fonctionne comme une main de cartes. On range les cartes de gauche à droite et on fait de la place à la prochaine carte sans déranger l’ordre des précédentes.',
    frames: [
      ['Mettre le 4 de côté', 'Les trois premières valeurs sont déjà dans l’ordre croissant. On garde le 4 en mémoire pour pouvoir déplacer les autres valeurs sans le perdre.', ['2', '5', '8', '*4'], 'x = 4'],
      ['Décaler le 8', 'Le 8 est plus grand que 4. On le copie une case à droite. Le carré vide indique où l’on peut maintenant écrire.', ['2', '5', '*□', '8'], '1 décalage'],
      ['Décaler le 5', 'Le 5 dépasse lui aussi 4. On le copie à droite. La place disponible recule encore d’une case.', ['2', '*□', '5', '8'], '2 décalages'],
      ['Insérer le 4', 'Le 2 est plus petit que 4. On le laisse où il est et on écrit 4 juste après lui. Les quatre valeurs sont maintenant rangées.', ['2', '*4', '5', '8'], 'Liste triée']
    ],
    blocks: [[
      'On définit insertion, une fonction qui range les éléments directement dans la liste t reçue en entrée.',
      'La toute première valeur est déjà triée toute seule. On commence donc à la position 1 et on avance jusqu’à la dernière position, len(t) − 1.',
      'Cette ligne enregistre deux valeurs à la fois. Au dernier tour de notre exemple, x garde la valeur 4 et j garde sa position, 3.',
      'while répète les lignes décalées tant que les deux conditions reliées par and sont vraies. Il faut avoir un voisin à gauche et ce voisin doit être plus grand que x.',
      'On copie la valeur du voisin de gauche dans la case courante. La première copie remplace le 4 par le 8. Le 4 reste en sécurité dans x.',
      'j -= 1 fait reculer la position disponible d’une case. On revient alors au test de la boucle while.',
      'Quand les décalages sont finis, on écrit x dans la place disponible. Ici, t devient [2, 4, 5, 8]. La liste a été modifiée sur place.'
    ]]
  },
  12: {
    title: 'Comment mesurer la hauteur d’un arbre ?',
    intro: 'Un arbre binaire relie des éléments appelés nœuds. Chaque nœud peut avoir un enfant à gauche et un à droite. La hauteur compte les liens du plus long chemin qui descend depuis le premier nœud, la racine.',
    frames: [
      ['Lire les branches', 'Partons de 8. À gauche, on descend vers 3 puis vers 6. À droite, on descend vers 10. Pour mesurer la hauteur, on va remonter depuis les extrémités.', ['*8', '3 → 6', '10'], '2 branches'],
      ['Commencer par les feuilles', 'Les nœuds 6 et 10 n’ont aucun enfant. On les appelle des feuilles. Depuis chacun, il reste zéro lien à descendre.', ['*6', '10'], 'Hauteur 0'],
      ['Remonter jusqu’à 3', 'Pour aller de 3 à 6, on traverse un lien. On ajoute ce lien à la hauteur de 6, qui vaut zéro.', ['*3', '→', '6'], '1 + 0 = 1'],
      ['Comparer depuis 8', 'Le côté gauche donne deux liens, le droit un seul. Le plus long chemin est 8 → 3 → 6. Il contient trois nœuds et deux liens.', ['*8 → 3 → 6', '8 → 10'], 'Hauteur 2']
    ],
    blocks: [[
      'La fonction hauteur reçoit un arbre a. Elle pourra aussi servir à calculer la hauteur de chacune de ses branches.',
      'None représente une branche absente. On vérifie d’abord si l’arbre reçu est vide.',
      'On fixe la hauteur du vide à −1. Ainsi, une feuille dont les deux branches sont vides aura pour hauteur 1 + (−1) = 0.',
      'Chaque nœud est décrit par trois éléments. On les sépare dans x pour la valeur, g pour la branche gauche et d pour la droite.',
      'La fonction se rappelle elle-même pour chaque branche. max retient la plus grande hauteur et on ajoute le lien qui mène à cette branche. Pour 8, on obtient 1 + max(1, 0) = 2.'
    ], [
      'Le premier nombre, 8, est la racine. Le groupe qui commence par 3 décrit son côté gauche. Le 3 n’a pas d’enfant gauche et son enfant droit est la feuille 6.',
      'Ce groupe décrit le côté droit de 8. Le 10 est une feuille car ses deux enfants valent None. La dernière parenthèse ferme l’arbre entier.'
    ]]
  },
  13: {
    title: 'Comment réserver le plus de séances dans une salle ?',
    intro: 'Un algorithme glouton choisit à chaque étape ce qui paraît le plus avantageux sur le moment. Pour accueillir le plus de séances possible, on choisit parmi les séances compatibles celle qui libère la salle le plus tôt.',
    frames: [
      ['Ranger par heure de fin', 'Chaque créneau indique une heure de début et une heure de fin. La séance de 2 à 3 finit à 3, avant toutes les autres. On la prend en premier.', ['*2–3', '3–4', '1–5', '4–6'], 'Libre à 3'],
      ['Enchaîner sans attendre', 'La séance de 3 à 4 commence exactement quand la précédente finit. Les deux séances peuvent donc se suivre.', ['2–3', '*3–4', '1–5', '4–6'], 'Libre à 4'],
      ['Écarter le conflit', 'La séance de 1 à 5 aurait commencé à 1, bien avant la libération de la salle à 4. On la saute sans modifier le planning.', ['2–3', '3–4', '*1–5', '4–6'], '2 séances'],
      ['Garder le dernier créneau', 'La séance de 4 à 6 est compatible. En choisissant les fins les plus proches, on a gardé assez de place pour trois séances.', ['2–3', '3–4', '*4–6'], '3 séances']
    ],
    blocks: [[
      'planning reçoit une collection de créneaux. Chaque créneau est une paire, par exemple (2, 3) pour une séance de 2 à 3.',
      'fin indique quand la salle devient libre. La valeur initiale est moins l’infini, plus petite que toute heure possible. Le premier créneau peut donc être accepté.',
      'Les crochets vides créent une liste où ranger les séances retenues.',
      'sorted classe les créneaux. La petite fonction lambda indique de lire le deuxième élément c[1], l’heure de fin. La boucle récupère chaque début dans a et chaque fin dans b.',
      'Le signe >= signifie « supérieur ou égal ». Une séance peut commencer dès que la salle est libre, y compris à la même heure.',
      'append ajoute la paire (a, b) à la fin de la liste des séances retenues.',
      'La prochaine séance devra attendre la fin b de celle que l’on vient d’accepter. Si un créneau est refusé, cette ligne ne s’exécute pas.',
      'On renvoie la liste des créneaux choisis. Ici, elle contient (2, 3), (3, 4) et (4, 6).'
    ]]
  },
  14: {
    title: 'Comment rendre 6 avec le moins de pièces possible ?',
    intro: 'La programmation dynamique consiste à résoudre de petits problèmes et à conserver leurs réponses pour les réutiliser. Prenons autant de pièces de 1, de 3 et de 4 que nécessaire.',
    frames: [
      ['Repérer le piège', 'Prendre la plus grosse pièce de 4 laisse 2 à rendre. Il faut alors deux pièces de 1. Peut-on faire mieux que trois pièces ?', ['*4', '1', '1'], '3 pièces'],
      ['Préparer les petites sommes', 'Pour rendre 0, il faut zéro pièce. Pour 1, il en faut une. Pour 2, il en faut deux. Les sommes 3 et 4 demandent chacune une seule pièce.', ['0 → 0', '1 → 1', '2 → 2', '*3 → 1', '4 → 1'], 'Somme → coût'],
      ['Calculer le coût de 5', 'On peut faire 5 avec 4 et 1. Une seule pièce de 5 n’existe pas. On enregistre donc 2 comme minimum pour 5.', ['4', '*1'], '5 → 2'],
      ['Essayer chaque dernière pièce', 'Si on termine par 1, il reste 5 à former. Si on termine par 3, il reste 3. Si on termine par 4, il reste 2. On ajoute une pièce au coût déjà connu de chaque reste.', ['1 + 5 → 3', '*3 + 3 → 2', '4 + 2 → 3'], 'Minimum 2'],
      ['Lire la meilleure solution', 'Une pièce de 3 complète une autre pièce de 3. On rend exactement 6 avec deux pièces, soit une de moins qu’au premier essai.', ['3', '*3'], '2 pièces']
    ],
    blocks: [[
      'La fonction table reçoit les valeurs des pièces disponibles et la somme cible S. Ici, on lui donne [1, 3, 4] et 6.',
      'On construit une liste d où la case d[s] contient le minimum de pièces pour la somme s. La première case vaut 0. Les six autres valent provisoirement l’infini, faute de solution connue.',
      'La boucle traite les sommes dans l’ordre croissant. range exclut la borne de droite, donc on écrit S + 1 pour aller jusqu’à S inclus.',
      'Pour chaque somme s, on essaie tour à tour 1, 3 et 4 comme dernière pièce p.',
      'On utilise seulement les pièces qui ne dépassent pas la somme visée. Pour faire 2, seule la pièce de 1 convient.',
      'min garde le meilleur coût entre celui déjà inscrit et celui proposé. Pour s = 6 et p = 3, on ajoute une pièce au coût d[3] déjà connu. Cela donne 1 + 1 = 2.',
      'On rend toute la liste [0, 1, 2, 1, 1, 2, 2]. À la position 6, la valeur 2 indique le nombre minimal de pièces.'
    ]]
  },
  15: {
    title: 'Pourquoi accepter parfois une moins bonne solution ?',
    intro: 'Le recuit simulé est une méthode de recherche qui autorise parfois un détour pour sortir d’une impasse. Imaginons quatre cases alignées. Le nombre sur chaque case est son coût. On cherche le coût le plus bas en passant seulement d’une case à sa voisine.',
    frames: [
      ['Observer le blocage', 'On démarre sur 2. La seule case accessible en un pas coûte 4. Si on exige une amélioration à chaque pas, on reste bloqué ici.', ['*2', '4', '3', '1'], 'Record 2'],
      ['Mesurer le détour', 'Passer de 2 à 4 augmente le coût de 2. Avec un réglage appelé température fixé à 2, la règle du recuit donne environ 37 % de chances d’accepter cette hausse.', ['*2', '4', '3', '1'], 'Hausse de 2'],
      ['Faire le tirage', 'Le tirage donne 0,25. Ce nombre est inférieur à 0,37, donc on passe sur 4. On conserve le record de 2 pour ne pas perdre la meilleure solution trouvée.', ['2', '*4', '3', '1'], 'Record 2'],
      ['Redescendre', 'On propose ensuite de passer de 4 à 3. C’est mieux que la case actuelle, donc on accepte sans tirage. Le record reste à 2.', ['2', '4', '*3', '1'], 'Record 2'],
      ['Atteindre un meilleur coût', 'On passe de 3 à 1. Cette fois on bat aussi le record. Un autre tirage aurait pu refuser le détour initial, donc le succès de cette recherche n’est pas garanti.', ['2', '4', '3', '*1'], 'Record 1']
    ],
    blocks: [[
      'On importe la fonction exponentielle exp depuis le module math. Ici, elle transforme le coût d’un détour en probabilité d’acceptation.',
      'On importe random, une fonction qui tire au hasard un nombre entre 0 inclus et 1 exclu.',
      'accepter reçoit delta, le nouveau coût moins le coût actuel, et une température T strictement positive. Une température plus élevée rend les hausses plus faciles à accepter.',
      'Si delta est négatif ou nul, la fonction renvoie True immédiatement. Sinon, elle compare le tirage à exp(−delta / T). Ici, 0,25 est inférieur à exp(−1) ≈ 0,368, donc le déplacement est accepté.'
    ]]
  },
  16: {
    title: 'Combien de routes faut-il prendre pour rejoindre D ?',
    intro: 'Un graphe représente des objets et leurs liens. Ici, les villes sont les sommets et les routes sont les liens, appelés arêtes. On compte une unité par route. Le parcours en largeur visite d’abord les villes les plus proches.',
    frames: [
      ['Partir de A', 'Les routes sont A–B, A–C, B–D et C–D. Pour rester en A, on prend zéro route. On place A dans une file, la liste des villes qui attendent leur tour.', ['*A', 'B', 'C', 'D'], 'A à 0'],
      ['Examiner les voisins de A', 'On retire A de la file. B et C sont accessibles en une seule route. On note leur distance et on les place dans la file dans cet ordre.', ['A', '*B', 'C'], 'File B, C'],
      ['Explorer B', 'B sort en premier. A est déjà connue. Pour atteindre D depuis A, on peut prendre A–B puis B–D. On inscrit 2 pour D et on la place après C.', ['A', 'B', '*D'], 'File C, D'],
      ['Retrouver D depuis C', 'C mène aussi à D en un pas. D est déjà marquée à la distance 2, donc on ne l’ajoute pas une seconde fois.', ['A', '*C', 'D'], 'File D'],
      ['Terminer la visite', 'Depuis D, les villes B et C sont déjà connues. La file est vide. Comme on a exploré toutes les villes à un pas avant celles à deux pas, la première distance trouvée pour D est minimale.', ['A → 0', 'B → 1', 'C → 1', '*D → 2'], '2 routes']
    ],
    blocks: [[
      'deque permet de créer une file d’attente efficace. On y ajoute les villes à droite et on les retire à gauche.',
      'distances reçoit le réseau g et la ville de départ s. Dans notre exemple, s est la ville A.',
      'Les accolades créent un dictionnaire qui associe une distance à chaque ville découverte. On commence par A à distance 0.',
      'On crée la file avec une seule ville à explorer, le point de départ.',
      'while file répète le bloc qui suit tant que la file contient au moins une ville.',
      'popleft retire la ville qui attend depuis le plus longtemps. On la nomme u. La première fois, c’est A.',
      'g[u] donne les voisins de u. La boucle place chaque voisin dans v, d’abord B puis C quand u vaut A.',
      'On continue uniquement si v n’apparaît pas encore dans le dictionnaire. Cela évite de visiter deux fois la même ville.',
      'Pour arriver à v, on ajoute une route au trajet vers u. Par exemple, depuis B à distance 1, on découvre D à distance 2.',
      'append ajoute v à la fin de la file pour examiner ses propres voisins plus tard.',
      'Quand la file se vide, on renvoie les distances de toutes les villes accessibles depuis s.'
    ], [
      'Chaque ville est associée à ses voisines. Depuis A, on peut aller à B ou C. Depuis B, on peut aller à A ou D.',
      'On complète le réseau. C est reliée à A et D, et D est reliée à B et C. Chaque route est indiquée dans les deux sens.',
      'On lance la recherche à partir de A. print affiche le dictionnaire obtenu, avec 0 pour A, 1 pour B et C, et 2 pour D.'
    ]]
  },
  17: {
    title: 'Comment deviner la catégorie d’un point ?',
    intro: 'La méthode des k plus proches voisins utilise des exemples dont on connaît déjà la catégorie. Pour classer un nouveau point, on demande aux k exemples les plus proches de voter. Ici, k vaut 3.',
    frames: [
      ['Placer le point inconnu', 'Le point à classer est (1, 1). Les nombres indiquent sa position horizontale et verticale. Les quatre exemples connus appartiennent aux catégories A ou B.', ['*(1,1) ?', '(1,2) A', '(3,1) B', '(2,3) B', '(5,1) A'], '3 voix à retenir'],
      ['Mesurer les écarts', 'Pour (2, 3), les écarts avec (1, 1) valent 1 et 2. On met chaque écart au carré puis on additionne. On obtient 1 × 1 + 2 × 2 = 5. Plus ce résultat est petit, plus le voisin est proche.', ['(1,1)', '*(2,3)', '1² + 2²'], '5'],
      ['Ranger les voisins', 'En répétant le calcul, on trouve les distances au carré 1, 4, 5 et 16. Les mettre dans l’ordre croissant donne le même classement que les distances elles-mêmes.', ['1 · A', '4 · B', '5 · B', '*16 · A'], '16 écarté'],
      ['Compter les voix', 'On garde les trois premiers exemples. Deux portent la catégorie B et un seul la catégorie A. Le programme prédit B, même si le voisin le plus proche est de catégorie A.', ['A', 'B', '*B'], 'B gagne 2 à 1']
    ],
    blocks: [[
      'On importe Counter, un outil qui compte combien de fois chaque catégorie apparaît.',
      'predire reçoit les exemples déjà classés, le point inconnu et le nombre k de voisins à retenir. Chaque exemple contient deux coordonnées puis sa catégorie.',
      'On sépare les deux coordonnées du point inconnu. Ici, x vaut 1 et y vaut 1.',
      'On définit une petite fonction interne qui calcule la distance au carré entre un exemple e et notre point.',
      'e[0] et e[1] désignent les deux coordonnées de l’exemple. **2 élève au carré. Pour (2, 3), la somme vaut (2 − 1)² + (3 − 1)² = 5.',
      'sorted classe les exemples du plus proche au plus éloigné grâce à distance2. La tranche [:k] garde seulement les k premiers.',
      'e[2] lit la catégorie de chaque voisin. Counter compte les votes. most_common(1) fournit le résultat le plus fréquent, puis [0][0] en extrait la catégorie B. À égalité, la première catégorie rencontrée gagne.'
    ]]
  },
  18: {
    title: 'Quel coup choisir si l’adversaire joue au mieux ?',
    intro: 'La méthode minimax anticipe la réponse de l’adversaire. Tu joues le rôle de MAX et tu veux le plus de points possible. Ton adversaire, MIN, cherche à te laisser le moins de points possible.',
    frames: [
      ['Lire les deux possibilités', 'Tu choisis d’abord la gauche ou la droite. Ensuite, ton adversaire choisit ton score parmi les deux nombres du côté retenu.', ['*Gauche', '8 ou −2', 'Droite', '3 ou 5'], 'À toi de jouer'],
      ['Imaginer le choix de gauche', 'Si tu vas à gauche, ton adversaire choisit entre 8 et −2. Il te donne le plus petit nombre. Tu dois donc prévoir un score de −2.', ['8', '*−2'], 'Gauche → −2'],
      ['Imaginer le choix de droite', 'Si tu vas à droite, ton adversaire choisit le plus petit des scores 3 et 5. Il te laisse 3.', ['*3', '5'], 'Droite → 3'],
      ['Comparer les scores garantis', 'C’est maintenant à toi de choisir. Entre −2 et 3, tu préfères 3. Le score de 8 semblait attirant, mais ton adversaire pouvait te le refuser.', ['Gauche −2', '*Droite 3'], '3 garantis']
    ],
    blocks: [[
      'La fonction reçoit les choix possibles, appelés arbre. Par défaut, tour_max vaut True et MAX commence. Ici, on lui donne [[8, −2], [3, 5]].',
      'isinstance vérifie si on a une liste. Avec not, le test réussit quand il n’y a plus de liste de choix, juste un score.',
      'À la fin d’une partie, on renvoie le nombre tel quel. Il reste à comparer ce score avec ceux des autres fins possibles.',
      'Pour chaque choix, appelé fils, minimax se rappelle sur la suite de la partie. not tour_max change le joueur. Après le choix de MAX, c’est MIN qui décide.',
      'Si MAX joue, on retient le plus grand résultat. Si MIN joue, on retient le plus petit. MIN laisse −2 ou 3 selon le côté, puis MAX choisit 3.'
    ]]
  },
  19: {
    first: 1,
    title: 'Comment compter les copies sans oublier les absents ?',
    intro: 'Une base de données range les informations dans des tableaux appelés tables. SQL permet de les interroger. Ici, la table Eleve indique qui est inscrit et la table Copie contient une ligne par devoir rendu.',
    frames: [
      ['Repérer les identifiants', 'Chaque élève possède un numéro unique. Lina porte le numéro 1, Sami le 2 et Nora le 3. Une copie porte le numéro de son auteur. On peut ainsi relier les deux tables, même si deux élèves ont le même prénom.', ['*1 · Lina', '2 · Sami', '3 · Nora'], '3 inscrits'],
      ['Relier les copies', 'Dans la table Copie, on trouve deux lignes portant le numéro 1 et une ligne portant le numéro 2. Lina a donc rendu deux copies et Sami une seule.', ['*1 · 12/20', '1 · 16/20', '2 · 11/20'], '3 copies'],
      ['Conserver Nora', 'Aucune copie ne porte le numéro 3. Une jointure simple écarterait Nora. LEFT JOIN garde tous les élèves et met NULL, la valeur manquante, dans les colonnes de la copie absente.', ['Lina · 12', 'Lina · 16', 'Sami · 11', '*Nora · NULL'], '4 lignes'],
      ['Compter par élève', 'On rassemble les lignes de chaque élève. COUNT(c.eleve) compte les numéros présents du côté des copies. La valeur NULL de Nora ne compte pas. Nora apparaît donc bien avec zéro copie.', ['Lina · 2', 'Sami · 1', '*Nora · 0'], '3 élèves'],
      ['Calculer une moyenne', 'Supposons que tous les trois soient en MP. Si on exige au moins deux copies, seule Lina reste. Sa moyenne vaut (12 + 16) ÷ 2 = 14. C’est le calcul de la première requête ci-dessous.', ['12', '*16'], 'Lina · 14/20']
    ],
    blocks: [[
      'SELECT annonce les colonnes à afficher. On veut le numéro et le nom de chaque élève retenu. AVG calcule la moyenne de ses notes et AS nomme le résultat moyenne.',
      'FROM indique la table de départ, Eleve. On lui donne le nom court e. Ainsi, e.nom désigne la colonne nom de cette table.',
      'JOIN relie Eleve à Copie, abrégée en c. ON précise que le numéro inscrit sur la copie doit correspondre à celui de l’élève. Les élèves sans copie disparaissent ici.',
      'WHERE garde seulement les lignes des élèves de la filière MP avant le calcul des moyennes.',
      'GROUP BY regroupe les lignes d’un même élève. Le numéro permet de séparer deux personnes qui portent le même nom.',
      'HAVING filtre les groupes obtenus. COUNT(*) compte leurs lignes. Il faut ici au moins deux copies, ce qui conserve Lina et écarte Sami.',
      'ORDER BY classe les résultats. DESC met les meilleures moyennes en premier. En cas d’égalité, les numéros des élèves sont rangés du plus petit au plus grand.'
    ], [
      'Cette fois, on affiche le numéro, le nom et le nombre de copies. COUNT(c.eleve) ignore les valeurs manquantes. AS donne le nom total à cette colonne.',
      'On part de la table des inscrits, appelée e dans cette requête.',
      'LEFT JOIN conserve chaque élève, même quand aucune copie ne correspond à son numéro. Nora garde une ligne avec NULL du côté des copies.',
      'On regroupe les lignes par élève pour compter ses copies. Le résultat donne 2 pour Lina, 1 pour Sami et 0 pour Nora.'
    ]]
  }
}
