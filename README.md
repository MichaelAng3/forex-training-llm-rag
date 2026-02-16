# 🌍 Forex Learning Assistant

> An AI-powered learning platform for mastering foreign exchange trading and CySEC compliance through intelligent conversations, adaptive quizzes, and smart flashcards. Trained exclusively on artificial forex trading documents and Cyprus Securities and Exchange Commission (CySEC) regulatory materials.

![Python](https://img.shields.io/badge/python-3.11+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.109+-green.svg)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-purple.svg)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Knowledge Base](#knowledge-base)
- [Features](#features)
- [Architecture](#architecture)
- [Technologies Used](#technologies-used)
- [RAG Implementation](#rag-implementation)
- [Prompt Engineering Techniques](#prompt-engineering-techniques)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

The **Forex Learning Assistant** is an intelligent educational platform designed to help users learn foreign exchange (forex) trading concepts and CySEC (Cyprus Securities and Exchange Commission) regulatory compliance through an interactive, AI-powered experience. The system combines Retrieval-Augmented Generation (RAG) with structured outputs to provide accurate, contextual learning materials based exclusively on curated forex and regulatory documentation.

### What It Does

- **AI-Powered Chat**: Engage in natural conversations about forex concepts and CySEC regulations with an AI tutor that retrieves information from a specialized knowledge base
- **Smart Flashcards**: Automatically generate study flashcards from chat conversations using structured outputs
- **Adaptive Quizzes**: Create MCQ (Multiple Choice Question) quizzes from flashcards with AI-generated distractors
- **Learning Analytics**: Track your progress, quiz scores, and flashcard performance over time
- **Knowledge Scoping**: The AI focuses exclusively on forex education and CySEC compliance, preventing off-topic responses

---

## 📚 Knowledge Base

The system is **exclusively trained** on two specialized domains:

### 🏦 **Forex Trading Documentation**

Educational materials covering:
- **Forex Basics**: Currency pairs (major/minor/exotic), pips, lot sizes, leverage
- **Trading Mechanics**: Bid/ask spreads, slippage, swap/rollover, order types, trading sessions
- **Risk Management**: Position sizing, stop-loss/take-profit strategies, risk-reward ratios, drawdown control
- **Technical Analysis**: Support/resistance levels, trend structure, chart patterns, indicators
- **Fundamental Analysis**: Economic indicators (CPI, NFP), central bank policies, market sentiment
- **Market Structure**: Liquidity concepts, market participants, trading hours, volatility patterns
- **Trading Psychology**: Discipline, emotional control, journaling, performance review

### 📋 **CySEC Regulatory Materials**

Cyprus Securities and Exchange Commission compliance documentation:
- **Regulatory Framework**: EU directives (MiFID II, EMIR), CySEC regulations
- **Licensing Requirements**: Investment firm categories, authorization procedures
- **Client Protection**: Investor compensation schemes, client fund segregation
- **Compliance Obligations**: AML/KYC procedures, reporting requirements, record-keeping
- **Risk Warnings**: Mandatory disclosures, leverage limits, retail client protections
- **Conduct of Business**: Best execution, conflicts of interest, suitability assessments
- **Operational Requirements**: Internal controls, governance, IT systems

> **Important:** The AI **only** has knowledge about forex trading and CySEC regulations. Questions outside these domains will be politely declined with a redirect to relevant topics.

---

## ✨ Features

### 🤖 RAG-Powered Chat System
- Context-aware responses using OpenAI Vector Store
- Evidence-based answers with source attribution
- Automatic flashcard generation from conversations
- Smart conversation title generation

### 📇 Intelligent Flashcard Management
- Auto-generated from AI chat responses (up to 5 per message)
- Manual creation and editing
- Active/inactive state management
- Linked to source conversations for context

### 📝 Adaptive MCQ Quizzes
- AI-generated multiple-choice questions from flashcards
- 4-option format with plausible distractors
- Real-time answer validation
- Interactive quiz-taking interface
- Detailed results with correct/incorrect highlighting

### 📊 Learning Analytics Dashboard
- Overall progress metrics (flashcards, quizzes, scores)
- Quiz history with performance trends
- Flashcard attempt statistics and accuracy rates
- Visual progress indicators

### 🎨 Modern UI/UX
- Dark mode interface with professional design
- Responsive layout for desktop and mobile
- Real-time feedback and loading states
- Smooth animations and transitions

---

## 🏗️ Architecture

```
┌─────────────────┐
│   Frontend      │
│  (Vanilla JS)   │
└────────┬────────┘
         │
         │ REST API
         ▼
┌─────────────────┐
│    FastAPI      │
│    Backend      │
└────────┬────────┘
         │
    ┌────┴────┬──────────────┐
    │         │              │
    ▼         ▼              ▼
┌────────┐ ┌──────────┐ ┌─────────────────────┐
│SQLite  │ │ OpenAI   │ │  Vector Store       │
│Database│ │ API      │ │                     │
└────────┘ └──────────┘ └─────────────────────┘
```

### Core Concepts

#### **Retrieval-Augmented Generation (RAG)**
The system uses RAG to enhance AI responses with factual, domain-specific knowledge from forex and CySEC documents:

1. **User Query** → Sent to OpenAI Vector Store
2. **Semantic Search** → Retrieves top 6 relevant chunks from forex/CySEC knowledge base
3. **Context Injection** → Adds retrieved context to LLM prompt
4. **Grounded Response** → AI generates answer based on provided evidence
5. **Source Attribution** → Stores evidence metadata for transparency

**Benefits:**
- Reduces hallucinations by grounding responses in forex/CySEC documentation
- Provides accurate regulatory and trading information
- Enables source verification and compliance tracking
- Keeps AI responses focused on forex education and CySEC regulations
---

## 🧠 RAG Implementation

### Vector Store Setup

The knowledge base contains **exclusively**:
- ✅ Artificial Forex trading educational documents
- ✅ CySEC regulatory materials and compliance guides
- ❌ No general knowledge or unrelated topics

OpenAI's Vector Store automatically:
- Chunks documents into searchable segments
- Creates embeddings using `text-embedding-ada-002`
- Provides semantic search capabilities
- Returns relevance scores with results


### Knowledge Scoping Strategy

The system enforces strict knowledge boundaries:

```python
system_prompt = """
You are a forex education and CySEC compliance assistant.

IN-SCOPE TOPICS:
- Forex basics: base/quote currency, major/minor/exotic pairs, pips, lot size
- Trading mechanics: bid/ask, spread, slippage, swap/rollover, order types, sessions
- Risk management: position sizing, stop-loss/take-profit, R:R, drawdown control
- Analysis concepts: support/resistance, trend structure, volatility, liquidity
- Macro context: CPI, NFP, central bank rates, USD strength/weakness drivers
- Trading process: journaling, plan quality, discipline, review methods
- CySEC regulations: licensing, compliance, client protection, conduct rules
- Regulatory framework: MiFID II, EMIR, investor protection schemes

OUT-OF-SCOPE:
- Non-forex/non-CySEC domains (unless directly tied to FX/compliance)
- Personalized investment advice, guarantees, or certainty claims
- Any request that implies illegal manipulation or harmful behavior

RULES:
1. Prefer the provided knowledge base evidence (forex + CySEC documents)
2. If knowledge-base evidence is missing/insufficient, explicitly say so
3. Do NOT fabricate facts
4. Do NOT promise profits or guaranteed outcomes
5. Keep explanations clear, concise, and practical for learning
6. If out-of-scope, refuse briefly and redirect to forex/CySEC topics
"""
```

---


## 📁 Project Structure

```
forex-learning-assistant/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI application entry
│   │   ├── api/                       # API route handlers
│   │   │   ├── user_api.py           # Auth endpoints
│   │   │   ├── chat_api.py           # Chat/RAG endpoints
│   │   │   ├── flashcard_api.py      # Flashcard CRUD
│   │   │   ├── quiz_api.py           # Quiz generation
│   │   │   └── analytics_api.py      # Analytics endpoints
│   │   ├── core/                      # Core utilities
│   │   │   ├── config.py             # Settings/env vars
│   │   │   ├── security.py           # Password hashing
│   │   │   └── openai_client.py      # OpenAI SDK wrapper
│   │   ├── db/                        # Database
│   │   │   ├── base.py               # SQLAlchemy base
│   │   │   └── session.py            # Async session factory
│   │   ├── models/                    # SQLAlchemy models
│   │   │   └── models.py             # User, Chat, Flashcard, Quiz
│   │   ├── repositories/              # Data access layer
│   │   │   ├── user_repository.py
│   │   │   ├── chat_repository.py
│   │   │   ├── flashcard_repository.py
│   │   │   ├── quiz_repository.py
│   │   │   └── analytics_repository.py
│   │   ├── schemas/                   # Pydantic schemas
│   │   │   ├── user_schema.py
│   │   │   ├── chat_schema.py
│   │   │   ├── flashcard_schema.py
│   │   │   ├── quiz_schema.py
│   │   │   └── analytics_schema.py
│   │   └── services/                  # Business logic
│   │       ├── user_service.py       # Auth logic
│   │       ├── chat_service.py       # RAG + structured outputs
│   │       ├── flashcard_service.py  # Flashcard management
│   │       ├── quiz_service.py       # MCQ generation
│   │       └── analytics_service.py  # Stats computation
│   ├── .env                           # Environment variables
│   ├── requirements.txt               # Python dependencies
│   └── ssi_app.db                    # SQLite database file
│
├── frontend/
│   ├── pages/                         # HTML pages
│   │   ├── index.html                # Landing page
│   │   ├── login.html                # Login page
│   │   ├── register.html             # Registration
│   │   ├── app.html                  # Dashboard
│   │   ├── chat.html                 # RAG chat interface
│   │   ├── flashcards.html           # Flashcard manager
│   │   ├── quizzes.html              # Quiz results viewer
│   │   ├── take-quiz.html            # Interactive quiz taker
│   │   └── analytics.html            # Analytics dashboard
│   ├── css/
│   │   └── styles.css                # Global styles + design system
│   └── js/
│       ├── api.js                    # API client wrapper
│       ├── auth.js                   # Auth state management
│       ├── theme.js                  # Dark/light mode
│       ├── index.js                  # Landing page logic
│       ├── login.js                  # Login handler
│       ├── register.js               # Registration handler
│       ├── app.js                    # Dashboard logic
│       ├── chat.js                   # Chat interface + RAG
│       ├── flashcards.js             # Flashcard CRUD UI
│       ├── quizzes.js                # Quiz results display
│       ├── take-quiz.js              # Quiz interaction
│       ├── analytics.js              # Analytics charts
│       └── dev-hot-reload.js         # Dev auto-refresh
│
└── README.md                          # This file
```

---

## 🚀 Installation & Setup

### Prerequisites

- **Python 3.11+** ([Download](https://www.python.org/downloads/))
- **Node.js** (optional, for live server) ([Download](https://nodejs.org/))
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))
- **OpenAI Vector Store ID** ([Create in dashboard](https://platform.openai.com/storage))

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/forex-learning-assistant.git
cd forex-learning-assistant
```

### Step 2: Backend Setup

```bash
# Navigate to backend folder
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies from requirements.txt
pip install --break-system-packages -r requirements.txt
```

### Step 3: Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
# backend/.env

# OpenAI Configuration
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxx
OPENAI_VECTOR_STORE_ID=vs_xxxxxxxxxxxxxxxxxxxxx

# Database Configuration (optional, defaults to SQLite)
# DATABASE_URL=postgresql://user:pass@localhost/dbname
SQLITE_FILENAME=ssi_app.db

# Application Settings
PROJECT_NAME=Forex Learning Backend (Structured Outputs Enabled)
```

### Step 4: Upload Knowledge Base to Vector Store

1. Go to [OpenAI Platform Storage](https://platform.openai.com/storage)
2. Create a new Vector Store
3. Upload your **forex education documents** (PDFs, text files, Markdown)
4. Upload your **CySEC regulatory materials** (compliance guides, regulations)
5. Copy the Vector Store ID to your `.env` file

**Supported document types:**
- PDF files (.pdf)
- Text files (.txt, .md)
- Word documents (.docx)

**Recommended structure:**
```
Vector Store: "Forex & CySEC Knowledge Base"
├── forex_basics.pdf
├── forex_trading_mechanics.pdf
├── forex_risk_management.pdf
├── technical_analysis_guide.pdf
├── fundamental_analysis.pdf
├── cysec_regulations_2024.pdf
├── cysec_compliance_guide.pdf
├── cysec_investor_protection.pdf
└── mifid_ii_requirements.pdf
```

---

## ▶️ Running the Application

### Start Backend Server

```bash
# From backend/ directory
cd backend

# Activate virtual environment if not already active
source venv/bin/activate  # macOS/Linux
# OR
venv\Scripts\activate     # Windows

# Run FastAPI server with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Backend will be running at:** `http://localhost:8000`

**API Documentation (Swagger UI):** `http://localhost:8000/docs`

**Alternative API Documentation (ReDoc):** `http://localhost:8000/redoc`

### Start Frontend Server

#### Option 1: Using Live Server (VS Code Extension)

1. Install "Live Server" extension in VS Code
2. Right-click `frontend/pages/index.html`
3. Select "Open with Live Server"

**Frontend will be running at:** `http://127.0.0.1:5500/pages/index.html`

#### Option 2: Using Python HTTP Server

```bash
# From frontend/ directory
cd frontend
python -m http.server 5500
```

**Frontend will be running at:** `http://localhost:5500/pages/index.html`

#### Option 3: Using Node.js HTTP Server

```bash
# Install http-server globally
npm install -g http-server

# From frontend/ directory
cd frontend
http-server -p 5500
```

**Frontend will be running at:** `http://localhost:5500/pages/index.html`
---

## ⚠️ Important Notes

### Knowledge Base Limitations

This system is **ONLY** trained on:
- ✅ Artificial Forex trading educational materials
- ✅ CySEC (Cyprus Securities and Exchange Commission) regulatory documents

The AI **CANNOT** answer questions about:
- ❌ General topics unrelated to forex or CySEC
- ❌ Other financial markets (stocks, crypto, bonds) unless in forex context
- ❌ Legal advice (consult a licensed attorney)
- ❌ Personalized investment recommendations
- ❌ Guaranteed trading strategies or profit promises

### Disclaimer

This educational platform is for **learning purposes only**. It does not constitute:
- Financial advice
- Investment recommendations  
- Legal or regulatory guidance
- Guaranteed trading outcomes

Always consult with licensed professionals before making trading or investment decisions. Past performance does not guarantee future results. Trading forex involves substantial risk of loss.



---

#### **Structured Outputs**
Uses OpenAI's Structured Outputs feature to ensure consistent, parsable responses:

```python
class AssistantStructuredResponse(BaseModel):
    assistant_text: str  # Main response to user
    flashcards: List[FlashcardCandidate]  # Up to 5 flashcards
```

**Advantages:**
- Guaranteed valid JSON (no parsing errors)
- Type-safe responses matching Pydantic schemas
- Atomic generation of response + flashcards in single API call
- No need for prompt engineering to enforce JSON format

---

## 🛠️ Technologies Used

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Python** | 3.11+ | Core programming language |
| **FastAPI** | 0.104+ | Async web framework |
| **SQLAlchemy** | 2.0+ | ORM for database operations |
| **Pydantic** | 2.0+ | Data validation and settings |
| **OpenAI SDK** | 1.0+ | LLM and vector store integration |
| **SQLite** | 3.x | Embedded relational database |
| **aiosqlite** | 0.19+ | Async SQLite driver |
| **bcrypt** | 4.0+ | Password hashing |

### Frontend
| Technology | Purpose |
|------------|---------|
| **Vanilla JavaScript** | Core interactivity (no frameworks) |
| **HTML5** | Semantic markup |
| **CSS3** | Modern styling with custom properties |
| **Fetch API** | RESTful API communication |

### AI/ML
| Component | Details |
|-----------|---------|
| **LLM Model** | GPT-4o-mini (cost-effective, fast) |
| **Vector Database** | OpenAI Vector Store (managed) |
| **Embeddings** | text-embedding-ada-002 (automatic) |
| **Max Tokens** | 1000 per response |
| **Temperature** | 0.2 (focused, deterministic) |

---

## 🧠 RAG Implementation

### Vector Store Setup

The knowledge base is stored in OpenAI's Vector Store, which:
- Automatically chunks documents into searchable segments
- Creates embeddings using `text-embedding-ada-002`
- Provides semantic search capabilities
- Returns relevance scores with results


### Knowledge Scoping Strategy

The system enforces strict knowledge boundaries:

```python
system_prompt = """
You are a forex education assistant.

IN-SCOPE TOPICS:
- Forex basics, trading mechanics, risk management
- Technical/fundamental analysis concepts
- Market structure, sessions, liquidity

OUT-OF-SCOPE:
- Non-forex topics (unless directly related)
- Personalized investment advice
- Illegal activities or manipulation

RULES:
1. Prefer provided knowledge base evidence
2. If evidence missing, explicitly say so
3. Do NOT fabricate facts
4. Do NOT promise profits/guarantees
5. If out-of-scope, refuse and redirect
"""
```
---

## 🔮 Future Enhancements

- [ ] JWT-based authentication
- [ ] Real-time chat with WebSockets
- [ ] Spaced repetition algorithm for flashcards
- [ ] Advanced analytics with charts
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Voice interaction
- [ ] Collaborative learning features
- [ ] Export/import functionality
- [ ] Custom knowledge base upload

---
