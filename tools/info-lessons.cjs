module.exports = [
  {
    parent: 1,
    title: "Fonctions et portée des variables",
    goal: "Une sonde affiche 21 °C. Après correction de −2 °C, que contiennent les variables du programme ?",
    steps: [
      ["Appel", "La variable mesure vaut 21. L’appel corriger(mesure, −2) associe localement 21 à mesure et −2 à biais."],
      ["Calcul", "Dans la fonction, mesure reçoit 21 − 2 = 19. La variable du même nom dans le programme principal garde la valeur 21."],
      ["Retour", "return transmet 19. La variable temperature reçoit cette valeur et le programme affiche 21 puis 19."]
    ],
    notion: "Chaque appel de fonction crée un espace de noms local. Les paramètres y désignent les objets passés en arguments. En Python, une affectation dans la fonction rend en général le nom local dans tout son corps. Si un nom est seulement lu, Python peut aussi le chercher dans une fonction englobante, dans le module puis parmi les noms prédéfinis.",
    method: "Écris le contrat avant le calcul. Précise le type des arguments, les conditions à respecter, la valeur renvoyée et les modifications éventuelles des objets reçus. Pour suivre un appel sur papier, réserve une colonne au programme principal et une autre à la fonction. À la rencontre de return, reporte le résultat dans la première colonne et arrête la trace de cet appel.",
    example: "La correction est additive et s’exprime dans la même unité que la mesure. On veut pouvoir conserver la donnée brute pour recalibrer la sonde plus tard. Les deux assertions vérifient séparément le calcul et la conservation de cette donnée.",
    code: `def corriger(mesure, biais):
    mesure = mesure + biais
    return mesure

mesure = 21
temperature = corriger(mesure, -2)
assert temperature == 19
assert mesure == 21
print(mesure, temperature)`,
    pitfall: "Avec une liste L, distingue L = L + [0] et L.append(0). La première instruction associe le nom local à une nouvelle liste. La seconde modifie la liste partagée avec l’appelant. Pour travailler sur une copie de la liste, commence par L = L.copy(). Les éventuelles sous-listes restent partagées.",
    quiz: {
      question: "Une fonction exécute uniquement print(7). Que contient x après x = f() ?",
      choices: ["7", "None", "La chaîne « 7 »"],
      correct: 1,
      why: ["7 apparaît à l’écran. Il faudrait return 7 pour le transmettre.", "La fin d’une fonction sans return explicite renvoie None.", "L’affichage ne crée aucune chaîne de résultat pour l’appelant."]
    },
    recall: [
      ["Quand prend fin un appel avec return ?", "Dès que le return est exécuté, après évaluation de son expression."],
      ["Deux appels successifs partagent-ils leurs variables locales ?", "Chaque appel crée ses propres variables locales. Des objets peuvent cependant être partagés."],
      ["Comment vérifier qu’une fonction ne change pas une liste d’entiers ?", "Copie la liste avant l’appel, puis compare son contenu à celui de la copie."]
    ],
    exercises: [
      ["Avec mesure = 10, calcule corriger(corriger(mesure, 3), −5). Que vaut ensuite mesure ?", "Commence par l’appel intérieur.", "L’appel intérieur renvoie 13. L’appel extérieur renvoie 13 − 5 = 8. Les deux affectations sont locales et mesure vaut toujours 10."],
      ["Une fonction reçoit L, exécute L.append(3) puis L = [9]. Que devient A = [1] après l’appel sur A ?", "Dessine une flèche par nom vers la liste qu’il désigne.", "Au départ L et A désignent la même liste. append la transforme en [1, 3]. L’affectation suivante déplace seulement la flèche de L. A vaut donc [1, 3]."],
      ["Une variable globale total vaut 0. Pourquoi une fonction contenant seulement total = total + x échoue-t-elle ? Propose une version sans état global.", "L’affectation détermine la portée avant l’exécution du calcul.", "Python classe total comme nom local. La lecture du membre de droite précède sa première affectation locale et provoque UnboundLocalError. Écris def ajouter(total, x): return total + x puis total = ajouter(total, 4) dans le programme principal. Le résultat vaut 4."]
    ]
  },
  {
    parent: 4,
    title: "Dictionnaires et fréquences",
    goal: "Dans la série A, B, A, C, A, quelle proportion des mesures porte le code A ?",
    steps: [
      ["Initialiser", "Le dictionnaire est vide. Pour le premier A, get renvoie la valeur par défaut 0. On inscrit A avec l’effectif 1."],
      ["Compter", "Après B puis A, les effectifs sont A = 2 et B = 1. C crée une nouvelle entrée et le dernier A porte son effectif à 3."],
      ["Normaliser", "Les trois effectifs valent 3, 1 et 1. Leur somme vaut 5. La fréquence de A vaut 3/5 = 60 %."]
    ],
    notion: "Un dictionnaire associe une valeur à chaque clé distincte. Les clés doivent être hachables, comme les chaînes ou les entiers. Pour une série de mesures, la clé représente une catégorie, sa valeur compte ses occurrences. L’effectif est un entier. La fréquence relative s’obtient en divisant cet entier par la taille de la série non vide.",
    method: "Après k lectures, le dictionnaire doit décrire exactement les k premiers éléments. Pour chaque nouvelle clé x, lis l’ancien compteur avec d.get(x, 0) et augmente-le de un. Les autres compteurs restent inchangés. Pour n lectures et m catégories, le coût moyen est linéaire en n si le hachage et les accès coûtent en moyenne un temps constant. Le stockage des compteurs est proportionnel à m.",
    example: "On sépare le comptage de la division pour pouvoir réutiliser les effectifs. Pour une entrée vide, on choisit de renvoyer un dictionnaire vide. La boucle de la compréhension ne s’exécute alors jamais.",
    code: `def effectifs(serie):
    d = {}
    for x in serie:
        d[x] = d.get(x, 0) + 1
    return d

def frequences(serie):
    d = effectifs(serie)
    n = sum(d.values())
    return {x: d[x] / n for x in d}

assert frequences([]) == {}
assert frequences("ABACA")["A"] == 0.6
print(effectifs("ABACA"))`,
    pitfall: "L’instruction d[x] += 1 commence par lire d[x]. Si x est absent, Python lève KeyError. La méthode get fournit une valeur de secours sans insérer de clé. C’est l’affectation qui crée l’entrée.",
    quiz: {
      question: "Pour d = {'A': 2}, on exécute seulement d.get('B', 0). Combien de clés possède ensuite d ?",
      choices: ["Une", "Deux", "Zéro"],
      correct: 0,
      why: ["get renvoie 0 sans modifier le dictionnaire.", "Il faudrait affecter une valeur à d['B'] pour ajouter la seconde clé.", "L’entrée A est conservée."]
    },
    recall: [
      ["Que vaut la somme des effectifs après k lectures ?", "Elle vaut k, puisqu’une lecture augmente un seul compteur de un."],
      ["Que donne len(d) après le comptage ?", "Le nombre de catégories distinctes observées."],
      ["Pourquoi une liste ne peut-elle pas servir de clé ?", "Une liste Python est mutable et non hachable. Un tuple d’entiers convient."]
    ],
    exercises: [
      ["Calcule les effectifs et les fréquences de la série 2, 2, 5, 3, 5.", "Le dénominateur est le nombre de lectures.", "Les effectifs sont {2: 2, 5: 2, 3: 1}. Les fréquences valent respectivement 0,4, 0,4 et 0,2. Leur somme vaut 1."],
      ["Renvoie les valeurs présentes exactement une fois dans BANANE, dans leur ordre d’apparition.", "Compte d’abord, puis parcours à nouveau la chaîne.", "Avec d = effectifs('BANANE'), les compteurs de B et E valent 1, ceux de A et N valent 2. La compréhension [x for x in 'BANANE' if d[x] == 1] donne ['B', 'E']."],
      ["Combien de couples d’indices i < j portent la même valeur dans ABABA ? Généralise sans énumérer les couples.", "À chaque lecture, compte les partenaires déjà rencontrés.", "Les contributions successives valent 0, 0, 1, 1 et 2, soit 4 couples. Pour chaque valeur d’effectif c, on choisit deux positions parmi c. Le total est sum(c * (c - 1) // 2 for c in effectifs(serie).values()). Chaque couple est compté une seule fois."]
    ]
  },
  {
    parent: 3,
    title: "Recherche dichotomique et invariant",
    goal: "Trouve le premier indice dont la valeur atteint 5 dans [1, 3, 5, 5, 9].",
    steps: [
      ["Milieu", "Avec g = 0 et d = 5, le milieu m vaut 2. La valeur 5 atteint le seuil, donc d devient 2."],
      ["Élimination", "Avec g = 0 et d = 2, m vaut 1. La valeur 3 est trop petite, donc g devient 2."],
      ["Arrêt", "Les deux bornes valent 2. Les indices strictement inférieurs portent des valeurs inférieures à 5. L’indice 2 est la première réponse."]
    ],
    notion: "Dans un tableau trié par ordre croissant au sens large, le test T[i] ≥ x passe au plus une fois de faux à vrai. On cherche la frontière entre les deux zones. Si le test reste faux partout, on renvoie la longueur n. Cette convention traite aussi le tableau vide.",
    method: "Maintiens 0 ≤ g ≤ d ≤ n. Avant g, les valeurs sont strictement inférieures à x. À partir de d, elles sont supérieures ou égales à x. Initialement ces zones sont vides. Tant que g < d, le milieu vérifie g ≤ m < d. Si T[m] < x, le tri permet d’écarter tous les indices jusqu’à m inclus. Sinon, la zone de droite commence dès m. La longueur d − g est un entier naturel qui décroît strictement et est au moins divisée par deux à chaque tour.",
    example: "Une égalité au milieu ne suffit pas à conclure car un doublon peut se trouver à gauche. On conserve le milieu comme borne droite. À la sortie, la zone inconnue est vide. En accès direct, cette recherche utilise O(log n) comparaisons pour n ≥ 2 et un espace auxiliaire constant.",
    code: `def borne(T, x):
    g, d = 0, len(T)
    while g < d:
        m = (g + d) // 2
        if T[m] < x:
            g = m + 1
        else:
            d = m
    return g

assert borne([], 5) == 0
assert borne([1, 3, 5, 5, 9], 5) == 2
assert borne([1, 3], 4) == 2`,
    pitfall: "Avec un seul indice inconnu, m vaut g. La mise à jour g = m laisserait les bornes inchangées si T[m] < x. En avançant à m + 1, on retire bien l’indice testé.",
    quiz: {
      question: "Que renvoie borne([2, 4, 4, 7], 5) ?",
      choices: ["2", "4", "3"],
      correct: 2,
      why: ["À l’indice 2, on lit encore 4.", "Il existe une valeur qui atteint le seuil avant la fin.", "7 est la première valeur supérieure ou égale à 5. Son indice est 3."]
    },
    recall: [
      ["Pourquoi prendre d = n au départ ?", "La frontière peut se trouver après la dernière case."],
      ["Quel variant prouve la terminaison ?", "L’entier d − g, positif pendant la boucle et strictement décroissant."],
      ["Comment tester la présence après i = borne(T, x) ?", "Évalue i < len(T) and T[i] == x dans cet ordre pour éviter un accès hors limites."]
    ],
    exercises: [
      ["Trace la recherche de 0 dans [2, 4, 6].", "Tous les tests T[m] < 0 sont faux.", "Les bornes passent de (0, 3) à (0, 1) puis (0, 0). La réponse 0 indique une insertion en tête."],
      ["Adapte la fonction pour trouver le premier élément strictement supérieur à x.", "Décide dans quelle zone ranger une égalité.", "Remplace T[m] < x par T[m] <= x. La zone gauche contient alors les valeurs inférieures ou égales à x. Pour [1, 5, 5, 8] et x = 5, la nouvelle borne vaut 3."],
      ["Compte les occurrences de 5 dans [1, 5, 5, 5, 8] en temps logarithmique, puis justifie le cas d’une valeur absente.", "Utilise les deux versions de la dichotomie.", "La première borne ≥ 5 vaut 1 et la première borne > 5 vaut 4. Les indices cherchés forment l’intervalle [1, 4[, soit 3 occurrences. Si x est absent, les deux tests ont partout la même valeur et la différence vaut 0. Deux recherches logarithmiques restent logarithmiques."]
    ]
  },
  {
    parent: 16,
    title: "Parcours en largeur et plus courts chemins",
    goal: "Depuis A, combien d’arêtes faut-il franchir pour atteindre D si A mène à B et C, et si B et C mènent à D ?",
    steps: [
      ["Départ", "La file contient A et sa distance vaut 0. On retire A, puis on ajoute B et C à la distance 1."],
      ["Découverte", "On retire B. Son voisin D reçoit la distance 2. La file contient maintenant C puis D."],
      ["Vérification", "On retire C. D possède déjà une distance, on le laisse en place. On retire enfin D. Le chemin A, B, D comporte deux arêtes."]
    ],
    notion: "Le parcours en largeur (BFS) explore les sommets accessibles par couches de distance croissante depuis la source. La distance compte les arêtes. Une file traite les sommets dans leur ordre d’arrivée. Tous les sommets de distance k sont ainsi retirés avant ceux de distance k + 1.",
    method: "Marque chaque sommet dès sa mise en file en enregistrant sa distance. Quand u découvre v, le chemin jusqu’à u suivi de l’arête vers v donne une longueur d[u] + 1. Un chemin plus court aurait permis à une couche précédente de découvrir v. La première distance est donc minimale. Avec des listes d’adjacence et des accès au dictionnaire en temps constant en moyenne, le coût moyen est O(V + E) pour V sommets et E arêtes.",
    example: "Le dictionnaire du graphe associe à chaque sommet la liste de ses voisins sortants. D est accessible par deux chemins de même longueur. E reste inaccessible et ne figure donc pas dans le résultat. La structure deque permet de retirer le premier élément en temps constant.",
    code: `from collections import deque

def distances(G, source):
    d = {source: 0}
    file = deque([source])
    while file:
        u = file.popleft()
        for v in G[u]:
            if v not in d:
                d[v] = d[u] + 1
                file.append(v)
    return d

G = {"A": ["B", "C"], "B": ["D"],
     "C": ["D"], "D": [], "E": []}
assert distances(G, "A") == {"A": 0, "B": 1, "C": 1, "D": 2}`,
    pitfall: "Dans un réseau de transport, minimiser le nombre de trajets peut augmenter la durée totale. Une liaison directe de 20 minutes est plus lente que deux liaisons de 5 minutes. Le BFS convient au nombre d’arêtes. Pour des durées positives différentes, utilise par exemple l’algorithme de Dijkstra.",
    quiz: {
      question: "Quand faut-il marquer un sommet pour éviter plusieurs ajouts dans la file ?",
      choices: ["Lors de son retrait", "Lors de son premier ajout", "À la fin du parcours"],
      correct: 1,
      why: ["Deux voisins peuvent le découvrir avant son retrait.", "Le prochain voisin le verra déjà marqué.", "Un cycle pourrait relancer le parcours indéfiniment."]
    },
    recall: [
      ["Quelle structure garantit l’ordre des couches ?", "Une file où le premier entré est le premier sorti."],
      ["Que signifie une clé absente du résultat ?", "Aucun chemin depuis la source ne mène à ce sommet du graphe."],
      ["Pourquoi une arête est-elle examinée au plus deux fois dans un graphe simple non orienté ?", "Chaque extrémité est traitée au plus une fois et contient l’autre dans sa liste de voisins."]
    ],
    exercises: [
      ["Ajoute l’arc D vers A au graphe de l’exemple. Que change le cycle ?", "Observe le test d’appartenance lors du traitement de D.", "A est déjà dans d avec la distance 0. Le test échoue et aucun sommet supplémentaire ne rejoint la file. Les distances restent identiques."],
      ["Comment retrouver un chemin minimal de A à D ?", "Mémorise le sommet qui découvre chaque voisin.", "Initialise parent = {'A': None}. À chaque découverte, écris parent[v] = u. Avec l’ordre donné, D a pour parent B, puis B a pour parent A. En inversant la suite D, B, A, on obtient A, B, D."],
      ["Compte les chemins minimaux de A à D sans les énumérer.", "Un autre voisin de la même couche peut apporter de nouveaux chemins.", "Initialise le compteur de A à 1. À la découverte de v depuis u, copie le compteur de u. Si v était déjà connu et si d[v] == d[u] + 1, ajoute le compteur de u à celui de v. Les prédécesseurs sont tous traités avant v. B et C apportent chacun un chemin, soit 2 pour D."]
    ]
  },
  {
    parent: 19,
    title: "Jointures et agrégats SQL",
    goal: "Affiche le nombre de devoirs rendus et la moyenne de chaque élève, y compris ceux qui n’ont encore rien rendu.",
    steps: [
      ["Relier", "Eleve contient Lina (1) et Sami (2). Deux lignes de Copie portent l’identifiant 1 avec les notes 12 et 16. LEFT JOIN conserve aussi une ligne pour Sami."],
      ["Regrouper", "GROUP BY réunit les deux lignes de Lina. Le groupe de Sami contient une ligne dont les colonnes de Copie valent NULL."],
      ["Calculer", "COUNT(c.id) donne 2 pour Lina et 0 pour Sami. AVG(c.note) donne 14 pour Lina et NULL pour Sami."]
    ],
    notion: "Une clé primaire identifie une ligne de manière unique. Dans Copie, la clé étrangère eleve_id relie chaque copie à un élève. Une jointure interne produit une ligne par paire qui vérifie la condition ON. Une jointure gauche conserve en plus les lignes sans correspondance de la table de gauche en complétant les colonnes de droite avec NULL.",
    method: "Fixe d’abord l’unité de sortie, ici une ligne par élève. Pars de la table Eleve et relie les copies avec LEFT JOIN. Regroupe par identifiant et par nom pour distinguer les homonymes. COUNT(expression) compte les valeurs non NULL. AVG ignore aussi les NULL et renvoie NULL si aucune note n’est disponible. Utilise HAVING pour imposer une condition sur le résultat d’un groupe.",
    example: "Les deux tables temporaires définies par WITH permettent de tester la requête dans SQLite. Une troisième copie de Lina, rendue mais en attente de correction, porte une note NULL. Le nombre de copies passe à 3 et la moyenne reste égale à 14. La colonne notes indique combien de valeurs ont servi à cette moyenne.",
    code: `WITH Eleve(id, nom) AS (
    VALUES (1, 'Lina'), (2, 'Sami')
), Copie(id, eleve_id, note) AS (
    VALUES (10, 1, 12), (11, 1, 16), (12, 1, NULL)
)
SELECT e.nom, COUNT(c.id) AS copies,
       COUNT(c.note) AS notes, AVG(c.note) AS moyenne
FROM Eleve AS e
LEFT JOIN Copie AS c ON c.eleve_id = e.id
GROUP BY e.id, e.nom
ORDER BY e.id;`,
    pitfall: "Ajouter WHERE c.note >= 10 après la jointure élimine les élèves sans note car la comparaison avec NULL ne vaut pas vrai. Pour garder tous les élèves et ne compter que les copies ayant au moins 10, place cette condition dans ON après AND.",
    quiz: {
      question: "Pour le groupe de Sami dans l’exemple, que vaut COUNT(*) ?",
      choices: ["0", "NULL", "1"],
      correct: 2,
      why: ["COUNT(c.id) vaut 0 car aucune copie ne correspond.", "COUNT renvoie un entier.", "La jointure gauche a conservé une ligne pour Sami et COUNT(*) la compte."]
    },
    recall: [
      ["Pourquoi inclure e.id dans GROUP BY ?", "Deux élèves peuvent porter le même nom."],
      ["Quelle clause filtre les groupes après agrégation ?", "HAVING, par exemple HAVING COUNT(c.id) >= 2."],
      ["Comment tester une note manquante ?", "Avec c.note IS NULL. Une comparaison par égalité à NULL reste indéterminée."]
    ],
    exercises: [
      ["Ajoute une copie notée 0 à Sami. Que deviennent ses trois agrégats ?", "Zéro est une valeur numérique.", "COUNT(c.id) et COUNT(c.note) valent chacun 1. La moyenne vaut 0. La ligne de correspondance remplace la ligne complétée par des NULL."],
      ["Dans les données initiales du code, affiche seulement les élèves ayant au moins deux notes et une moyenne supérieure ou égale à 13.", "Évalue les conditions après GROUP BY.", "Insère HAVING COUNT(c.note) >= 2 AND AVG(c.note) >= 13 avant ORDER BY. Lina possède deux notes et sa moyenne vaut 14. Sami a zéro note. Seule Lina apparaît."],
      ["Chaque copie reçoit plusieurs commentaires. Après une jointure avec Commentaire, la note 12 apparaît trois fois et la note 16 une fois. Diagnostique et corrige la moyenne.", "Vérifie ce que représente chaque ligne avant AVG.", "La moyenne devient (3 × 12 + 16)/4 = 13. Regroupe les commentaires par copie_id dans une sous-requête avant de la joindre à Copie par LEFT JOIN. Chaque copie figure alors une fois et la moyenne revient à 14. AVG(DISTINCT note) fusionnerait à tort deux copies différentes de même note."]
    ]
  },
  {
    parent: 14,
    title: "Sac à dos 0/1 par programmation dynamique",
    goal: "Un sac de capacité 5 peut contenir A (poids 2, valeur 6), B (3, 8) et C (4, 11), chacun en un seul exemplaire. Quel choix maximise la valeur ?",
    steps: [
      ["Objet A", "Pour les capacités de 0 à 5, les meilleures valeurs sont [0, 0, 6, 6, 6, 6]. Une capacité inutilisée est permise."],
      ["Objet B", "À capacité 5, prendre B laisse une capacité de 2 pour A. La ligne devient [0, 0, 6, 8, 8, 14]."],
      ["Objet C", "À capacité 4, C améliore le résultat. À capacité 5, il ne reste qu’une unité après C. La ligne finale est [0, 0, 6, 8, 11, 14]. A et B gagnent."]
    ],
    notion: "Chaque objet peut être pris zéro ou une fois. Les poids sont des entiers strictement positifs et la capacité W est un entier naturel. On définit F(i, c) comme la valeur maximale atteignable avec les i premiers objets et une capacité au plus égale à c. Le choix vide est autorisé, donc F(0, c) = 0.",
    method: "Pour l’objet i de poids p et de valeur v, l’exclure donne F(i − 1, c). Si p ≤ c, l’inclure donne v + F(i − 1, c − p). Ces deux cas couvrent tous les choix possibles. Prends le maximum des cas admissibles. Le calcul de n lignes de W + 1 cases demande O(n(W + 1)) opérations. Comme seule la ligne précédente est nécessaire, un tableau de W + 1 cases suffit.",
    example: "Le programme parcourt les capacités en ordre décroissant. Au moment de calculer la case c, la case c − p, plus petite, contient encore le résultat obtenu avant l’objet actuel. Le premier test vérifie le choix A et B. Le second vérifie qu’un seul objet ne peut pas être pris deux fois.",
    code: `def sac(objets, W):
    dp = [0] * (W + 1)
    for p, v in objets:
        for c in range(W, p - 1, -1):
            dp[c] = max(dp[c], v + dp[c - p])
    return dp[W]

assert sac([(2, 6), (3, 8), (4, 11)], 5) == 14
assert sac([(2, 6)], 4) == 6
assert sac([], 5) == 0`,
    pitfall: "En parcourant les capacités de gauche à droite, on pourrait réutiliser l’objet courant. Avec un seul objet de poids 2 et de valeur 6, la case 2 deviendrait 6, puis la case 4 deviendrait 12. Ce calcul correspond à une variante où l’objet est disponible en plusieurs exemplaires.",
    quiz: {
      question: "Avec les trois objets de l’exemple et une capacité de 4, quelle valeur maximale peut-on obtenir ?",
      choices: ["11", "12", "14"],
      correct: 0,
      why: ["C seul remplit le sac et rapporte davantage que A ou B seul.", "Deux exemplaires de A seraient nécessaires.", "A et B pèsent ensemble 5."]
    },
    recall: [
      ["Que représente F(i, c) ?", "Le gain maximal avec les i premiers objets sous la contrainte de capacité c."],
      ["Pourquoi partir de zéros ?", "Sans objet, le choix vide procure un gain nul pour toute capacité."],
      ["Pourquoi parcourir les capacités en ordre décroissant ?", "Pour lire les résultats de la ligne précédente sans reprendre l’objet courant."]
    ],
    exercises: [
      ["Avec les objets (2, 5) et (3, 6), écris la ligne finale pour les capacités de 0 à 4.", "Les deux objets ensemble pèsent 5.", "Le premier donne [0, 0, 5, 5, 5]. Le second améliore les capacités 3 et 4. La ligne finale vaut [0, 0, 5, 6, 6]."],
      ["Pour W = 4 et les objets (3, 5), (2, 3), (2, 3), montre que choisir le meilleur rapport valeur/poids peut échouer.", "Compare 5/3 et 3/2 puis calcule la place restante.", "Le rapport 5/3 est le plus élevé. Ce choix laisse une unité inutilisable et rapporte 5. Les deux objets distincts de poids 2 occupent exactement 4 et rapportent 6. Le choix glouton est donc sous-optimal."],
      ["En conservant toutes les lignes de l’exemple principal, retrouve les objets choisis à partir de F(3, 5).", "Si F(i, c) égale F(i − 1, c), on peut écarter l’objet i.", "F(3, 5) et F(2, 5) valent 14. On écarte C. Comme F(1, 5) vaut 6, il faut prendre B et réduire la capacité à 2. F(1, 2) vaut 6 contre 0 pour F(0, 2). On prend A. L’ensemble obtenu pèse 5 et rapporte 14."]
    ]
  }
]
