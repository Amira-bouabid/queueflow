# QueueFlow Clinic : salle d'attente intelligente en temps réel

Application web de gestion des files d'attente d'une clinique ou d'un cabinet médical.
Les patients prennent un ticket, suivent leur position en direct depuis leur téléphone, et le
personnel pilote les consultations avec des statistiques mises à jour en temps réel.

**Stack :** React (Vite) · NestJS · TypeScript · PostgreSQL (TypeORM) · Socket.io

## Les trois écrans
| Écran | Route | Rôle |
|---|---|---|
| Personnel | `#/` | Appeler le patient suivant, ouvrir/fermer une file, statistiques du jour |
| Borne patient | `#/kiosk/:id` | Prise de ticket (normal ou urgent), affichage de l'attente estimée |
| Suivi du ticket | `#/track/:ticketId` | Position, attente estimée et alerte « c'est votre tour » |
| Écran de salle | `#/display/:id` | Affichage TV : numéro appelé et prochains patients |

## Fonctionnalités
- Plusieurs services / médecins, chacun avec sa file et sa durée moyenne de consultation
- Priorité médicale : les cas urgents passent devant dans la file
- Position et **attente estimée** calculées côté serveur (position × durée moyenne)
- **Statistiques du jour** : attente moyenne réelle, durée moyenne de consultation, patients consultés
- Ouverture / fermeture d'une file
- Numérotation sûre : transaction avec verrou, pas de doublon si deux patients arrivent en même temps
- Mise à jour instantanée de tous les écrans via WebSockets (une room Socket.io par file)

## Architecture
```
React (hook useQueue) <── REST ──> NestJS (Controller → Service → TypeORM → PostgreSQL)
        ▲                                   │
        └──── Socket.io  queue:update ──────┘  (QueueGateway, une room par file)
```
Chaque action passe par le service, qui enregistre en base puis diffuse l'état complet de la file
(tickets, positions, statistiques) à tous les écrans abonnés.

## Lancer le projet
```bash
# 1. PostgreSQL : base "queueflow", utilisateur "queueflow" (voir backend/.env.example)
cd backend  && npm install && npm run start:dev    # API  :3000
cd frontend && npm install && npm run dev          # UI   :5173
```
Deux services de démonstration sont créés au premier lancement. Ouvrez la borne, le suivi et le tableau
de bord dans plusieurs onglets pour voir la synchronisation.

## API REST
| Méthode | Route | Description |
|---|---|---|
| GET / POST | /queues | Lister / créer un service |
| GET | /queues/:id/state | État complet : tickets, positions, statistiques |
| PATCH | /queues/:id/toggle | Ouvrir / fermer la file |
| POST | /queues/:id/tickets | Prendre un ticket (priorité normale ou urgente) |
| POST | /queues/:id/call-next | Appeler le patient suivant |
| GET | /tickets/:id | Infos d'un ticket |
| PATCH | /tickets/:id/status | Changer le statut |

## Évolutions possibles
Authentification du personnel (JWT), notifications SMS, tests e2e, déploiement Docker.
