module.exports = {
  10: ['Compter les comparaisons', 'Pour chaque indice i de 0 à n − 1, on compare T[i] à tous les éléments situés strictement avant lui. Chaque comparaison coûte une unité.', [
    ['Tracer', ['i = 0', 'i = 1', '*i = 2', 'i = 3'], 'Combien de comparaisons effectue le tour i = 2 ?', ['1', '2', '3'], 1, 'Énumère les indices strictement inférieurs à i.', 'Seuls les indices 0 et 1 précèdent 2. Le tour i coûte donc i comparaisons.'],
    ['Additionner', ['0', '1', '2', '3', '*Total'], 'Quel est le coût total pour n = 4 ?', ['6', '10', '16'], 0, 'Additionne les coûts des quatre tours.', '0 + 1 + 2 + 3 = 6. Chaque paire est comparée une fois.'],
    ['Généraliser', ['0', '1', '…', '*n − 1'], 'Quel est le nombre exact de comparaisons ?', ['n²', 'n(n + 1)/2', 'n(n − 1)/2'], 2, 'La moyenne des termes vaut la demi-somme des extrêmes.', 'Les n termes ont pour moyenne (n − 1)/2. Le coût est quadratique.']
  ]],
  11: ['Fusionner sans déplacer les ex æquo', 'Fusionne les listes triées [2a, 6] et [2b, 4]. Les lettres distinguent deux clés égales. Dans le tableau initial, a précède b.', [
    ['Départager', ['2a', '6', '*Égalité', '2b', '4'], 'Pour garantir la stabilité, quelle valeur extraire en premier ?', ['2b', '4', '2a'], 2, 'Retrouve l’ordre d’origine des deux clés égales.', 'Prendre 2a avant 2b conserve leur ordre relatif. En cas d’égalité, on privilégie la moitié gauche.'],
    ['Avancer', ['6', '│', '*2b', '4'], 'Après avoir extrait 2a, quelles sont les deux têtes à comparer ?', ['6 et 2b', '2a et 4', '6 et 4'], 0, 'Seul le curseur de la liste qui a fourni 2a avance.', 'Le curseur gauche pointe sur 6. Celui de droite reste sur 2b, qui sort ensuite.'],
    ['Terminer', ['Sortie 2a,2b', '6', '*4'], 'Combien de comparaisons de clés faut-il encore ?', ['0', '1', '2'], 1, 'Dès qu’une liste est vide, recopie le reste de l’autre.', 'On compare 6 et 4 puis on recopie 6. Le résultat est [2a, 2b, 4, 6].']
  ]],
  12: ['Dérouler un parcours infixe', 'La racine 8 a pour fils gauche 3 et pour fils droit 10. Le nœud 3 a deux fils, 1 à gauche et 6 à droite. Les autres nœuds sont des feuilles.', [
    ['Descendre', ['8', '*3', '1 ou 6'], 'Quelle clé est visitée en premier en infixe ?', ['1', '8', '3'], 0, 'Descends à gauche tant qu’un fils gauche existe.', 'On descend de 8 à 3 puis à 1. La feuille 1 est visitée immédiatement.'],
    ['Remonter', ['1 visité', '*3', '6'], 'Après 1, quelle clé visite-t-on ?', ['6', '8', '3'], 2, 'La racine d’un sous-arbre se place entre ses deux sous-arbres.', 'Le sous-arbre gauche de 3 est terminé. On visite 3 avant son fils droit 6.'],
    ['Conclure', ['1, 3, 6', '*8', '10'], 'Quelle suite complète le parcours ?', ['10, 8', '8, 10', '3, 8, 10'], 1, 'Le sous-arbre gauche de la racine est entièrement visité.', 'On visite 8 puis 10. Les clés sortent en ordre croissant car cet arbre est un arbre binaire de recherche.']
  ]],
  13: ['Remplir une salle par choix glouton', 'Maximise le nombre de séances dans une salle. Les horaires sont A [8,12[, B [9,10[, C [10,11[, D [11,13[. Deux séances peuvent se toucher.', [
    ['Trier', ['A → 12', 'B → 10', 'C → 11', 'D → 13', '*Fins'], 'Quelle séance le critère de fin la plus précoce sélectionne-t-il en premier ?', ['A', 'B', 'C'], 1, 'Compare les heures de fin des quatre séances.', 'B se termine à 10 h. Ce choix libère la salle au plus tôt.'],
    ['Filtrer', ['B finit à 10', '*C dès 10', 'D dès 11'], 'Quelle séance choisir juste après B ?', ['C', 'D', 'A'], 0, 'Le début doit être supérieur ou égal à la fin précédente. Puis compare les fins.', 'C et D sont compatibles avec B. C finit avant D et laisse le créneau suivant disponible.'],
    ['Vérifier', ['B', 'C', '*11 h'], 'Combien de séances le planning optimal contient-il ?', ['2', '4', '3'], 2, 'D peut-elle suivre C ? A peut-elle coexister avec B ?', 'B, C et D se suivent. On ne peut pas en placer quatre car A chevauche B.']
  ]],
  14: ['Construire une table de monnaie', 'Avec des pièces de 1, 3 et 4 en quantité illimitée, note D[s] le minimum de pièces pour former exactement s. On vise 6.', [
    ['Initialiser', ['*D[0]', 'D[1]', 'D[2]'], 'Quelle valeur donner à D[0] ?', ['1', '∞', '0'], 2, 'Combien de pièces faut-il pour ne rien payer ?', 'La somme vide vaut 0. Ce cas de base permet de construire les autres états.'],
    ['Décomposer', ['D[1] = 1', 'D[2] = 2', 'D[4] = 1', '*D[5]'], 'Quelle est la valeur de D[5] ?', ['2', '3', '1'], 0, 'Teste les trois dernières pièces possibles et ajoute une pièce au coût du reste.', 'D[5] = 1 + min(D[4], D[2], D[1]) = 2. On peut prendre 4 et 1.'],
    ['Optimiser', ['D[5] = 2', 'D[3] = 1', 'D[2] = 2', '*D[6]'], 'Quelle dernière pièce minimise le nombre de pièces pour 6 ?', ['4', '3', '1'], 1, 'À chaque pièce p, associe le coût D[6 − p].', 'Avec 3, le reste 3 coûte une pièce. On obtient 3 + 3, mieux que le choix glouton 4 + 1 + 1.']
  ]],
  15: ['Décider une transition de recuit', 'On minimise un coût. Le coût actuel et le meilleur coût valent 12. Un voisin coûte 14. La température vaut 2 et le tirage uniforme vaut 0,25.', [
    ['Mesurer', ['Actuel 12', 'Voisin 14', '*Δ'], 'Que vaut la variation proposée moins actuelle ?', ['2', '−2', '14'], 0, 'Soustrais le coût de départ au coût du voisin.', 'Δ = 14 − 12 = 2. Le voisin dégrade donc la solution.'],
    ['Comparer', ['Δ = 2', 'T = 2', '*u = 0,25'], 'Sachant que exp(−1) ≈ 0,37, faut-il accepter ?', ['Refuser', 'Accepter', 'Tirer à nouveau'], 1, 'Compare u à exp(−Δ/T). On accepte si u est inférieur à ce seuil.', 'Le seuil vaut exp(−2/2) ≈ 0,37. Comme 0,25 est inférieur au seuil, on accepte.'],
    ['Mémoriser', ['Départ 12', '*Voisin 14'], 'Quel couple (coût actuel, meilleur coût) conserver ?', ['(12, 12)', '(14, 14)', '(14, 12)'], 2, 'Le record ne change que si le coût baisse sous ce record.', 'Le coût courant passe à 14, le record reste 12. Explorer une moins bonne solution ne fait pas oublier la meilleure.']
  ]],
  16: ['Explorer un réseau par couches', 'Les routes à double sens sont AB, AC, BD, CD et DE. Pars de A et traite les voisins par ordre alphabétique. Chaque route vaut un pas.', [
    ['Initialiser', ['*A', 'B', 'C'], 'Quelle file obtient-on juste après avoir traité A, tête à gauche ?', ['[A, B, C]', '[C, B]', '[B, C]'], 2, 'Retire A puis ajoute ses voisins dans l’ordre indiqué.', 'A quitte la file. B et C entrent à distance 1.'],
    ['Marquer', ['*B', 'C', 'D inconnu'], 'Quelle file reste après le traitement de B ?', ['[C, D]', '[D, C]', '[C, A, D]'], 0, 'Un sommet déjà vu ne revient jamais dans la file.', 'A est déjà marqué. D rejoint la file derrière C à distance 2. C ne remettra pas D dans la file.'],
    ['Propager', ['A : 0', 'B, C : 1', 'D : 2', '*E'], 'Quelle distance minimale sépare E de A ?', ['2', '3', '4'], 1, 'E est relié uniquement à D.', 'On ajoute un pas à la distance de D. A → B → D → E réalise cette distance de 3.']
  ]],
  17: ['Classer un point par voisinage', 'Classe P(1,1) avec k = 3. Les points rouges sont A(1,2) et D(5,1). Les bleus sont B(3,1) et C(1,4).', [
    ['Mesurer', ['P(1,1)', '*B(3,1)'], 'Quelle est la distance euclidienne au carré entre P et B ?', ['2', '4', '16'], 1, 'Additionne les carrés des deux écarts de coordonnées.', 'Les écarts valent 2 et 0. La somme des carrés vaut 4.'],
    ['Sélectionner', ['A : 1', 'B : 4', 'C : 9', 'D : 16', '*k = 3'], 'Quel point reste en dehors du vote ?', ['A', 'C', 'D'], 2, 'Conserve les trois plus petites distances au carré.', 'D a la plus grande distance au carré. La racine carrée étant croissante, elle ne changerait pas le classement.'],
    ['Voter', ['A rouge', 'B bleu', 'C bleu', '*Vote'], 'Quelle classe obtient le vote majoritaire ?', ['Bleu', 'Rouge', 'Égalité'], 0, 'Chaque voisin retenu possède une voix.', 'Deux voix bleues contre une rouge donnent bleu. Le voisin le plus proche seul aurait donné rouge.']
  ]],
  18: ['Remonter un arbre minimax', 'MAX choisit gauche ou droite. MIN choisit ensuite l’un des gains de MAX. À gauche les gains sont 8 et 2, à droite 4 et 5. Chacun joue au mieux.', [
    ['Gauche', ['*MIN', '8', '2'], 'Quel gain MAX peut-il garantir en allant à gauche ?', ['8', '5', '2'], 2, 'MIN cherche à réduire le gain de MAX.', 'MIN choisit 2. La feuille 8 ne sera jamais choisie par un adversaire optimal.'],
    ['Droite', ['*MIN', '4', '5'], 'Quelle valeur remonte de la branche droite ?', ['4', '5', '4,5'], 0, 'La décision appartient toujours à MIN.', 'Le minimum de 4 et 5 vaut 4. Il ne s’agit pas d’un tirage au hasard.'],
    ['Racine', ['Gauche 2', '*MAX', 'Droite 4'], 'Quel choix est optimal pour MAX ?', ['Gauche', 'Droite', 'Indifférent'], 1, 'Compare les deux gains garantis.', 'MAX prend la plus grande valeur remontée, soit 4 à droite.']
  ]],
  19: ['Filtrer les groupes en SQL', 'Dans Copie(eleve_id, note), les lignes sont (7,8), (7,16), (8,18), (9,10), (9,12). On cherche les élèves ayant au moins deux copies et une moyenne de 12 ou plus.', [
    ['Regrouper', ['7 → 8,16', '8 → 18', '9 → 10,12', '*Clé'], 'Sur quelle colonne écrire GROUP BY ?', ['eleve_id', 'note', 'AVG(note)'], 0, 'Quelle valeur est commune à toutes les copies du même élève ?', 'eleve_id définit un groupe par élève. Regrouper par note mélangerait les élèves.'],
    ['Filtrer', ['GROUP BY', '*COUNT(*)', 'AVG(note)'], 'Quelle clause reçoit les conditions sur le nombre et la moyenne ?', ['WHERE', 'HAVING', 'ORDER BY'], 1, 'Les deux quantités ne sont connues qu’après le regroupement.', 'HAVING COUNT(*) >= 2 AND AVG(note) >= 12 filtre les groupes complets. WHERE filtrerait les lignes avant le calcul.'],
    ['Contrôler', ['7 : 2 copies', '8 : 1 copie', '9 : 2 copies', '*Moyennes'], 'Quels identifiants restent ?', ['7 et 8', '7 et 9', '7 seul'], 2, 'Calcule les moyennes de 7 et de 9. Vérifie aussi le nombre de copies de 8.', '7 atteint exactement 12 sur deux copies. 8 a une seule copie et 9 a une moyenne de 11.']
  ]],
  20: ['Éliminer avec pivot partiel', 'Résous le système L₁ : x + 2y = 7 et L₂ : 2x + 2y = 8. Utilise un pivot partiel dans la colonne de x.', [
    ['Pivoter', ['L₁ : 1', 'L₂ : 2', '*Colonne x'], 'Quelle ligne placer en tête ?', ['L₁', 'L₂', 'Aucune'], 1, 'Cherche le plus grand coefficient en valeur absolue dans la première colonne.', 'On place L₂ en tête, second membre inclus. Le pivot vaut 2 et le multiplicateur vaut 1/2.'],
    ['Éliminer', ['1, 2 │ 7', '*− ½ ×', '2, 2 │ 8'], 'Que devient la ligne initiale L₁ après soustraction de la moitié de L₂ ?', ['y = 3', '2y = 3', 'y = 1'], 0, 'Soustrais aussi la moitié du second membre.', 'Le terme en x disparaît. Il reste (2 − 1)y = 7 − 4, donc y = 3.'],
    ['Remonter', ['2x + 2y = 8', 'y = 3', '*x'], 'Quelle valeur obtient-on pour x ?', ['3', '2', '1'], 2, 'Remplace y dans la ligne du pivot avant de diviser.', '2x + 6 = 8 donne x = 1. Le couple (1, 3) vérifie également la première équation.']
  ]],
  21: ['Évaluer les poids de Lagrange', 'Interpole les mesures (0, 2), (2, 6) et (4, 18) par un polynôme de degré au plus deux. Estime P(1).', [
    ['Premier poids', ['*x₀ = 0', 'x₁ = 2', 'x₂ = 4'], 'Que vaut L₀(1) = (1 − 2)(1 − 4) / ((0 − 2)(0 − 4)) ?', ['−3/8', '1/8', '3/8'], 2, 'Calcule séparément les deux produits et vérifie leurs signes.', 'Le numérateur vaut 3 et le dénominateur vaut 8. Le premier poids vaut 3/8.'],
    ['Compléter', ['L₀ = 3/8', 'L₁ = 6/8', '*L₂'], 'Avec L₁(1) = 1 × (−3) / (2 × (−2)) = 6/8, quel est le dernier poids ?', ['1/8', '−1/8', '0'], 1, 'La somme des trois poids vaut 1 car la constante 1 est interpolée exactement.', 'L₂(1) = 1 − 9/8 = −1/8. Un poids peut être négatif.'],
    ['Combiner', ['2 × 3/8', '6 × 6/8', '18 × (−1/8)', '*Somme'], 'Quelle est la valeur de P(1) ?', ['3', '4', '6'], 0, 'Additionne les numérateurs sans oublier le signe du dernier poids.', 'P(1) = (6 + 36 − 18)/8 = 3. Les trois mesures contribuent au résultat.']
  ]],
  'suite-14': ['Choisir les objets sans doublon', 'Un sac de capacité 6 reçoit au plus une fois chaque objet. A pèse 2 et vaut 5, B pèse 3 et vaut 7, C pèse 4 et vaut 9. Traite-les dans cet ordre.', [
    ['Limiter', ['A : 2 kg', 'Valeur 5', '*Capacité 6'], 'Avec A seul, quelle valeur maximale atteint-on ?', ['5', '10', '15'], 0, 'La place disponible autorise-t-elle plusieurs exemplaires du même objet ?', 'Un seul A est disponible. Même avec une capacité de 6, sa contribution maximale vaut 5.'],
    ['Comparer', ['A : 2 kg', '*B : 3 kg', 'Capacité 6'], 'Avec A et B disponibles, quelle valeur maximale atteint-on ?', ['14', '7', '12'], 2, 'Teste la somme des poids avant d’ajouter les valeurs.', 'A et B pèsent 5 ensemble et rapportent 12. Prendre B deux fois est interdit.'],
    ['Arbitrer', ['Sans C : 12', '*C : 4 kg', 'Reste 2 kg'], 'Quel ensemble est optimal après traitement de C ?', ['A et B', 'A et C', 'B et C'], 1, 'Si tu prends C, complète avec un objet des étapes précédentes qui tient dans les 2 kg restants.', 'A et C rapportent 5 + 9 = 14 pour un poids de 6. B et C dépassent la capacité.']
  ]],
  'suite-16': ['Reconstruire un plus court chemin', 'Dans un graphe orienté, S mène à A et B, A et B mènent à C, C mène à T. Parcours en largeur depuis S par ordre alphabétique. Garde le premier parent de chaque sommet.', [
    ['Découvrir', ['File : A, B', '*C inconnu'], 'Quel sommet devient le parent de C ?', ['S', 'A', 'B'], 1, 'Regarde quel sommet sort de la file en premier.', 'A est traité avant B et découvre C. Son parent est donc A.'],
    ['Conserver', ['B → C', '*C déjà vu', 'File : C'], 'Quand B examine C, quelle action effectuer ?', ['Remplacer le parent', 'Ajouter C à nouveau', 'Garder le parent'], 2, 'Le premier chemin trouvé par un parcours en largeur est déjà minimal.', 'On garde A et on ne remet pas C dans la file. B permet un autre chemin de même longueur.'],
    ['Remonter', ['T ← C', 'C ← A', 'A ← S', '*Départ S'], 'Quel chemin renvoie la reconstruction depuis S ?', ['S → A → C → T', 'S → B → C → T', 'T → C → A → S'], 0, 'Suis les parents depuis T puis inverse la suite obtenue.', 'On remonte T, C, A, S. Une fois inversé, ce chemin va de S à T en trois arcs.']
  ]],
  'suite-19': ['Compter sans perdre les absents', 'Deux ateliers A et B figurent dans Atelier. Inscription contient pour A deux lignes avec des identifiants distincts et des notes 14 et NULL. B n’a aucune inscription. On veut une ligne par atelier.', [
    ['Joindre', ['A : 2 lignes', 'B : 0 ligne', '*Atelier'], 'En partant de la table Atelier, quelle jointure permet de garder B ?', ['INNER JOIN', 'CROSS JOIN', 'LEFT JOIN'], 2, 'La table à gauche doit garder ses lignes sans correspondance.', 'LEFT JOIN Inscription i ON i.atelier_id = a.id conserve B avec des colonnes de droite à NULL.'],
    ['Compter', ['B', 'i.id = NULL', '*Compteur'], 'Après regroupement par atelier, quelle expression compte zéro inscription pour B ?', ['COUNT(i.id)', 'COUNT(*)', 'COUNT(a.id)'], 0, 'Repère la colonne qui vaut NULL sur la ligne ajoutée pour B.', 'COUNT(i.id) ignore NULL. COUNT(*) et COUNT(a.id) compteraient la ligne conservée.'],
    ['Calculer', ['A : 14', 'A : NULL', '*AVG(note)'], 'Quelle moyenne SQL obtient-on pour A ?', ['7', '14', 'NULL'], 1, 'Une note manquante ne contribue pas au dénominateur.', 'AVG ignore NULL. La seule note renseignée vaut 14. Pour B, la moyenne est NULL.']
  ]]
}
