# ZenOffice

[English](README.md) · [Bahasa Indonesia](README.id.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Bahasa Melayu](README.ms.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

**Un seul espace de travail sur Android pour les documents, tableurs, présentations, PDF, références et notes.**

@@SW@@

ZenOffice réunit les éditeurs ONLYOFFICE, un gestionnaire de références compatible avec Zotero et un carnet Markdown dans une seule application, avec des outils supplémentaires pour ceux qui écrivent à partir de sources arabes et islamiques.

C’est un projet personnel, que je construis petit à petit. J’espère qu’il vous sera utile.

## Captures d’écran

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/home.jpg" alt="Home"><br><sub>Home</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/word.jpg" alt="Word Processor"><br><sub>Word Processor</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/spreadsheet.jpg" alt="Spreadsheet"><br><sub>Spreadsheet</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/presentation.jpg" alt="Presentation"><br><sub>Presentation</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/pdf.jpg" alt="PDF Reader"><br><sub>PDF Reader</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/zenref.jpg" alt="ZenRef"><br><sub>ZenRef</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/zenmark.jpg" alt="ZenMark"><br><sub>ZenMark</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/templates.jpg" alt="Templates"><br><sub>Templates</sub></td>
</tr>
</table>

## Pourquoi ZenOffice

Rédiger un article, un mémoire ou une fiche de révision sur un téléphone oblige généralement à jongler entre un traitement de texte, un lecteur PDF, un gestionnaire de références et une application de notes. ZenOffice rassemble tout cela au même endroit :

- **Rédigez** dans les éditeurs ONLYOFFICE que vous connaissez, exécutés sur votre appareil.
- **Lisez et annotez** vos PDF sans quitter l’application.
- **Citez** depuis un gestionnaire de références intégré qui suit le modèle de données de Zotero, et synchronisez-le avec zotero.org si vous le souhaitez.
- **Prenez des notes** en Markdown, avec une mise en page à la Obsidian.
- **Travaillez avec des sources arabes et islamiques** grâce aux panneaux Maktabah Syamilah, Turath, Makteb, Bahits Qurani et Muthalaah, juste à côté de votre document.

Vos documents restent sur votre appareil. Internet n’est utilisé que lorsque vous demandez une fonction en ligne.

## Au programme

| Application | Ce qu’elle fait |
| --- | --- |
| Word Processor | Rédiger et modifier des documents texte |
| Spreadsheet | Tableaux, formules et graphiques |
| Presentation | Diapositives et narration visuelle |
| PDF Reader | Lire, rechercher et annoter des PDF |
| ZenRef | Rassembler des références et les citer |
| ZenMark | Notes Markdown, à la Obsidian |

## Documents, tableurs et présentations

Les éditeurs reposent sur ONLYOFFICE et s’exécutent sur votre appareil. ZenOffice y ajoute ce dont un usage mobile a besoin :

- **Onglets** pour garder plusieurs fichiers ouverts et passer de l’un à l’autre.
- **Enregistrement dans le fichier d’origine**, avec Enregistrer sous pour les nouveaux documents et export vers d’autres formats.
- **Copies de récupération.** Si l’application se ferme avant l’enregistrement, elle vous propose de récupérer votre travail à la prochaine ouverture.
- **Enregistrement manuel.** L’enregistrement automatique de l’éditeur est désactivé : votre fichier ne change que lorsque vous enregistrez. L’original reste donc intact jusqu’à ce que vous en décidiez autrement.
- **Reprenez où vous en étiez.** Lorsque vous rouvrez un document, une invite vous propose d’aller directement à la dernière page modifiée.
- **Citations et bibliographie** dans le Word Processor : gérez vos sources, insérez des citations, choisissez parmi six styles et mettez-les à jour.
- **Texte depuis un fichier ou une URL**, y compris un PDF.
- **Partage** dans le format de votre choix, et ouverture de fichiers envoyés depuis d’autres applications via « Ouvrir avec » ou « Partager ».

## PDF Reader

L’éditeur PDF intégré d’ONLYOFFICE est désactivé. ZenOffice utilise à la place son propre PDF Reader, basé sur PDF.js et pdf-lib.

- Zoom par pincement et double appui, miniatures des pages et recherche de texte.
- Sélection et copie de texte.
- Surlignage, soulignement et barré, enregistrés dans le PDF.
- Création d’un nouveau PDF vierge.

## ZenRef : votre gestionnaire de références

ZenRef est un gestionnaire de références conçu pour rester compatible avec Zotero. Il reprend les types d’éléments, les champs et les rôles de créateur de Zotero, et met en forme les citations avec des styles CSL via citeproc. Si vous connaissez déjà Zotero, ZenRef vous sera familier. Sinon, il fonctionne très bien tout seul.

### Collecter

- Ajoutez des éléments à la main, par DOI ou ISBN, ou à partir d’un PDF qui en contient un.
- Enregistrez depuis votre navigateur avec le Zotero Connector.
- Importez du RIS, du BibTeX et du CSL JSON.

### Organiser

- Collections imbriquées, étiquettes, éléments associés, notes et Corbeille.
- Joignez des fichiers et des liens web, prévisualisez les PDF et renommez les pièces jointes à partir de leurs métadonnées.
- Recherchez, triez, choisissez les colonnes et modifiez plusieurs éléments à la fois.

### Citer et partager

- Insérez des citations et des notes de bas de page dans votre document depuis le panneau ZenRef, puis ajoutez une bibliographie.
- Changez de style et les citations du document suivent.
- Créez une bibliographie, utilisez la Copie rapide, le RTF Scan et les rapports.
- Exportez en CSL JSON, BibTeX ou RIS.

### Synchronisation

Connectez-vous à Zotero pour synchroniser votre bibliothèque, vos collections, vos notes et vos éléments associés avec zotero.org, et téléverser les PDF joints.

### Utiliser le Zotero Connector

1. Ouvrez **Outils → Installer le connecteur de navigateur** dans ZenRef et suivez le guide.
2. Utilisez un navigateur Android qui prend en charge les extensions.
3. Laissez ZenOffice en cours d’exécution avec l’onglet ZenRef ouvert pendant que vous enregistrez depuis le navigateur.

## ZenMark : notes

Des notes Markdown propulsées par OpenMarkdown, avec une mise en page à la Obsidian, adaptées au tactile. Utilisez-les pour vos notes de cours, plans et brouillons que vous déplacerez peut-être ensuite dans un document.

## Outils pour les études arabes et islamiques

Ils fonctionnent comme des panneaux dans l’éditeur : vous pouvez rechercher quelque chose et l’insérer dans votre texte sans changer d’application. Ceux qui consultent des bibliothèques en ligne nécessitent une connexion internet.

> **Remarque sur la langue :** les panneaux Maktabah Syamilah, Bahits Qurani, Turath et Makteb sont pour l’instant en indonésien. Ils ne suivent pas encore la langue définie dans l’application.

- **Maktabah Syamilah :** recherchez et lisez des livres, insérez des passages avec leurs notes de bas de page et enregistrez un livre dans ZenRef avec une translittération latine (SKB 1987 par défaut, ALA-LC également disponible).
- **Turath** et **Makteb :** recherchez et lisez dans d’autres bibliothèques en ligne.
- **Bahits Qurani :** versets, tafsir, dictionnaires, vue mushaf et i‘rab.
- **Muthalaah :** conservez des fiches d’étude par thème, traduisez-les et versez-les dans votre document avec leurs citations.

## Autres extras

- Plugin Mendeley et ONLYOFFICE Plugin Manager.
- Un chat. Juste pour le plaisir.

## Votre espace de travail

- Accueil, Fichiers, Favoris, Modèles et Corbeille. Les fichiers supprimés restent 30 jours dans la Corbeille.
- Fichiers récents avec épinglage, affichage en liste ou en grille, et recherche dans les dossiers et sous-dossiers.
- Six dispositions d’accueil : Classique, Barre d’icônes, Page de démarrage, Deux colonnes, Bento et Style bureau.
- Zen Light, Zen Dark ou thème du système.
- Votre nom et votre photo apparaissent dans les commentaires et dans l’en-tête de l’éditeur.
- 14 langues, avec prise en charge de l’écriture de droite à gauche : anglais, indonésien, chinois simplifié, chinois traditionnel, malais, arabe, espagnol, français, allemand, portugais, russe, japonais, coréen et turc. Les panneaux Maktabah Syamilah, Bahits Qurani, Turath et Makteb sont pour l’instant uniquement en indonésien.

## Limitations connues

- **L’ouverture des fichiers CSV n’est pas encore prise en charge.**
- **L’impression n’est pas encore prise en charge.**
- **Quatre panneaux sont uniquement en indonésien :** Maktabah Syamilah, Bahits Qurani, Turath et Makteb. Le reste de l’application est disponible en 14 langues.
- L’éditeur PDF intégré d’ONLYOFFICE est désactivé. Utilisez le PDF Reader de ZenOffice.
- L’enregistrement automatique de l’éditeur est désactivé : pensez à enregistrer votre travail.

## Installation

1. Téléchargez l’APK depuis la page **Releases** de ce dépôt.
2. Ouvrez-le et autorisez l’installation depuis cette source si Android vous le demande.
3. Au premier lancement, autorisez **l’accès à tous les fichiers** afin que ZenOffice puisse ouvrir et enregistrer vos fichiers.

Nécessite Android 5.1 ou version ultérieure. Gardez Android System WebView à jour.

## Pour commencer

1. **Ouvrez ou créez un fichier.** Depuis Accueil ou Fichiers, ouvrez un document, un tableur, une présentation ou un PDF existant, ou créez-en un nouveau à partir des Modèles.
2. **Modifiez et enregistrez.** Travaillez dans l’éditeur, puis enregistrez quand vous avez terminé. Votre fichier ne change que lorsque vous enregistrez.
3. **Ajoutez vos références.** Ouvrez ZenRef, puis ajoutez des éléments par DOI, ISBN, à partir d’un PDF ou à la main. Importez du RIS, du BibTeX ou du CSL JSON si vous avez déjà une bibliothèque.
4. **Citez.** Dans le Word Processor, insérez une citation depuis le panneau ZenRef, choisissez un style et ajoutez une bibliographie.
5. **Personnalisez.** Choisissez un thème, une disposition d’accueil et une langue dans les paramètres de l’espace de travail.

## Un flux de recherche type

Voici une façon d’articuler les différentes briques :

1. Rassemblez des sources dans ZenRef : par DOI ou ISBN, depuis un PDF, depuis le navigateur avec le Zotero Connector, ou en important un fichier.
2. Lisez les PDF dans le PDF Reader et surlignez l’essentiel. Les marques sont enregistrées dans le PDF.
3. Notez vos idées dans ZenMark.
4. Pour les sources arabes, recherchez dans Maktabah Syamilah, Turath ou Makteb, insérez le passage avec sa note de bas de page, ou enregistrez le livre dans ZenRef. Gardez des fiches par thème dans Muthalaah et versez-les dans votre brouillon avec leurs citations.
5. Rédigez dans le Word Processor, insérez des citations depuis le panneau ZenRef et ajoutez une bibliographie.
6. Changez de style de citation si votre revue en demande un autre, et les citations suivent.
7. Exportez ou partagez le résultat dans le format dont vous avez besoin.

## Vos données et votre vie privée

- Les documents sont modifiés sur votre appareil.
- Vos fichiers se trouvent dans `Documents/ZenOffice` ou à l’endroit d’où vous les ouvrez.
- La bibliothèque ZenRef est le fichier `zenref-library.json` dans `Documents/ZenOffice`. Copiez-le pour sauvegarder vos références.
- Internet est utilisé lorsque vous demandez des fonctions en ligne, comme la synchronisation Zotero, la recherche par DOI ou ISBN, les bibliothèques en ligne, la traduction et les plugins. Ces services reçoivent ce que vous leur envoyez et ont leurs propres conditions de confidentialité.

## FAQ et dépannage

**Pourquoi mon fichier n’a-t-il pas changé après modification ?**
L’enregistrement automatique de l’éditeur est désactivé. Enregistrez le fichier pour écrire vos modifications.

**L’application s’est fermée avant que j’enregistre. Mon travail est-il perdu ?**
Probablement pas. ZenOffice conserve des copies de récupération et vous propose de récupérer votre travail à la prochaine ouverture de l’application.

**ZenOffice ne peut pas ouvrir ni enregistrer mes fichiers.**
Vérifiez que **l’accès à tous les fichiers** est autorisé pour ZenOffice dans les paramètres d’Android.

**L’éditeur s’affiche mal ou ne se charge pas.**
Mettez à jour Android System WebView.

**Comment sauvegarder mes références ?**
Copiez `zenref-library.json` depuis `Documents/ZenOffice`. Vous pouvez aussi synchroniser avec zotero.org ou exporter en CSL JSON, BibTeX ou RIS.

**Le Zotero Connector n’enregistre pas dans ZenRef.**
Vérifiez que vous utilisez un navigateur Android prenant en charge les extensions, que ZenOffice est en cours d’exécution et que l’onglet ZenRef est ouvert.

**ZenOffice fonctionne-t-il hors ligne ?**
La modification des documents se fait sur votre appareil. Les fonctions qui consultent des informations en ligne, comme la synchronisation Zotero, la recherche par DOI ou ISBN, les bibliothèques en ligne, la traduction et les plugins, nécessitent une connexion.

**ZenRef est-il identique à Zotero ?**
Non. ZenRef suit le modèle de données de Zotero et peut se synchroniser avec zotero.org, mais c’est un projet indépendant.

**Le panneau Maktabah Syamilah, Bahits Qurani, Turath ou Makteb est en indonésien.**
C’est normal pour l’instant. Ces quatre panneaux ne sont pas encore traduits dans les 14 langues de l’application.

**Puis-je imprimer ?**
Pas encore. L’impression n’est pas prise en charge. Vous pouvez exporter ou partager votre fichier et l’imprimer depuis une autre application.

**Comment donner mon avis ou signaler un bug ?**
Ouvrez une issue dans ce dépôt.

## Compiler l’application web

```sh
npm install
npm run build
```

Les ressources de l’éditeur incluses sont volumineuses, le clonage prend donc un certain temps. Ces commandes compilent uniquement l’application web, pas le paquet Android.

## Remerciements

ZenOffice repose sur le travail d’autres personnes. Merci.

- [onlyoffice-web-local](https://github.com/sweetwisdom/onlyoffice-web-local) de sweetwisdom, le projet dont ZenOffice est parti
- [ONLYOFFICE](https://www.onlyoffice.com), les éditeurs
- [se-office](https://github.com/Qihoo360/se-office), source du SDK web de l’éditeur
- [onlyoffice-x2t-wasm](https://github.com/cryptpad/onlyoffice-x2t-wasm) de CryptPad, conversion de fichiers
- [Zotero](https://www.zotero.org), dont ZenRef suit le modèle de données
- [OpenMarkdown](https://openmarkdown.ai/), le cœur de ZenMark
- [PDF.js](https://mozilla.github.io/pdf.js/) et [pdf-lib](https://pdf-lib.js.org), le PDF Reader

## Soutien

Si ZenOffice vous aide, vous pouvez [soutenir son développement sur Saweria](https://saweria.co/zenoffice).

## Licence

AGPL-3.0. Les composants tiers conservent leurs propres licences.

Zotero est une marque déposée de la Corporation for Digital Scholarship. ZenRef et ZenOffice sont des projets indépendants, non affiliés à Zotero, ONLYOFFICE, Mendeley ou Obsidian, et non approuvés par eux.
