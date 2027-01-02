// One technique and one worked example per maths lesson, keyed by its course file.
window.PrepagoMathsTips = Object.freeze({
  'adjoint-isometries': [
    'Pour vérifier une isométrie linéaire, teste les produits scalaires des colonnes dans une base orthonormée.',
    String.raw`Les colonnes \((3,4)/5\) et \((-4,3)/5\) sont de norme 1 et leur produit scalaire vaut \((-12+12)/25=0\). La matrice est orthogonale.`
  ],
  'arithmetique-entiers': [
    'Dans une congruence, divise aussi le module quand tu simplifies par un diviseur commun.',
    String.raw`\(6x\equiv9\pmod{15}\) signifie que \(15\) divise \(6x-9\). Donc \(2x\equiv3\pmod5\). Multiplie par 3 pour obtenir \(x\equiv4\pmod5\).`
  ],
  'calcul-algebrique': [
    'Quand les dénominateurs sont des produits de deux entiers consécutifs, cherche une différence qui se simplifie en sommant.',
    String.raw`\(\frac1{k(k+1)}=\frac1k-\frac1{k+1}\). De \(k=1\) à \(n\), seuls les deux termes de bord subsistent. La somme vaut \(1-\frac1{n+1}\).`
  ],
  'calcul-differentiel': [
    'Pour lire la différentielle, développe la fonction au point décalé et garde les termes de degré 1 en l’accroissement.',
    String.raw`Si \(f(x,y)=xy\), alors \(f(2+h,3+k)=6+3h+2k+hk\). Le terme \(hk\) est d’ordre 2, donc \(\mathrm df_{(2,3)}(h,k)=3h+2k\).`
  ],
  'calcul-matriciel': [
    'Avant de calculer une puissance, cherche une écriture en somme d’une matrice scalaire et d’une matrice nilpotente.',
    String.raw`Si \(A=2I+N\) avec \(N^2=0\), tous les termes du binôme à partir du troisième disparaissent. Ainsi \(A^5=32I+80N\).`
  ],
  'complements-algebre-lineaire': [
    'Pour reconnaître un projecteur, calcule son carré, puis décompose chaque vecteur en une partie dans l’image et une partie dans le noyau.',
    String.raw`Pour \(p(x,y)=(x+y,0)\), on a \(p^2=p\). La décomposition \((x,y)=(x+y,0)+(-y,y)\) donne directement les deux directions.`
  ],
  'complexes': [
    'Dans une somme de deux exponentielles complexes, mets en facteur l’exponentielle de l’angle moyen.',
    String.raw`\(1+e^{i\theta}=2e^{i\theta/2}\cos(\theta/2)\). Pour \(\theta=2\pi/3\), on obtient \(e^{i\pi/3}\), de module 1.`
  ],
  'convergence-uniforme': [
    'Pour réfuter la convergence uniforme, cherche une suite de points qui suit la zone où l’erreur reste grande.',
    String.raw`Sur \([0,1[\), \(x^n\) tend simplement vers 0. Au point \(x_n=e^{-1/n}\), on a \(x_n^n=e^{-1}\) pour tout \(n\ge1\). La convergence est donc non uniforme.`
  ],
  'denombrement': [
    'Quand une condition impose « au moins un », compte les choix sans contrainte et retire les choix interdits.',
    String.raw`Parmi 8 personnes dont 3 internes, il y a \(\binom83=56\) trios. Les \(\binom53=10\) trios sans interne laissent 46 trios avec au moins un interne.`
  ],
  'derivation-integration-vectorielles': [
    'Pour calculer une intégrale vectorielle, travaille dans une base fixe et intègre chaque coordonnée.',
    String.raw`Pour \(v(t)=(\cos t,\sin t)\), une primitive est \((\sin t,-\cos t)\). Entre 0 et \(\pi\), le déplacement est donc \((0,2)\).`
  ],
  'derivation': [
    'Pour prouver une inégalité, étudie le signe de la différence en repérant un point d’égalité.',
    String.raw`Pour \(x>0\), pose \(g(x)=x-1-\ln x\). Comme \(g'(x)=(x-1)/x\), le minimum est \(g(1)=0\). Donc \(\ln x\le x-1\).`
  ],
  'developpements-limites': [
    'Si tu divises par une puissance de la variable, développe le numérateur au moins jusqu’à cette puissance.',
    String.raw`En zéro, \(\sin x=x-x^3/6+o(x^3)\). Les termes en \(x\) s’annulent et \((x-\sin x)/x^3\) tend vers \(1/6\).`
  ],
  'differentielle-optimisation': [
    'Quand la hessienne ne permet pas de conclure, teste le signe de la variation sur deux chemins.',
    String.raw`Pour \(f(x,y)=x^4-y^4\), la hessienne est nulle en zéro. Or \(f(t,0)=t^4\) et \(f(0,t)=-t^4\). L’origine est un point selle.`
  ],
  'endomorphismes-euclidiens': [
    'Pour projeter sur un hyperplan, retranche la composante portée par sa normale.',
    String.raw`Le plan \(x+y+z=0\) a pour normale \(n=(1,1,1)\). Pour \(u=(3,0,0)\), le coefficient \(\langle u,n\rangle/\|n\|^2=1\). Le projeté est \(u-n=(2,-1,-1)\).`
  ],
  'ensembles-logique': [
    'Pour nier une phrase quantifiée, échange chaque « pour tout » et « il existe » en gardant leur ordre, puis nie la propriété.',
    String.raw`La négation de « pour tout réel \(x\), il existe un réel \(y\) tel que \(y^2=x\) » s’écrit \(\exists x\in\mathbb R,\ \forall y\in\mathbb R,\ y^2\ne x\). Le témoin \(x=-1\) convient.`
  ],
  'entiers-rationnels': [
    'Pour simplifier un pgcd, remplace le plus grand entier par son reste dans la division par le plus petit.',
    String.raw`\(119=3\times34+17\) et \(34=2\times17\). Le pgcd vaut 17, donc \(119/34=7/2\).`
  ],
  'equations-differentielles-lineaires': [
    'Quand le second membre est déjà solution de l’équation homogène, teste un facteur supplémentaire en la variable.',
    String.raw`Dans \(y''-y=e^x\), essaie \(y_p=axe^x\). Alors \(y_p''-y_p=2ae^x\). Une solution particulière est donc \(xe^x/2\).`
  ],
  'espaces-normes': [
    'Pour trouver la meilleure constante dans une inégalité de normes, cherche un vecteur qui réalise l’égalité.',
    String.raw`Dans \(\mathbb R^2\), \(\|u\|_2^2\le2\|u\|_\infty^2\). Pour \(u=(1,1)\), le quotient des normes vaut \(\sqrt2\), donc cette constante est optimale.`
  ],
  'espaces-prehilbertiens': [
    'Pour borner une somme, reconnais un produit scalaire et applique Cauchy-Schwarz.',
    String.raw`Écris \(x+2y=\langle(x,y),(1,2)\rangle\). Si \(x^2+y^2=1\), alors \(|x+2y|\le\sqrt5\). Le vecteur \((1,2)/\sqrt5\) atteint cette borne.`
  ],
  'espaces-vectoriels': [
    'Pour extraire une base d’un espace défini par des équations, choisis les variables libres puis sépare leurs coefficients.',
    String.raw`Si \(x+2y-z=0\), alors \((x,y,z)=y(-2,1,0)+z(1,0,1)\). Les deux vecteurs sont indépendants par lecture des deux dernières coordonnées.`
  ],
  'familles-sommables': [
    'Si le terme dépend uniquement de la somme des indices, regroupe les termes positifs par diagonales.',
    String.raw`Pour \(i,j\ge0\), la diagonale \(i+j=n\) contient \(n+1\) couples. Donc \(\sum_{i,j\ge0}2^{-i-j}=\sum_{n\ge0}(n+1)2^{-n}=4\), par dérivation de la série géométrique.`
  ],
  'fonctions-deux-variables': [
    'Pour écarter une limite en deux variables, équilibre les puissances du dénominateur afin de choisir un chemin pertinent.',
    String.raw`Pour \(f(x,y)=x^2y/(x^4+y^2)\), prends \(y=x^2\). On trouve \(1/2\) pour \(x\ne0\), contre 0 sur \(y=0\). La limite en zéro n’existe pas.`
  ],
  'fonctions-usuelles': [
    'Pour comparer deux puissances à exposants variables, passe au logarithme après avoir vérifié leur positivité.',
    String.raw`Pour \(x>0\), \(x^x=e^{x\ln x}\). Quand \(x\) tend vers zéro par valeurs positives, \(x\ln x\to0\), donc \(x^x\to1\).`
  ],
  'fonctions-vectorielles': [
    'Pour montrer qu’un vecteur de norme constante est orthogonal à sa dérivée, dérive le carré de la norme.',
    String.raw`Si \(u(t)=(\cos t,\sin t)\), alors \(\langle u,u\rangle=1\). En dérivant, \(2\langle u,u'\rangle=0\). La vitesse est tangente au cercle.`
  ],
  'groupe-symetrique-determinants': [
    'Pour déterminer la signature, compte les transpositions nécessaires à chaque cycle disjoint.',
    String.raw`Dans \((1\,3\,2)(4\,5)\), le premier cycle demande deux transpositions et le second une. La signature vaut donc \((-1)^3=-1\).`
  ],
  'groupes-anneaux': [
    'Pour trouver l’ordre d’une classe dans un groupe additif cyclique, cherche le premier multiple divisible par le module.',
    String.raw`Dans \(\mathbb Z/18\mathbb Z\), on veut \(18\mid12k\). En divisant par 6, on obtient \(3\mid2k\), donc \(3\mid k\). La classe de 12 est d’ordre 3.`
  ],
  'integrales-parametre': [
    'Pour justifier une dérivation sous le signe intégral, encadre d’abord le paramètre dans un voisinage du point étudié.',
    String.raw`Pour \(a>0\) et \(t\ge0\), si \(x>a/2\), alors \(|\partial_x e^{-xt}|\le t e^{-at/2}\), intégrable. Ainsi \(\int_0^\infty t e^{-at}\,\mathrm dt=-(1/a)'=1/a^2\), en dérivant par rapport à \(a\).`
  ],
  'integration-intervalle': [
    'Pour une intégrale sur un intervalle ouvert aux deux bouts, coupe-la en un point où la fonction est régulière.',
    String.raw`Pour \(f(x)=1/(\sqrt x(1+x))\), on a \(f(x)\sim x^{-1/2}\) en zéro et \(f(x)\sim x^{-3/2}\) à l’infini. Les deux intégrales de référence convergent.`
  ],
  'integration-segment': [
    'Quand les deux bornes jouent le même rôle, retourne l’intervalle puis additionne les deux écritures de l’intégrale.',
    String.raw`Si \(I=\int_0^1 x/(1+x(1-x))\,\mathrm dx\), la substitution \(u=1-x\) change le numérateur en \(1-u\). Donc \(2I=\int_0^1 1/(1+x(1-x))\,\mathrm dx\).`
  ],
  'limites-continuite': [
    'Pour une différence de racines proches, multiplie par la quantité conjuguée.',
    String.raw`Pour \(x\ne0\) proche de zéro, \((\sqrt{1+x}-1)/x=1/(\sqrt{1+x}+1)\). La limite vaut \(1/2\).`
  ],
  'matrices-applications-lineaires': [
    'Construis chaque colonne en appliquant l’application au vecteur de base correspondant.',
    String.raw`Pour \(f(x,y)=(x+2y,3x)\), on trouve \(f(1,0)=(1,3)\) et \(f(0,1)=(2,0)\). La matrice canonique est \(\begin{pmatrix}1&2\\3&0\end{pmatrix}\).`
  ],
  'matrices-determinants': [
    'Si deux lignes se ressemblent, soustrais-les pour créer des zéros avant de développer le déterminant.',
    String.raw`Dans \(\begin{vmatrix}2&3&4\\2&3&5\\1&0&1\end{vmatrix}\), fais \(L_2\gets L_2-L_1\). La ligne devient \((0,0,1)\), donc le déterminant vaut \(-(2\times0-3\times1)=3\).`
  ],
  'nombres-reels': [
    'Quand deux parties entières apparaissent, écris le réel comme la somme d’un entier et d’un reste dans l’intervalle unité.',
    String.raw`Avec \(x=n+r\), \(n=\lfloor x\rfloor\) et \(0\le r<1\), on a \(\lfloor2x\rfloor-2\lfloor x\rfloor=\lfloor2r\rfloor\). Le résultat vaut 0 si \(r<1/2\), sinon 1.`
  ],
  'polynomes-arithmetique': [
    'Pour trouver le reste modulo un carré de facteur linéaire, utilise la valeur et la dérivée au point concerné.',
    String.raw`Modulo \((X-2)^2\), le reste de \(P=X^3\) vaut \(P(2)+P'(2)(X-2)=8+12(X-2)=12X-16\).`
  ],
  'polynomes-fractions': [
    'Pour isoler le coefficient d’un pôle simple, multiplie par le facteur correspondant puis passe à la limite au pôle.',
    String.raw`Dans \(1/((x-1)(x+2))\), le coefficient de \(1/(x-1)\) vaut \(1/(1+2)=1/3\). Celui de \(1/(x+2)\) vaut \(1/(-2-1)=-1/3\).`
  ],
  'primitives-equations-differentielles': [
    'Pour une équation linéaire du premier ordre, cherche un facteur qui transforme le membre de gauche en dérivée d’un produit.',
    String.raw`Multiplie \(y'+2y=1\) par \(e^{2x}\). Comme \((e^{2x}y)'=e^{2x}\), une intégration donne \(y=1/2+Ce^{-2x}\).`
  ],
  'probabilites-univers-fini': [
    'Pour une probabilité conditionnelle en situation équiprobable, recompte les issues dans l’univers réduit.',
    String.raw`On lance deux dés équilibrés indépendants. Sachant que la somme vaut 8, les couples possibles sont \((2,6),(3,5),(4,4),(5,3),(6,2)\). Le double a donc une probabilité de \(1/5\).`
  ],
  'probabilites': [
    'Pour le temps d’attente du premier succès, commence par la probabilité de dépasser un rang donné.',
    String.raw`Avec des essais indépendants de probabilité de succès \(1/4\), attendre plus de 3 essais signifie 3 échecs. Donc \(\mathbb P(T\le3)=1-(3/4)^3=37/64\).`
  ],
  'reduction-endomorphismes': [
    'Pour réfuter la diagonalisabilité, compare la dimension d’un espace propre à la multiplicité algébrique correspondante.',
    String.raw`Pour \(A=\begin{pmatrix}2&1\\0&2\end{pmatrix}\), la valeur propre 2 est double. Or \((A-2I)(x,y)=(y,0)\), donc l’espace propre est une droite. Il manque un vecteur propre indépendant.`
  ],
  'reduction': [
    'Quand les lignes d’une matrice ont toutes la même somme, teste le vecteur dont toutes les coordonnées valent 1.',
    String.raw`Pour \(A=\begin{pmatrix}2&3\\1&4\end{pmatrix}\), les lignes ont pour somme 5. On a donc \(A\binom11=5\binom11\), puis la trace 6 donne l’autre valeur propre, 1.`
  ],
  'relations-binaires': [
    'Pour prouver qu’une relation est une équivalence, cherche une fonction qui prend la même valeur sur chaque classe.',
    String.raw`Sur \(\mathbb R\), définis \(x\sim y\) par \(x^2=y^2\). L’égalité des images par la fonction carré donne les trois propriétés. La classe de 3 est \(\{-3,3\}\).`
  ],
  'series-entieres': [
    'Après avoir trouvé le rayon de convergence, teste séparément les deux extrémités réelles.',
    String.raw`Pour \(\sum_{n\ge1}x^n/n\), le rayon vaut 1. En \(1\), la série harmonique diverge. En \(-1\), le critère des séries alternées donne la convergence. L’intervalle est \([-1,1[\).`
  ],
  'series-numeriques': [
    'Face à une racine n-ième cachée dans une exponentielle, réécris le terme pour faire apparaître un équivalent connu.',
    String.raw`Comme \(2^{1/n}-1=e^{(\ln2)/n}-1\sim(\ln2)/n\), la série de terme général \(2^{1/n}-1\) diverge par comparaison positive avec la série harmonique.`
  ],
  'series-vecteurs': [
    'Pour tester la convergence absolue d’une série de vecteurs, majore la norme par une somme de termes positifs faciles à sommer.',
    String.raw`Pour \(u_n=(\cos n,\sin n)/n^2\), la norme euclidienne vaut \(1/n^2\). La série \(\sum_{n\ge1}u_n\) converge donc absolument dans \(\mathbb R^2\).`
  ],
  'sous-espaces-affines': [
    'Pour paramétrer un ensemble de solutions affine, trouve un point particulier puis résous le système homogène associé.',
    String.raw`Sur \(x+2y=3\), le point \((3,0)\) convient. La direction vérifie \(x+2y=0\), donc la droite s’écrit \((3,0)+t(-2,1)\) avec \(t\in\mathbb R\).`
  ],
  'structures-algebriques': [
    'Pour comprendre une loi inhabituelle, cherche un changement de variable qui la ramène à une loi connue.',
    String.raw`Sur \(\mathbb R\), pose \(x*y=x+y+2\). Avec \(f(x)=x+2\), \(f(x*y)=f(x)+f(y)\). Le neutre est donc \(f^{-1}(0)=-2\).`
  ],
  'suites-numeriques': [
    'Pour une récurrence affine, retranche un point fixe afin de reconnaître une suite géométrique.',
    String.raw`Si \(u_0=5\) et \(u_{n+1}=(u_n+3)/2\), le point fixe vaut 3. Donc \(u_{n+1}-3=(u_n-3)/2\), ce qui donne \(u_n=3+2^{1-n}\).`
  ],
  'suites-series-fonctions': [
    'Pour prouver la convergence normale, cherche un majorant sommable qui ne dépend que de l’indice.',
    String.raw`Sur \([0,1]\), \(|\sin(nx)/(n^2+x)|\le1/n^2\) pour \(n\ge1\). La série de ces fonctions converge normalement, donc uniformément.`
  ],
  'systemes-differentiels-lineaires': [
    'Dans un système symétrique à deux inconnues, additionne puis soustrais les équations pour les découpler.',
    String.raw`Si \(x'=2x+y\) et \(y'=x+2y\), alors \((x+y)'=3(x+y)\) et \((x-y)'=x-y\). D’où \(x+y=Ae^{3t}\) et \(x-y=Be^t\).`
  ],
  'topologie-espaces-normes': [
    'Pour montrer qu’un ensemble est fermé, cherche une fonction continue qui le décrit comme image réciproque d’un fermé.',
    String.raw`Dans \(\mathbb R^2\), \(f(x,y)=xy\) est continue. L’hyperbole \(xy=1\) est donc fermée car elle s’écrit \(f^{-1}(\{1\})\).`
  ]
});
