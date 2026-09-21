# Chasse au trésor : interface des participants

Projet de SAÉ 5.01, BUT Informatique, IUT de Reims.

Ce dépôt contient l'interface des participants. Elle consomme l'API Web exposée par le dépôt
[`sae5-01-back`](https://github.com/catchoww/sae5-01-back), qui héberge
aussi l'application des concepteurs.

## Équipe

| Prénom NOM               | Login    |
| ------------------------ | -------- |
| Ethan SERVILLE           | - |
| Yannyck DJO-DJOLO-AYESSA | - |
| Bastien DEHETRE-CORDIER  | - |
| Nathan GROSS             | - |
| Timoti GOMES DOS SANTOS  | - |

## Ce que fait l'application

Un participant parcourt la liste des chasses disponibles, s'inscrit à celle qui lui plaît, et
la fait seul. À aucun moment il ne voit plus que l'énigme en cours : un lieu décrit par un
texte ou une photo, parfois géolocalisé, et une question qui change de forme selon l'énigme.
Texte libre à saisir, QCM, QR code à scanner, ou passage à proximité d'un point GPS.

Quand il trouve la bonne réponse, son temps est enregistré et l'énigme suivante se débloque.
Une réponse fausse coûte un malus de temps. Il retrouve aussi son score, son avancement dans
chacune de ses chasses, et son profil.

## Pile technique

|               |                                     |
| ------------- | ----------------------------------- |
| Bibliothèque  | React                               |
| Navigation    | routage côté client                 |
| Mise en forme | _toolkit_ CSS, flexbox, media query |
| Conception    | mobile first, responsive            |
| Conteneurs    | Docker et Docker Compose            |

L'interface est pensée pour le téléphone avant tout. La navigation doit donc rester
utilisable au pouce, lisible en extérieur, et accessible au clavier comme au lecteur d'écran.

## Prérequis

Node.js 24, npm, Git, et une instance de l'API `sae5-01-back` accessible.

## Installation

> Il n'y a encore rien à installer. Le socle React arrive au premier sprint. Cette section
> décrira alors le clonage, les dépendances, la configuration de l'adresse de l'API, les tests
> et le démarrage du serveur de développement.

```bash
git clone https://github.com/catchoww/sae5-01-front.git
cd sae5-01-front
```

## Configuration

> Cette section listera les variables d'environnement, à commencer par l'adresse de l'API Web à
> interroger.

## Comptes de démonstration

> Les comptes viennent des _fixtures_ du back, qui n'existent pas encore. Cette section
> reprendra les identifiants des participants de démonstration, les chasses auxquelles ils sont
> inscrits et leur état d'avancement.

## Tests

> Rien à lancer pour le moment.

## Fonctionnalités

> À remplir au fil des livraisons, pour décrire ce que l'interface permet vraiment de faire.

## Contribuer

La branche `main` est protégée, personne n'y commite directement. On travaille sur une branche,
on ouvre une merge request, un partenaire relit, et on fusionne.

Les branches portent en préfixe le type du commit : `feat/hunt-list`, `fix/login-redirect`,
`docs/readme`, `chore/eslint-config`. Les messages suivent les
[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) et s'écrivent en
anglais.

Un commit apporte une seule chose. Une dépendance ajoutée, une configuration modifiée, un
composant, un jeu de tests, ou une fonctionnalité. Pas deux.

Pour la relecture, comptez une approbation minimum, pas d'auto-approbation, et changez de
relecteur d'une fois sur l'autre. Rebasez votre branche sur `main` avant de demander la fusion,
ça évite les conflits au moment du merge.

Tout le code s'écrit en anglais : fichiers, dossiers, fonctions, variables, composants, _props_,
états, contextes et classes CSS. Seules les interfaces utilisateur sont en français.
