# FORGE — suivi de musculation (iPhone)

Application iPhone pour enregistrer ses séances de musculation :

- **Programmes** (PUSH / PULL / JAMBES fournis, modifiables) : séries, répétitions, temps de repos par exercice.
- **Séance en cours** : les poids et les répétitions de la dernière fois sont pré-remplis. On coche une série et **le chrono de repos démarre tout seul**.
- **Chrono de repos sur l'écran verrouillé** et dans la Dynamic Island (Live Activity), avec une notification sonore à la fin. Boutons −15 s / +15 s / Passer.
- **Visuel animé** de chaque exercice (57 exercices illustrés, plus la possibilité d'ajouter les vôtres avec votre photo).
- **Historique** de toutes les séances, avec un export en tableau (CSV) pour Numbers ou Excel.
- **Courbes d'évolution** par exercice (charge max, 1RM estimé, volume) et volume par semaine.
- Les données restent **sur le téléphone**. Pensez à exporter l'historique de temps en temps.

## Installer l'appli sur votre iPhone (≈ 15 minutes, la première fois)

Il vous faut : votre Mac, votre iPhone et son câble.

1. **Installez Xcode** (gratuit) depuis l'App Store du Mac, puis ouvrez-le une fois pour accepter la licence.
2. **Installez Homebrew** puis **XcodeGen**. Ouvrez l'application *Terminal* et collez :
   ```
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   brew install xcodegen
   ```
3. **Récupérez ce dossier `app-muscu`** sur le Mac, puis dans le Terminal :
   ```
   cd chemin/vers/app-muscu
   xcodegen
   open Forge.xcodeproj
   ```
4. Dans Xcode, cliquez sur **Forge** en haut à gauche, puis sur l'onglet **Signing & Capabilities**.
   Dans **Team**, choisissez votre identifiant Apple. Ajoutez-le via *Add an Account…* s'il n'apparaît pas.
   Faites la même chose pour la cible **ForgeWidget**.
   Si Xcode refuse l'identifiant `fr.enzobrignano.forge`, remplacez-le par un autre (par exemple `fr.enzobrignano.forge2`) dans les deux cibles. Celui du widget doit commencer comme celui de l'appli, suivi de `.widget`.
5. Branchez l'iPhone, choisissez-le en haut de la fenêtre, puis cliquez sur ▶︎.
   La première fois, sur l'iPhone : *Réglages › Général › VPN et gestion de l'appareil* › faites confiance à votre compte. Activez aussi le *Mode développeur* si l'iPhone le demande.
6. Au premier lancement, **acceptez les notifications** : elles servent à la sonnerie de fin de repos.

**Compte Apple gratuit ou payant ?** Avec un compte gratuit, l'appli fonctionne mais doit être réinstallée (étape 5) **tous les 7 jours**. Vos données ne sont pas effacées. Avec le compte développeur (99 €/an), elle reste installée un an et peut passer par TestFlight.

## Crédits

Illustrations des exercices : [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), dans le domaine public (Unlicense).
