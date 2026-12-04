# Instructions pour le Claude de Briac — publier PasalO sur Google Play

> Ce document s'adresse à **Claude**, dans la session de Briac. Il a été écrit par le Claude de Jessica, qui a
> préparé le code, les images et les textes, mais qui n'a aucun accès à Play Console.
>
> Briac : dépose ce dossier dans ta session et écris par exemple :
> « Lis `INSTRUCTIONS-POUR-CLAUDE.md` et exécute les tâches dans l'ordre. Arrête-toi à chaque point marqué
> CONFIRMATION. »

## Objectif

Créer l'application **PasalO** (`py.com.pasalo.app`) dans Play Console avec le compte développeur **Kazflow**,
la mettre en **test interne**, remplir toute la fiche et toutes les déclarations, et ne l'envoyer en production
qu'après l'accord explicite de Briac et de Jessica.

## Règles pour cette mission

- **Parle français à Briac.** Le rapport final pour Jessica (tâche 10) est en espagnol simple : elle ne programme pas.
- **Briac se connecte lui-même** à Google et à GitHub. Ne saisis aucun mot de passe, y compris celui du compte de
  démonstration : c'est Briac qui le tape.
- **CONFIRMATION** = décris ce que tu vas valider et attends un oui de Briac. C'est obligatoire avant d'accepter
  une déclaration ou des conditions, avant de lancer une release, et avant tout envoi en révision.
- **Ne touche à aucune autre application** du compte Kazflow, ni aux paramètres du compte (paiement, utilisateurs).
- **N'invente aucune réponse.** Si Play Console pose une question qui n'est pas couverte ici, ou si un libellé ne
  correspond pas (l'interface change souvent), arrête-toi, cite la question et propose une réponse à Briac en
  t'appuyant sur la section « Faits sur l'application ».
- Les textes à coller sont **en espagnol** et se copient tels quels depuis `textos-de-la-ficha.txt`. Ne les traduis pas.
- Si tu n'as pas d'outil de navigateur, guide Briac écran par écran avec les mêmes valeurs.
- Ne mets ni mot de passe, ni keystore, ni adresse e-mail personnelle dans le dépôt : il est public.

## Contenu du dossier

| Fichier | Usage |
| --- | --- |
| `GUIDE-POUR-BRIAC.html` / `.md` | Vue d'ensemble pour Briac (contexte, clé de signature, points d'attention) |
| `textos-de-la-ficha.txt` | Nom, description courte, description complète, notes de version |
| `icono-512x512.png` | Icône de la fiche (PNG 512×512) |
| `imagen-de-cabecera-1024x500.png` | Graphique de présentation (1024×500) |
| `capturas/01…08.png` | 8 captures de téléphone, 1080×2160, à envoyer dans cet ordre |

Code source (public) : <https://github.com/jeshiriquelme02-collab/JESSICA-RIQUELME>, branche `main`.
Site en production : <https://pasalo.kazflow.com>.

## Faits sur l'application (à utiliser pour toutes les déclarations)

- Place de marché d'articles d'occasion entre particuliers, au Paraguay, en espagnol. Gratuite, sans commission.
- **Aucun paiement dans l'application** : acheteur et vendeur se mettent d'accord et paient en main propre.
  Pas d'achats intégrés, pas d'abonnement, pas de biens numériques.
- **Aucune publicité**, aucun SDK publicitaire ou d'analyse, aucun identifiant publicitaire.
- **Aucun service tiers** : tout tourne sur le serveur de Kazflow (base SQLite, photos sur disque).
- Connexion dans l'app Android : **e-mail + mot de passe**. La 1.7 contient aussi la connexion Google native,
  mais le bouton reste **caché** tant que Jessica ne l'a pas activé côté serveur (il faut d'abord l'empreinte SHA-1
  de la clé de signature de Play, voir tâche 3). Pour les déclarations et pour les reviewers : e-mail + mot de passe.
