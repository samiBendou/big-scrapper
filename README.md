# How to use

## 1. Collecter les contacts

Lancer le scripts `google-linkedin.js` pour trouver des profils Linkedin correspondant à une certaine requête.
Example, "ingénieur système".

Lancer le script `linkedin.js` pour treouver des profils sur Linkedin.
Il faudra se connecter et lancer la recherche manuellement dans ce cas.

## 2. Consolider les données

Appeler le script `consolidate.py` afin de nettoyer les données scrappées et récupérer les noms d'entreprise.

## 3. Récolter des données d'entreprise

Récupérer les domaines des entreprises du fichier client.

## 4. Consolider les données d'entreprise

Compléter les données non disponibles et ajouter des méta-informations.

# Todo

- Ajouter un dictionnaire anglais pour mieux détecter les mots clés
- Améliorer toutes les étapes du scripts
- Ameliorer le score: utiliser des pourcentages plutot que le nombre d'hypotheses frutctueuses
- Ameliorer la detection de no_connect: tenter 4 fois avant de blacklister
- Enregsitrer l'integralite des resultats dans un csv, eventuellement utiliser une DB
- Mieux detecter le pattern "prenom nom"
- Chercher plus de profils type consulting
