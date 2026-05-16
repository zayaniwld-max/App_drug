# Architecture Overview

This document provides an overview of the application architecture for the App_drug project.

## System Architecture

```mermaid
graph TB
    Client["🖥️ Client Layer<br/>(TypeScript/React)"]
    API["🔌 API Layer<br/>(Backend Services)"]
    Business["⚙️ Business Logic Layer"]
    Data["💾 Data Layer<br/>(Database)"]
    External["🌐 External Services"]
    
    Client -->|HTTP/REST| API
    API -->|Process Requests| Business
    Business -->|Query/Persist| Data
    Business -->|Integration| External
    
    style Client fill:#e1f5ff,stroke:#01579b,stroke-width:2px
    style API fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    style Business fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px
    style Data fill:#fff3e0,stroke:#e65100,stroke-width:2px
    style External fill:#fce4ec,stroke:#880e4f,stroke-width:2px
```

## Component Structure

```mermaid
graph LR
    TypeScript["TypeScript<br/>(94.3%)"]
    JavaScript["JavaScript<br/>(3.2%)"]
    CSS["CSS<br/>(1.6%)"]
    Other["Other<br/>(0.9%)"]
    
    TypeScript -->|Primary Language| App["App_drug"]
    JavaScript -->|Supporting Logic| App
    CSS -->|Styling| App
    Other -->|Configuration| App
    
    style TypeScript fill:#3f51b5,stroke:#1a237e,stroke-width:2px,color:#fff
    style JavaScript fill:#fbc02d,stroke:#f57f17,stroke-width:2px,color:#000
    style CSS fill:#009688,stroke:#004d40,stroke-width:2px,color:#fff
    style Other fill:#9575cd,stroke:#4527a0,stroke-width:2px,color:#fff
    style App fill:#ff6f00,stroke:#e65100,stroke-width:3px,color:#fff
```

## Data Flow Architecture

```mermaid
sequenceDiagram
    participant User as User/Client
    participant UI as UI Components
    participant Service as Service Layer
    participant API as API Endpoint
    participant DB as Database
    
    User->>UI: Interact with App
    UI->>Service: Request Data/Action
    Service->>API: Call Backend API
    API->>DB: Query/Persist Data
    DB-->>API: Return Data
    API-->>Service: Response
    Service-->>UI: Update State
    UI-->>User: Render Changes
```

## Key Technologies

| Technology | Usage | Percentage |
|-----------|-------|-----------|
| **TypeScript** | Main development language, type safety | 94.3% |
| **JavaScript** | Runtime, supporting logic | 3.2% |
| **CSS** | Styling and layout | 1.6% |
| **Other** | Configuration files and assets | 0.9% |

## Deployment Considerations

- **Frontend**: Built with TypeScript for type safety
- **Styling**: CSS for responsive design
- **Backend Integration**: RESTful API communication
- **Code Quality**: TypeScript provides compile-time error detection

---

*Last Updated: 2026-05-16*