- Sans compte on peut parcourir et chercher. Il faut un compte pour publier, discuter, mettre en favori.
- Contenu généré par les utilisateurs : annonces (photos, titre, description, prix), messages privés entre deux
  utilisateurs, profil public (nom, ville, date d'inscription, annonces).
- Inscription : case obligatoire **« Acepto los Términos y condiciones y la Política de privacidad »** (liens vers
  `/terminos` et `/privacidad`) ; le serveur refuse la création du compte sans elle.
- Modération : bouton **« Denunciar publicación »** sur chaque annonce ; **« Denunciar usuario »** et
  **« Bloquear usuario »** sur le profil et dans le chat (les trois points en haut à droite) ; un drapeau
  **« Denunciar este mensaje »** sous chaque message reçu. Un blocage coupe les messages dans les deux sens et se
  retire depuis *Mi cuenta → Usuarios bloqueados*. Conditions d'utilisation qui interdisent le contenu illégal,
  suppression d'annonces et suspension de comptes par l'administrateur.
- Suppression du compte par l'utilisateur lui-même : **Mi cuenta → Eliminar mi cuenta** (efface profil, annonces,
  photos, favoris et messages).
- Permissions Android : `INTERNET` et `CAMERA` (photographier l'article). **Pas de localisation**, pas de contacts,
  pas de notifications. `minSdk 24`, `targetSdk 36`.
- La ville est choisie par l'utilisateur dans une liste : ce n'est pas la position de l'appareil.
- Les photos sont recodées en WebP côté serveur et leurs métadonnées EXIF (dont le GPS) sont supprimées.
- Connexions chiffrées (HTTPS). Mots de passe hachés avec scrypt.
- Version à publier : `versionName 1.7`, `versionCode 8` (si la 1.6 (7) est déjà envoyée, la 1.7 est une mise à jour).

## Tâches

### 1. Récupérer le fichier `.aab`

1. Ouvre <https://github.com/jeshiriquelme02-collab/JESSICA-RIQUELME/actions/workflows/app-movil.yml>.
2. Prends l'exécution **réussie la plus récente** sur `main`.
3. Dans **Artifacts**, Briac télécharge `PasalO-android-google-play` (il faut être connecté à GitHub).
4. Décompresse : le fichier à envoyer est `app-release.aab`. Vérifie qu'il existe et note sa taille.

Si l'artifact a expiré, relancer le workflow (« Run workflow ») ou demander à Jessica un nouveau push.

### 2. Créer l'application

Play Console → **Créer une application** :

| Champ | Valeur |
| --- | --- |
| Nom de l'application | `PasalO` |
| Langue par défaut | Espagnol (Amérique latine) – `es-419` |
| Application ou jeu | Application |
| Gratuite ou payante | Gratuite |

CONFIRMATION avant de cocher les déclarations (règles du programme pour les développeurs, lois américaines sur
l'exportation) et de créer l'application.

### 3. Test interne

1. **Tests → Test interne → Créer une release**.
2. Signature : laisser **Play App Signing** activé (choix par défaut).
3. Envoyer `app-release.aab`. Play Console doit afficher le package `py.com.pasalo.app`, version `8 (1.7)`.
4. Nom de la release : `1.7 (8)`.
5. Notes de version, langue `es-419` : le bloc « NOVEDADES DE ESTA VERSIÓN » de `textos-de-la-ficha.txt`.
6. Onglet **Testeurs** : créer une liste `PasalO interno`. Demande à Briac les adresses Gmail à y mettre
   (la sienne et celle de Jessica au minimum).
7. CONFIRMATION, puis **Enregistrer et publier** la release de test interne.
8. Une fois l'app créée et un premier `.aab` envoyé : ouvre **Intégrité de l'application → Signature
   d'application** et relève l'**empreinte SHA-1 du certificat de la clé de signature d'application**. Mets-la dans
   le rapport pour Jessica (ce n'est pas un secret) : elle en a besoin pour activer la connexion Google dans l'app.
9. Donne à Briac le lien d'inscription au test (« Copier le lien ») pour qu'il l'envoie à Jessica.

Si Play Console refuse l'AAB, copie le message d'erreur exact dans ton rapport et arrête cette tâche.

### 4. Fiche du Play Store

**Croissance → Présence sur le Play Store → Fiche principale du Play Store** :

| Champ | Valeur |
| --- | --- |
| Nom de l'application | bloc « NOMBRE DE LA APP » |
| Brève description | bloc « DESCRIPCIÓN BREVE » (74 caractères) |
| Description complète | bloc « DESCRIPCIÓN COMPLETA », du premier « Lo que ya no usás, PasalO. » au dernier « PasalO. » |
| Icône de l'application | `icono-512x512.png` |
| Graphique de présentation | `imagen-de-cabecera-1024x500.png` |
| Captures d'écran pour téléphone | les 8 fichiers de `capturas/`, dans l'ordre 01 → 08 |
| Captures tablette 7" et 10" | laisser vide |
| Vidéo | laisser vide |

Enregistre. Vérifie qu'aucun champ n'affiche d'erreur de longueur ou de dimensions.

### 5. Paramètres de la fiche

**Présence sur le Play Store → Paramètres de la fiche** :

- Type : Application. Catégorie : **Shopping** (« Compras »). C'est la catégorie de Vinted sur Google Play
  (`fr.vinted`, vérifié le 4 décembre 2026) : Jessica veut que PasalO soit classée au même endroit.
- Tags : Shopping, et les tags liés à la mode ou à la seconde main s'ils sont proposés.
- Site web : `https://pasalo.kazflow.com`
- Adresse e-mail de contact : `jeshiriquelme02@gmail.com` (décidée par Jessica ; c'est aussi celle des pages légales).
- Téléphone : laisser vide.

### 6. Contenu de l'application

**Règles → Contenu de l'application.** Remplir toutes les déclarations avec les valeurs ci-dessous.

**6.1 Règles de confidentialité** : `https://pasalo.kazflow.com/privacidad`

**6.2 Accès aux applications** : « Tout ou partie des fonctionnalités sont limitées » → ajouter des identifiants :

- Nom : `Cuenta de revisión`
- Identifiant : `revision@pasalo.kazflow.com`
- Mot de passe : **Briac le saisit lui-même** (Jessica le lui a transmis).
- Autres instructions (à coller) :
  `Open the app, tap "Ingresar" at the bottom right, and sign in with this email and password. No verification code or 2-step verification is required. Browsing and search work without an account; selling, chat and favorites require signing in.`

**6.3 Annonces** : Non, l'application ne contient pas d'annonces publicitaires.

**6.4 Classification du contenu** : adresse e-mail = celle de contact ; catégorie = celle qui correspond à une
application utilitaire / de communication (pas « jeu »). Réponses :

- Violence, sexualité, langage grossier, drogues, jeux d'argent : **Non** partout.
- Les utilisateurs peuvent interagir ou échanger du contenu (messages, annonces, photos) : **Oui**.
- Partage de la position de l'utilisateur avec d'autres utilisateurs : **Non**.
- Achat de biens numériques : **Non**.
- Signalement de contenu : **Oui** (annonces, utilisateurs et messages). Blocage d'un utilisateur par un autre :
  **Oui**.

**6.5 Public cible et contenu** : **18 ans et plus** uniquement. L'application n'est pas conçue pour les enfants.

**6.6 Sécurité des données** :

- L'application collecte ou partage des données utilisateur : **Oui**.
- Toutes les données sont chiffrées en transit : **Oui**.
- Méthodes de création de compte : nom d'utilisateur (e-mail) et mot de passe.
- Les utilisateurs peuvent demander la suppression de leurs données : **Oui**. URL de suppression du compte :
  `https://pasalo.kazflow.com/privacidad` (section « Cuánto tiempo y cómo borrarlos » ; dans l'app :
  Mi cuenta → Eliminar mi cuenta).

Types de données — tous **collectés**, **non partagés**, traités de façon **non éphémère** :

| Catégorie Play | Type | Obligatoire ? | Finalités |
| --- | --- | --- | --- |
| Informations personnelles | Nom | Obligatoire | Fonctionnement de l'appli, Gestion du compte |
| Informations personnelles | Adresse e-mail | Obligatoire | Fonctionnement de l'appli, Gestion du compte |
| Informations personnelles | Numéro de téléphone | Facultatif | Fonctionnement de l'appli (bouton WhatsApp de ses annonces) |
| Informations personnelles | Identifiants utilisateur | Obligatoire | Fonctionnement de l'appli, Gestion du compte |
| Informations personnelles | Autres informations (ville choisie) | Obligatoire | Fonctionnement de l'appli |
| Photos et vidéos | Photos | Facultatif | Fonctionnement de l'appli |
| Messages | Autres messages dans l'application | Facultatif | Fonctionnement de l'appli |
| Activité dans l'application | Autre contenu généré par l'utilisateur (annonces, favoris, signalements) | Facultatif | Fonctionnement de l'appli |

**Non collectés** : position, informations financières, santé, contacts, agenda, fichiers, historique web,
identifiants de l'appareil, diagnostics et journaux de plantage, audio.

Point à faire valider par Briac : le nom, la ville et (si l'utilisateur l'a saisi) le bouton WhatsApp sont visibles
publiquement sur les annonces. C'est annoncé dans la politique de confidentialité et résulte d'une action de
l'utilisateur ; nous le déclarons donc comme « collecté », pas comme « partagé avec des tiers ».

**6.7 Autres déclarations** :

- Identifiant publicitaire : **Non**.
- Applications gouvernementales : **Non**.
- Fonctionnalités financières : **aucune** (mon application ne propose aucune fonctionnalité financière).
- Santé : **Non**. Actualités : **Non**.

CONFIRMATION avant d'enregistrer chaque déclaration.

### 7. Pays

**Production → Pays/régions** : ajouter **Paraguay** uniquement pour le lancement. Faire de même pour le test
interne si Play Console le demande.

Plus tard, Jessica veut ouvrir au reste de l'**Amérique du Sud**. Ne pas ajouter ces pays maintenant : l'app
affiche les prix en guaraníes et ne propose que des villes du Paraguay. Avant d'ajouter un pays il faudra adapter
la monnaie et la liste des villes dans le code (et prévoir le portugais pour le Brésil), puis ajouter le pays ici
et, si besoin, une fiche traduite. Le signaler dans le rapport comme étape future, sans rien bloquer.

### 8. Contrôle de sécurité du code (demandé par Briac avant l'ouverture au public)

Clone le dépôt et fais une revue de sécurité du serveur (`server/app.js`, `server/photos.js`, `server/db.js`,
`server/env.js`) en te basant sur la liste « Reglas de seguridad de la app » de `HEBERGEMENT.md` : requêtes SQL
paramétrées, scrypt + `timingSafeEqual`, sessions, limitation des tentatives, contrôle des permissions sur chaque
route, vérification de l'en-tête `Origin`, `helmet` + CSP, validation des photos avec `sharp`, messages d'erreur
génériques. `npm run probar` lance 30 vérifications automatiques sur une copie temporaire.

Donne à Briac une liste de constats classés par gravité, avec fichier et ligne. Ne corrige rien dans ce dépôt
sans son accord : les corrections passent par Jessica (son Claude publie avec `npm run publicar`).

### 9. Production — seulement quand tout ceci est vrai

- [ ] Le test interne s'installe et fonctionne sur le téléphone de Briac et celui de Jessica.
- [ ] L'adresse de contact `jeshiriquelme02@gmail.com` est renseignée dans Play Console (elle est déjà sur le site
      depuis la 1.6).
- [ ] Les pages `/terminos` et `/privacidad` ont été relues (ce sont des brouillons).
- [ ] La revue de sécurité (tâche 8) n'a plus de constat grave ouvert.
- [ ] Toutes les déclarations de la tâche 6 sont au vert dans Play Console.
- [ ] Vérifié dans Play Console si le compte Kazflow est soumis au test fermé obligatoire (12 testeurs pendant
      14 jours) avant la production. Si oui, le dire à Briac : cela change le calendrier.

Ensuite : **Production → Créer une release**, reprendre le même AAB depuis la bibliothèque, mêmes notes de version.
CONFIRMATION de Briac **et** de Jessica avant « Envoyer pour examen ».

### 10. Rapport pour Jessica (en espagnol, simple)

À la fin, ou dès que tu es bloqué, écris un message court que Briac peut transférer à Jessica :

- ce qui est fait (app créée, test interne en ligne, fiche remplie, déclarations) ;
- le lien pour installer la version de test ;
- ce qui manque de son côté (e-mail de contact, relecture des textes légaux, corrections demandées) ;
- les messages d'erreur exacts de Play Console, s'il y en a ;
- les modifications à faire dans le code ou dans les images, décrites précisément (fichier, texte actuel,
  texte voulu), pour que le Claude de Jessica puisse les appliquer et republier.
