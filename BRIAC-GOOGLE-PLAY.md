# PasalO sur Google Play — résumé pour Briac

Salut Briac. Tout est prêt côté code pour publier l'app Android de PasalO (`py.com.pasalo.app`)
avec le compte développeur Google Play **Kazflow**. Voici ce qu'il te reste à faire.

Jessica t'envoie aussi `PasalO-google-play-para-Briac.zip` : ce guide, les textes de la fiche prêts à coller,
l'icône 512×512, l'image d'en-tête et les 8 captures. Les mêmes fichiers sont dans `tienda/google-play/` du dépôt.

**Si tu passes par ton Claude** : le fichier `INSTRUCTIONS-POUR-CLAUDE.md` du même dossier lui est destiné. Il contient
chaque écran de Play Console avec les valeurs exactes à saisir, les réponses aux déclarations et les points où il
doit s'arrêter pour te demander confirmation. Dépose le dossier dans ta session et dis-lui de le lire et de l'exécuter.

**À régler avec Jessica avant d'envoyer en révision** (détails plus bas) :

1. ~~l'adresse e-mail de contact~~ : réglé en 1.6, c'est `jeshiriquelme02@gmail.com` (fiche Play et pages légales) ;
2. le mot de passe du compte de démonstration pour les reviewers de Google (compte créé le 4 décembre 2026 :
   `revision@pasalo.kazflow.com` ; Jessica te donne le mot de passe, il n'est écrit nulle part dans le dépôt) ;
3. ta copie du dossier `pasalo-keystore/` (à transmettre par un canal sûr, pas dans le dépôt).

## 1. Récupérer le fichier à publier

GitHub compile l'app à chaque push sur `main` (workflow « App móvil »). Prendre l'exécution réussie (coche verte) la plus récente :

<https://github.com/jeshiriquelme02-collab/JESSICA-RIQUELME/actions/workflows/app-movil.yml>

Dernière exécution vérifiée le 4 décembre 2026 : n° 21, commit `db94c27`, signature OK, les deux artifacts présents :
<https://github.com/jeshiriquelme02-collab/JESSICA-RIQUELME/actions/runs/47377478403>

Section **Artifacts** (il faut être connecté à GitHub, n'importe quel compte) :

| Artifact | Contenu | Usage |
| --- | --- | --- |
| `PasalO-android-google-play` | `app-release.aab` + `app-release.apk` (signés) | **Le `.aab` est le fichier à envoyer sur Play Console** ; l'`.apk` sert à installer directement sur un téléphone |
| `PasalO-android-prueba` | `app-debug.apk` | Build de test, signature debug, pas pour le store |

Version actuelle : `versionCode 10`, `versionName "1.9"` (`client/android/app/build.gradle`). Si une version
précédente n'a pas encore été envoyée sur Play Console, envoyer directement la 1.9 ; si la 1.8 est déjà en test
interne, la 1.9 s'ajoute comme mise à jour. La 1.9 apporte : modifier une annonce (texte et photos), formulaire de vente avec boutons (catégorie, état, marque, taille, prix), tailles et marques prédéfinies, nouvelle catégorie « Vehículos » et conseils pour les photos. Aucun texte de la fiche Play ne change.

Nouveautés depuis la 1.0 : mise en page corrigée sur téléphone (plus de débordement horizontal, barre du bas
toujours visible), bouton Retour d'Android géré, position de défilement conservée, chargement continu des
annonces, galerie de photos à faire glisser, zones sûres (encoche, barre de gestes) respectées, et dans le chat le champ de saisie reste toujours visible (1.2). La 1.3 change les couleurs : rouge fraise plus franc, vert feuille, et une étiquette jaune « Nuevo » sur les articles neufs. La 1.4 retire le logo à la fraise partout : l'icône de l'app est maintenant un « P » blanc sur fond rouge, l'écran de démarrage affiche le nom, et les captures et l'image d'en-tête de `tienda/google-play/` ont été refaites. La 1.5 remplace le bandeau d'accueil par des photos (une amie de Jessica, avec son accord) et une carte blanche par-dessus, façon Vinted ; les photos sont dans `client/public/portada/`, sans métadonnées EXIF. Sur ordinateur, le bandeau a en plus un dressing dessiné en fond et les photos sont présentées comme des cadres ; sur téléphone (donc dans l'app) rien ne change. La 1.6 ajoute ce que Google exige pour les apps avec messagerie : dans le chat et sur le profil, « Denunciar usuario » et « Bloquear usuario » ; sous chaque message reçu, un petit drapeau « Denunciar este mensaje » ; à l'inscription, une case obligatoire « Acepto los Términos y condiciones y la Política de privacidad » ; et l'adresse de contact `jeshiriquelme02@gmail.com` dans les pages légales. La 1.7 montre le dressing dessiné aussi sur téléphone (bandeau d'accueil et écrans « Ingresar » / « Crear cuenta »), toujours en rose même en mode sombre, et prépare la connexion Google dans l'app Android (plugin `@capgo/capacitor-social-login`, Credential Manager). **Ce bouton Google reste caché dans l'app** tant que le serveur n'a pas `GOOGLE_ANDROID=1` : il faut d'abord déclarer la signature de l'app dans Google Cloud (voir « Connexion Google dans l'app » plus bas). La 1.8 ne change que l'icône de l'app : une petite fraise à lunettes de soleil qui marche, sur le rose du dressing (`#fbe9e3`), à la place du « P » blanc sur fond rouge. **À refaire dans la fiche Play : téléverser de nouveau `tienda/google-play/icono-512x512.png` et `imagen-de-cabecera-1024x500.png`**, qui portent la nouvelle icône. L'intérieur de l'app et du site ne change pas (l'onglet du navigateur garde le « P »).
Pour une nouvelle version : incrémenter `versionCode`, pousser, et reprendre l'artifact.

## 2. Clé de signature (keystore)

L'AAB est signé avec une **clé d'upload** créée le 2 décembre 2026 (PKCS12, RSA 2048, valide jusqu'en 2054).
Jessica a le dossier `pasalo-keystore/` (keystore + mot de passe) et doit t'en donner une copie :
**à conserver hors du dépôt**, chez toi et chez elle. Les secrets GitHub
(`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`)
sont déjà chargés dans le dépôt.

À la création de l'app, laisse **Play App Signing** activé (par défaut) : Google génère la clé finale et
enregistre la nôtre comme clé d'upload. Si elle est perdue un jour, elle se réinitialise via le support Play.

## 3. Dans Play Console

1. **Créer une application** : nom *PasalO*, langue par défaut *espagnol (Amérique latine)*, type *Application*,
   *Gratuite*. Déclarations : respecte les règles du programme, lois d'exportation US.
2. **Tests → Test interne** : créer une release, envoyer `app-release.aab`, ajouter vos adresses Gmail comme
   testeurs. Permet d'installer l'app depuis le Play Store sur vos téléphones avant publication.
3. **Fiche du Play Store** (Croissance → Fiche principale du Play Store) :
   - Nom : `PasalO`
   - Description courte (80 car.) : `Lo que ya no usás, pasalo. Comprá y vendé usado en Paraguay, sin comisión.`
   - Description longue : texte complet en espagnol, prêt à coller, dans `tienda/google-play/textos-de-la-ficha.txt`
     (avec aussi le nom, la description courte et les notes de version).
   - Icône 512×512 : `tienda/google-play/icono-512x512.png`
   - Graphique de présentation 1024×500 : prêt, `tienda/google-play/imagen-de-cabecera-1024x500.png`.
   - Captures d'écran : 8 captures 1080×2160 prêtes dans `tienda/google-play/capturas/` (Play en demande au moins 2).
     Elles montrent des annonces de démonstration (photos remplacées par des pictogrammes) : suffisantes pour
     publier, à remplacer par de vraies annonces quand il y en aura.
   - Catégorie : *Shopping* (la même que Vinted). Pays : Paraguay seulement au lancement ; le reste de l'Amérique
     du Sud plus tard, après adaptation de la monnaie et des villes. E-mail de contact : `jeshiriquelme02@gmail.com` (la même que dans les pages légales).
4. **Contenu de l'application** (menu Règles → Contenu de l'application), tout est obligatoire :
   - **Règles de confidentialité** : `https://pasalo.kazflow.com/privacidad`
     (STORES.md mentionne encore `pasalo.com.py` : c'est le futur domaine, pas encore actif).
   - **Accès à l'application** : choisir « Tout ou partie des fonctionnalités sont limitées », puis indiquer le
     compte de test : identifiant `revision@pasalo.kazflow.com` (nom affiché « Revisión Google »), mot de passe
     donné par Jessica. L'adresse n'a pas de boîte aux lettres : le site n'envoie aucun e-mail de vérification.
     Le compte n'a pas encore d'annonces à lui ; il peut en publier depuis le bouton « Vender ».
   - **Annonces** : non. **Classification du contenu** : questionnaire, contenu généré par les utilisateurs → oui.
   - **Public cible** : 18 ans et plus (le plus simple ; évite les règles « familles »).
   - **Sécurité des données** : données collectées = nom, e-mail, téléphone (facultatif), photos, messages ;
     finalité = fonctionnement de l'app ; pas de partage avec des tiers, pas de publicité ; chiffrées en transit ;
     l'utilisateur peut demander la suppression (depuis l'app : *Mi cuenta → Eliminar mi cuenta*).
   - **Contenu généré par les utilisateurs** : conditions à accepter à l'inscription (case obligatoire) ;
     signalement d'une annonce (table `reports`), d'un utilisateur ou d'un message (table `user_reports`) ;
     blocage d'un utilisateur par un autre (table `blocks` : plus aucun message dans les deux sens) ;
     conditions interdisant le contenu illégal. **Attention** : les signalements sont enregistrés dans la base,
     mais il n'y a pas encore d'écran pour les lire ; pour l'instant il faut les consulter dans la base du serveur.
   - **Applications financières / Santé / Actualités** : non concernées.
5. **Production** : quand tout est au vert, créer une release de production avec le même AAB et envoyer en révision
   (1 à 7 jours la première fois).

## 4. Points d'attention

- Le compte Kazflow étant un compte d'organisation déjà établi, le test fermé obligatoire de 14 jours
  (imposé aux comptes personnels créés après nov. 2023) ne devrait pas s'appliquer. À vérifier dans Play Console.
- Les textes légaux (`/terminos`, `/privacidad`) sont des brouillons : à relire avant la mise en production.
  L'adresse de contact affichée est `jeshiriquelme02@gmail.com`.
- Permissions Android demandées : `INTERNET` et `CAMERA` (prendre en photo l'article à publier). Pas de
  localisation, pas de contacts, pas de notifications. `minSdk 24`, `targetSdk 36`.
- La connexion Google n'est pas disponible dans l'app native (seulement e-mail + mot de passe) ; prévu plus tard
  via un plugin Capacitor. Rien à déclarer de particulier.
- Pour l'iPhone, il faudrait un compte **Apple Developer** (99 USD/an) : Kazflow en a-t-il un ?

Le détail complet (en espagnol) est dans `STORES.md` et `MAC.md` du dépôt.

## Connexion Google dans l'app Android (à partir de la 1.7)

Sur le site, « Continuar con Google » fonctionne déjà. Dans l'app, Google interdit ce bouton web dans un WebView :
la 1.7 embarque donc la connexion native (sélecteur de comptes du téléphone). Le serveur vérifie le même jeton
qu'aujourd'hui (`/api/auth/google`, audience = client OAuth « Application Web »), rien ne change côté serveur.

Pour que cela marche, Google exige un client OAuth de type **Android** par signature, dans le même projet Google
Cloud que le client Web (c'est Jessica qui a ce projet) : nom du package `py.com.pasalo.app` + empreinte SHA-1.

- Clé d'envoi (APK signé téléchargé depuis GitHub Actions) : `AD:56:F6:88:32:1D:A2:89:6A:38:51:20:B6:67:3A:B5:AA:39:BF:20`
- **Clé de signature d'application de Google Play** : à copier dans Play Console → *Intégrité de l'application* →
  *Signature d'application* → « Empreinte du certificat SHA-1 ». **Briac, merci de l'envoyer à Jessica** (ce n'est
  pas un secret) : sans elle le bouton échouerait pour l'app installée depuis le Play Store.

Quand les deux clients Android existent, Jessica (son Claude) ajoute `GOOGLE_ANDROID=1` dans `.env.production` et
republie : le bouton apparaît dans l'app sans nouvelle version. Tant que ce n'est pas fait, l'app reste en
e-mail + mot de passe, comme la 1.6. Pas de connexion Google sur iPhone (Apple exigerait « Sign in with Apple »).

