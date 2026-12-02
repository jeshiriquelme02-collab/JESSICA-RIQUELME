# PasalO sur Google Play — résumé pour Briac

Salut Briac. Tout est prêt côté code pour publier l'app Android de PasalO (`py.com.pasalo.app`)
avec le compte développeur Google Play **Kazflow**. Voici ce qu'il te reste à faire.

## 1. Récupérer le fichier à publier

GitHub compile l'app à chaque push sur `main` (workflow « App móvil »). La dernière exécution réussie :

<https://github.com/jeshiriquelme02-collab/JESSICA-RIQUELME/actions/runs/46930067939>

Section **Artifacts** (il faut être connecté à GitHub, n'importe quel compte) :

| Artifact | Contenu | Usage |
| --- | --- | --- |
| `PasalO-android-google-play` | `app-release.aab` + `app-release.apk` (signés) | **Le `.aab` est le fichier à envoyer sur Play Console** ; l'`.apk` sert à installer directement sur un téléphone |
| `PasalO-android-prueba` | `app-debug.apk` | Build de test, signature debug, pas pour le store |

Version actuelle : `versionCode 1`, `versionName "1.0"` (`client/android/app/build.gradle`).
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
   - Description courte (80 car.) : `Lo que ya no usás, hacelo plata. Comprá y vendé usado en Paraguay, sin comisión.`
   - Description longue : marketplace d'occasion au Paraguay ; photos, prix en guaraníes, paiement en main propre,
     sans commission, chat et WhatsApp avec le vendeur, favoris, échanges acceptés.
   - Icône 512×512 : `client/resources/icon-only.png`
   - Graphique de présentation 1024×500 : à faire (fraise + slogan), Jessica peut le préparer.
   - Captures d'écran : au moins 2 pour téléphone, prises depuis l'app installée (test interne ou APK).
   - Catégorie : *Shopping*. E-mail de contact : à définir (voir aussi `client/src/pages/Legal.jsx`).
4. **Contenu de l'application** (menu Règles → Contenu de l'application), tout est obligatoire :
   - **Règles de confidentialité** : `https://pasalo.kazflow.com/privacidad`
     (STORES.md mentionne encore `pasalo.com.py` : c'est le futur domaine, pas encore actif).
   - **Accès à l'application** : fournir un compte de test pour les reviewers (e-mail + mot de passe d'un compte
     démo avec quelques annonces). À créer sur <https://pasalo.kazflow.com>.
   - **Annonces** : non. **Classification du contenu** : questionnaire, contenu généré par les utilisateurs → oui.
   - **Public cible** : 18 ans et plus (le plus simple ; évite les règles « familles »).
   - **Sécurité des données** : données collectées = nom, e-mail, téléphone (facultatif), photos, messages ;
     finalité = fonctionnement de l'app ; pas de partage avec des tiers, pas de publicité ; chiffrées en transit ;
     l'utilisateur peut demander la suppression (depuis l'app : *Mi cuenta → Eliminar mi cuenta*).
   - **Contenu généré par les utilisateurs** : modération = bouton de signalement sur chaque annonce
     (table `reports`), conditions interdisant le contenu illégal, blocage de comptes.
   - **Applications financières / Santé / Actualités** : non concernées.
5. **Production** : quand tout est au vert, créer une release de production avec le même AAB et envoyer en révision
   (1 à 7 jours la première fois).

## 4. Points d'attention

- Le compte Kazflow étant un compte d'organisation déjà établi, le test fermé obligatoire de 14 jours
  (imposé aux comptes personnels créés après nov. 2023) ne devrait pas s'appliquer. À vérifier dans Play Console.
- Les textes légaux (`/terminos`, `/privacidad`) sont des brouillons : à relire avant la mise en production,
  et mettre une vraie adresse e-mail de contact dans `client/src/pages/Legal.jsx`.
- La connexion Google n'est pas disponible dans l'app native (seulement e-mail + mot de passe) ; prévu plus tard
  via un plugin Capacitor. Rien à déclarer de particulier.
- Pour l'iPhone, il faudrait un compte **Apple Developer** (99 USD/an) : Kazflow en a-t-il un ?

Le détail complet (en espagnol) est dans `STORES.md` et `MAC.md` du dépôt.
