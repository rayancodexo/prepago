module.exports = {
  0: ["Décoder une mesure signée", "Un capteur transmet 10110 sur cinq bits en complément à deux. Retrouve la mesure.", [
    ["Poids", ["*1", "0", "1", "1", "0"], "En lecture non signée, quel est le poids du bit de gauche ?", ["32", "16", "8"], 1, "À droite, les poids commencent à 1 et doublent à chaque déplacement.", "Le bit de gauche est au rang 4, donc il pèse 2⁴ = 16."],
    ["Somme", ["16", "0", "*4", "2", "0"], "Quelle valeur obtiens-tu en lecture non signée ?", ["22", "26", "6"], 0, "Additionne les poids des trois bits actifs.", "Les positions 4, 2 et 1 contribuent pour 16 + 4 + 2 = 22."],
    ["Signe", ["22", "*bit fort 1", "5 bits"], "Quelle mesure a été transmise ?", ["−6", "−9", "−10"], 2, "Le bit fort vaut 1. Retranche le nombre de mots possibles sur cinq bits.", "Il y a 2⁵ = 32 mots. La mesure signée vaut 22 − 32 = −10."]
  ]],
  1: ["Compter les dépassements", "Pour T = [7, 9, 8, 10], on initialise c à 0. Pour chaque i dans range(1, 4), on ajoute 1 à c si T[i] > 8.", [
    ["Bornes", ["*range(1, 4)", "c = 0"], "Quels indices seront visités ?", ["0, 1, 2, 3", "1, 2, 3, 4", "1, 2, 3"], 2, "La borne de départ est incluse, celle d’arrêt est exclue.", "On commence à 1 et on s’arrête juste avant 4. T[0] est ignoré."],
    ["Seuil", ["7", "9", "*8", "10"], "Que vaut c juste après le traitement de i = 2 ?", ["1", "2", "0"], 0, "Compare séparément 9 et 8 au seuil, en respectant le signe strict.", "9 dépasse le seuil, tandis que 8 lui est égal. Le compteur reste à 1."],
    ["Sortie", ["c = 1", "*T[3] = 10"], "Quel résultat renvoie un return c placé après la boucle ?", ["1", "2", "3"], 1, "Traite la dernière case avant de quitter la fonction.", "10 dépasse aussi 8. Le compteur atteint 2 et le return transmet ce total."]
  ]],
  2: ["Déplier un appel récursif", "Pour n entier positif ou nul, S(0) = 0 et S(n) = n + S(n − 1) si n > 0. Calcule S(3).", [
    ["Descente", ["S(3)", "S(2)", "*S(1)"], "Quel appel reste à effectuer depuis S(1) ?", ["S(2)", "S(0)", "S(−1)"], 1, "Remplace n par 1 dans l’argument de l’appel récursif.", "S(1) attend le résultat de S(0) pour pouvoir lui ajouter 1."],
    ["Base", ["3 + …", "2 + …", "1 + …", "*S(0)"], "Combien d’additions restent en attente quand S(0) est atteint ?", ["3", "4", "1"], 0, "Chaque appel avec un argument strictement positif garde une addition en attente.", "Les appels sur 3, 2 et 1 attendent. S(0) renvoie directement 0."],
    ["Remontée", ["S(1) = 1", "S(2) = 3", "*S(3) = ?"], "Quelle valeur reçoit l’appelant initial ?", ["3", "5", "6"], 2, "Reprends l’addition suspendue dans S(3).", "S(3) ajoute 3 au résultat de S(2). On obtient 3 + 3 = 6."]
  ]],
  3: ["Prouver une division entière", "On part de q = 0 et r = 17. Tant que r ≥ 5, on retire 5 à r et on ajoute 1 à q.", [
    ["Invariant", ["q = 0", "r = 17", "*diviseur 5"], "Quelle égalité reste vraie après chaque tour ?", ["q + r = 17", "5q + r = 17", "q + 5r = 17"], 1, "Cherche un coefficient de q qui compense la perte de 5 dans r.", "À chaque tour, 5q augmente de 5 et r diminue de 5. Leur somme reste égale à sa valeur initiale, 17."],
    ["Terminaison", ["q = 1", "*r = 12", "5q + r = 17"], "Quelle quantité entière décroît strictement tout en restant positive ou nulle ?", ["5q + r", "q", "r"], 2, "La condition de boucle garantit qu’on peut encore soustraire 5.", "On ne retire 5 que si r ≥ 5. Le reste décroît dans les entiers naturels, donc la boucle termine."],
    ["Sortie", ["5q + r = 17", "*0 ≤ r < 5"], "Quel couple (q, r) satisfait les deux conditions finales ?", ["(3, 2)", "(2, 7)", "(4, −3)"], 0, "Teste la borne sur le reste en plus de l’égalité.", "17 = 5 × 3 + 2 et 0 ≤ 2 < 5. Les autres couples vérifient l’égalité mais violent la borne."]
  ]],
  4: ["Repérer les lignes partagées", "On crée A = [[2], [5]] puis B = A[:]. Suis les modifications de B pour retrouver A.", [
    ["Copie", ["A[0] → [2]", "*B[0] → ?"], "Après la copie, quelle expression est vraie ?", ["B is A", "B[0] is A[0]", "B == []"], 1, "La tranche copie le conteneur extérieur et conserve ses références.", "A et B sont deux listes distinctes qui désignent encore les mêmes lignes."],
    ["Mutation", ["A[0] → [2]", "*B[0][0] = 9"], "Que contient maintenant A[0] ?", ["[2]", "[5]", "[9]"], 2, "L’affectation cible une case à l’intérieur de la ligne commune.", "Les deux listes voient la modification du même objet. La première ligne de A devient [9]."],
    ["Remplacement", ["A[0] → [9]", "A[1] → [5]", "*B[1] = [8]"], "Que vaut A après cette nouvelle instruction ?", ["[[9], [5]]", "[[9], [8]]", "[[2], [5]]"], 0, "Cette fois, on remplace une référence dans la liste extérieure B.", "Seule B pointe vers la nouvelle ligne [8]. A conserve sa seconde ligne [5]."]
  ]],
  5: ["Simuler une file d’impression", "Les travaux A, B et C arrivent dans cet ordre. On utilise une deque, avec les ajouts à droite et le service à gauche.", [
    ["Service", ["*A", "B", "C"], "Quel travail sort au premier popleft() ?", ["C", "A", "B"], 1, "Le premier travail arrivé passe en premier.", "A quitte la tête de la file. Il reste B puis C."],
    ["Arrivée", ["B", "C", "*append(D)"], "Quel est l’ordre après l’arrivée de D ?", ["D, B, C", "B, D, C", "B, C, D"], 2, "Le nouveau travail rejoint la queue, derrière ceux déjà présents.", "append place D à droite de C, sans déplacer B de la tête."],
    ["Comparaison", ["B", "C", "*D"], "Par erreur, on appelle pop() au lieu de popleft(). Quel travail sort ?", ["D", "B", "C"], 0, "Observe l’extrémité utilisée par pop() sans argument.", "pop() retire à droite. D est servi avant B, comme au sommet d’une pile."]
  ]],
  6: ["Extraire une colonne numérique", "Un fichier contient la ligne « 07;12;5 » suivie d’un saut de ligne. Les deux derniers champs sont des quantités à additionner.", [
    ["Découpage", ["*07;12;5", "fin de ligne"], "Combien de champs donne ligne.strip().split(';') ?", ["2", "3", "4"], 1, "Chaque séparateur marque la frontière entre deux champs.", "Deux points-virgules délimitent trois chaînes. strip() retire le saut de ligne final."],
    ["Types", ["'07'", "*'12'", "'5'"], "Que vaut champs[1] + champs[2] avant conversion ?", ["17", "'17'", "'125'"], 2, "Sur deux chaînes, + effectue une concaténation.", "Les caractères de '5' sont ajoutés après ceux de '12'. Le résultat reste une chaîne."],
    ["Conversion", ["int('12')", "*int('5')"], "Quelle expression fournit le total entier 17 ?", ["int('12' + '5')", "int('12') + int('5')", "'12' + int('5')"], 1, "Convertis chaque quantité avant d’effectuer l’opération.", "Une fois les deux champs convertis, + additionne des entiers. Une conversion après concaténation donnerait 125."]
  ]],
  7: ["Calculer une case avec NumPy", "A et B sont deux tableaux NumPy. A = [[1, 2], [3, 4]] et B = [[2, 0], [1, 5]]. Compare les produits.", [
    ["Indices", ["[1, 2]", "*[3, 4]"], "Quelle valeur se trouve en A[1, 0] ?", ["3", "2", "4"], 0, "Les indices commencent à 0. Lis la ligne avant la colonne.", "La seconde ligne est [3, 4]. Son premier élément est 3."],
    ["Terme à terme", ["A[1,0] = 3", "*B[1,0] = 1"], "Quelle est la valeur de (A * B)[1, 0] ?", ["10", "3", "6"], 1, "Avec *, seuls les éléments de mêmes indices interviennent.", "NumPy multiplie ici 3 par 1. La case vaut 3."],
    ["Matrice", ["[3, 4]", "*[2, 1]ᵀ"], "Que vaut (A @ B)[1, 0] ?", ["3", "6", "10"], 2, "Multiplie la ligne 1 de A par la colonne 0 de B, puis somme les produits.", "Le produit scalaire donne 3 × 2 + 4 × 1 = 10."]
  ]],
  8: ["Éclaircir sans débordement", "Une bande de trois pixels en uint8 vaut [0, 80, 235]. Augmente chaque intensité de 30 en saturant au blanc.", [
    ["Type", ["0", "80", "*235"], "Quel type NumPy permet de calculer les sommes sans débordement ?", ["int8", "uint8", "int16"], 2, "Le dernier pixel dépassera la valeur maximale sur huit bits non signés.", "int16 peut représenter les trois sommes, y compris 265. uint8 s’arrête à 255."],
    ["Addition", ["30", "110", "*235 + 30"], "Avant saturation, quelle est la dernière intensité en int16 ?", ["265", "255", "9"], 0, "La limite de luminosité sera appliquée seulement à l’étape suivante.", "La somme exacte est 265. Une addition directe en uint8 pourrait ramener cette valeur à 9."],
    ["Saturation", ["30", "110", "*265"], "Quelle bande obtient-on avec np.clip(J, 0, 255).astype(np.uint8) ?", ["[30, 110, 9]", "[30, 110, 255]", "[0, 80, 235]"], 1, "Seules les valeurs hors de l’intervalle sont ramenées à la borne la plus proche.", "Les deux premiers pixels restent inchangés après le clip. Le troisième atteint le blanc, 255."]
  ]],
  9: ["Intégrer des mesures par trapèzes", "Une pompe débite 2, 6 puis 4 litres par seconde aux instants 0, 2 et 4 secondes. Estime le volume écoulé.", [
    ["Pas", ["0 s", "*2 s", "4 s"], "Quel pas h sépare deux relevés consécutifs ?", ["2 s", "4 s", "4/3 s"], 0, "Trois points délimitent deux intervalles.", "La durée totale de 4 secondes est divisée en deux intervalles de 2 secondes."],
    ["Poids", ["2 L/s", "*6 L/s", "4 L/s"], "Dans la somme à multiplier par h, quel coefficient reçoit le débit central ?", ["½", "1", "2"], 1, "Le relevé central appartient aux deux trapèzes.", "Chaque trapèze apporte une moitié de ce débit. Les deux moitiés donnent un coefficient total de 1."],
    ["Volume", ["2/2", "6", "4/2", "*h = 2 s"], "Quel volume estime la méthode ?", ["12 L", "9 L", "18 L"], 2, "Multiplie la somme pondérée des débits par le pas de temps.", "Le volume vaut 2 × (1 + 6 + 2) = 18 litres. Les deux trapèzes apportent 8 et 10 litres."]
  ]],
  "suite-1": ["Suivre une variable locale", "Le programme fixe x = 4. La fonction f(x) exécute x = 2*x puis return x + 1. On calcule y = f(x + 1).", [
    ["Argument", ["x = 4", "*f(x + 1)"], "Quelle valeur reçoit le paramètre local x à l’entrée de f ?", ["4", "5", "8"], 1, "L’expression de l’argument est évaluée avant l’appel.", "Le programme calcule 4 + 1, puis associe la valeur 5 au paramètre local."],
    ["Calcul", ["x local = 5", "*x = 2*x"], "Quelle valeur renvoie f après l’affectation et le return ?", ["10", "9", "11"], 2, "Le return ajoute encore une unité après le doublement.", "Le nom local x désigne maintenant 10. La valeur renvoyée est 10 + 1 = 11."],
    ["Portée", ["y = 11", "*x global ?"], "Que donne print(x, y) dans le programme principal ?", ["4 11", "10 11", "5 11"], 0, "Le paramètre et la variable du programme principal portent le même nom dans deux espaces distincts.", "L’affectation dans f modifie seulement le nom local. Le programme conserve x = 4 et reçoit 11 dans y."]
  ]],
  "suite-3": ["Trouver la première occurrence", "Dans T = [2, 4, 4, 6, 9, 11], cherche le premier indice tel que T[i] ≥ 4. On part de g = 0 et d = 6 avec m = (g + d) // 2.", [
    ["Réduire", ["2", "4", "4", "*6", "9", "11"], "Au premier tour, m = 3. Quelles bornes conserver ?", ["(4, 6)", "(0, 2)", "(0, 3)"], 2, "T[m] atteint le seuil. Conserve m comme borne droite possible.", "T[3] = 6. À partir de 3, tout atteint le seuil. La recherche continue avec d = 3."],
    ["Égalité", ["g = 0", "*T[1] = 4", "d = 3"], "À l’égalité, comment poursuivre la recherche de la première occurrence ?", ["d = 1", "g = 2", "d = 0"], 0, "Une valeur égale pourrait encore exister plus à gauche.", "Fixer d à 1 conserve le candidat tout en laissant l’indice 0 à examiner."],
    ["Frontière", ["*T[0] = 2", "d = 1"], "Le dernier milieu vaut 0. Quel indice renvoyer ?", ["0", "1", "2"], 1, "Écarte l’indice dont la valeur est sous le seuil et compare les nouvelles bornes.", "T[0] < 4, donc g devient 1. Les bornes coïncident à 1, premier indice où la valeur atteint 4."]
  ]],
  "suite-4": ["Mesurer une fréquence", "On parcourt la série P, Q, P, R, P avec un dictionnaire d initialement vide. Calcule la fréquence de P.", [
    ["Création", ["d = {}", "*P"], "À la première lecture, que donne d.get('P', 0) avant l’incrément ?", ["0", "1", "KeyError"], 0, "Le second argument de get est la valeur de secours si la clé manque.", "P est absent. get fournit 0, puis l’affectation enregistre 0 + 1 pour P."],
    ["Mise à jour", ["P → 1", "Q → 1", "*lecture P"], "Après la troisième lecture, quels sont les compteurs (P, Q) ?", ["(1, 1)", "(2, 1)", "(2, 2)"], 1, "Seule la clé de la lettre lue est mise à jour.", "Le compteur de P passe de 1 à 2. Q reste à 1 et la somme des compteurs vaut 3."],
    ["Fréquence", ["*P → 3", "Q → 1", "R → 1"], "Quelle est la fréquence finale de P ?", ["1/3", "3/3", "3/5"], 2, "Le dénominateur compte les observations, pas les clés distinctes.", "Les effectifs totalisent 3 + 1 + 1 = 5. Les trois P représentent donc 3/5, soit 60 % des lectures."]
  ]]
}
