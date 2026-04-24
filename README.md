# vCard QR Code Generator - Premium Edition

Solution professionnelle de génération de cartes de contact digitales (vCard) avec QR code intégré. Idéal pour les cartes de visite digitales premium.

## Fonctionnalités

- Génération de vCard au format VCARD 3.0
- QR code avec données vCard intégrées (scan direct pour ajout de contact)
- Export en PNG et SVG haute résolution
- Personnalisation des couleurs du QR code
- Génération automatique de fichier .vcf téléchargeable
- API REST complète
- Historique des cartes générées
- Régénération avec modifications

## Structure du Projet

```
vcard/
├── package.json
├── src/
│   ├── index.js              # Point d'entrée serveur
│   ├── routes/
│   │   ├── vcard.js        # Routes vCard
│   │   ├── qrcode.js       # Routes QR code
│   │   └── history.js      # Routes historique
│   ├── services/
│   │   ├── vcardService.js       # Génération vCard
│   │   ├── qrcodeService.js    # Génération QR code
│   │   └── historyService.js  # Gestion historique
│   └── data/
│       └── history.json   # Stockage local (historique)
├── public/
│   └── exports/           # Fichiers générés (PNG/SVG)
└── uploads/               # Fichiers uploadés (logos)
```

## Installation

```bash
npm install
```

## Démarrage

```bash
npm start
```

Le serveur démarre sur http://localhost:3333

## API - Exemples de Requêtes

### 1. Créer une vCard + Générer QR Code

**Endpoint:** `POST /api/qrcode/generate`

```bash
curl -X POST http://localhost:3333/api/qrcode/generate \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jean",
    "lastName": "Dupont",
    "phone": "+33123456789",
    "email": "jean.dupont@entreprise.com",
    "profession": "Directeur Commercial",
    "company": "Entreprise ABC",
    "address": "123 Rue de Paris, 75001 Paris",
    "website": "https://entreprise-abc.com",
    "whatsapp": "+33123456789",
    "linkedin": "https://linkedin.com/in/jeandupont",
    "facebook": "https://facebook.com/jeandupont",
    "color": "#000000",
    "backgroundColor": "#ffffff",
    "width": 400,
    "quality": "H",
    "filename": "jean_dupont_card"
  }'
```

### 2. Créer uniquement une vCard

**Endpoint:** `POST /api/vcard/create`

```bash
curl -X POST http://localhost:3333/api/vcard/create \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Marie",
    "lastName": "Martin",
    "phone": "+33612345678",
    "email": "marie.martin@gmail.com",
    "profession": "Graphiste",
    "company": "Creative Studio",
    "filename": "marie_martin_contact"
  }'
```

### 3. Télécharger fichier .vcf

**Endpoint:** `POST /api/vcard/:id/download`

```bash
curl -X POST "http://localhost:3333/api/vcard/[ID]/download" \
  -o contact.vcf
```

### 4. Régénérer QR Code

**Endpoint:** `POST /api/qrcode/:id/regenerate`

```bash
curl -X POST "http://localhost:3333/api/qrcode/[ID]/regenerate" \
  -H "Content-Type: application/json" \
  -d '{
    "color": "#FF0000",
    "width": 600,
    "filename": "nouveau_nom"
  }'
```

### 5. Liste des cartes générées

**Endpoint:** `GET /api/history`

```bash
curl http://localhost:3333/api/history
```

### 6. Obtenir une carte par ID

**Endpoint:** `GET /api/history/:id`

```bash
curl http://localhost:3333/api/history/[ID]
```

### 7. Mettre à jour une carte

**Endpoint:** `PUT /api/history/:id`

```bash
curl -X PUT "http://localhost:3333/api/history/[ID]" \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "phone": "+33999999999",
      "email": "nouveau@email.com"
    }
  }'
```

### 8. Supprimer une carte

**Endpoint:** `DELETE /api/history/:id`

```bash
curl -X DELETE "http://localhost:3333/api/history/[ID]"
```

## Paramètres Disponibles

### Pour QR Code

| Paramètre | Type | Défaut | Description |
|-----------|------|--------|-------------|
| color | string | "#000000" | Couleur des points (hex) |
| backgroundColor | string | "#ffffff" | Couleur du fond (hex) |
| width | number | 400 | Taille en pixels |
| margin | number | 2 | Marge autour du QR |
| quality | string | "H" | Niveau ECC (L, M, Q, H) |
| filename | string | "qrcode" | Nom du fichier |

### Pour Données Contact

| Paramètre | Requis | Description |
|----------|--------|-------------|
| firstName | Oui | Prénom |
| lastName | Oui | Nom |
| phone | Oui | Téléphone |
| email | Oui | Email |
| profession | Non | Profession |
| company | Non | Entreprise |
| address | Non | Adresse |
| website | Non | Site web |
| whatsapp | Non | WhatsApp |
| linkedin | Non | URL LinkedIn |
| facebook | Non | URL Facebook |

## Réponses API

### Succès
```json
{
  "status": "success",
  "message": "QR Code généré avec succès",
  "data": {
    "id": "uuid",
    "qrcode": {
      "png": "http://localhost:3333/exports/fichier.png",
      "svg": "http://localhost:3333/exports/fichier.svg"
    },
    "filename": "fichier"
  }
}
```

### Erreur
```json
{
  "status": "error",
  "message": "Description de l'erreur",
  "errors": ["Liste des erreurs de validation"]
}
```

## Utilisation avec Postman

1. Créer une nouvelle collection
2. Ajouter les requêtes selon les exemples ci-dessus
3. Configurer le header `Content-Type: application/json`

## Personnalisation Avancée

### Ajouter un logo au centre du QR Code

Le paramètre `logo` peut contenir un chemin vers une image. Cela ajoutra automatiquement le logo au centre du QR code.

### Haute résolution pour impression

Utiliser `width: 1000` ou plus pour une qualité d'impression professionnelle. Le paramètre `quality: "H"` assure une correction d'erreur maximale.

## License

MIT