---
name: Prisma Calendar App
description: CS 599 class project - Intelligent Task & Calendar Negotiator app called Prisma
type: project
---

CS 599 final project: an intelligent calendar app called **Prisma**, targeting university students/early-career professionals.

**Why:** Class assignment building on ASN-02 and ASN-03 design documents. Team: Maryann Xu, Sujay Maladi, Ziyan Yang.

**Tech stack:** React + TypeScript + Vite (client), Express + TypeScript (server), Claude API (claude-sonnet-4-6) for AI rescheduling, plain CSS.

**Current state (as of 2026-04-02):** Basic prototype built. Core calendar CRUD is working. Feature 2 (Intelligent Rescheduling on Overrun/Conflict) is implemented - uses Claude API to propose reschedule plans when user extends an event end time causing conflicts.

**Run command:** 
```
cd /Users/maryannxu/Documents/projects/599Prisma/server
cp .env.example .env  # add ANTHROPIC_API_KEY
cd .. && npm run dev
```
Client: localhost:5173, Server: localhost:3001

**MUST features still to implement:**
- Feature 1: Smart Auto-Scheduling (task chunking + optimal placement)
- Feature 3: Weather-Aware Rescheduling (weather API integration)
- Feature 4: Weekly Workload Visualization & Overload Warning

**SHOULD features:**
- AI Priority Suggestion
- Next-Task Recommendation

**How to apply:** When working on this project, build on the existing React+Express+Claude stack. Don't redesign the architecture — just add features.
