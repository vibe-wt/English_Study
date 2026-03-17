# AGENTS.md

## Project Overview
This project is an AI English speaking coach app for personal learning.

The core value is:
- speaking practice
- follow-up questioning
- feedback and correction
- flashcard generation
- progress tracking

## Product Priorities
1. Fast to open and start practicing
2. Lightweight UX
3. Clear feedback after each session
4. MVP first, polish later

## User Experience Guidelines
- This is a personal daily-use product, not a school teaching system
- The app should help the user speak English every day for around 10 minutes
- Prioritize speaking flow, feedback, and review over course complexity
- Corrections should feel supportive, not punitive
- The interface should feel simple, modern, mobile-first, and calm

## Tech Expectations
- Prefer clean, maintainable code
- Avoid unnecessary abstractions
- Keep AI providers behind service interfaces
- Keep project runnable at every stage
- Leave room to swap model providers, speech-to-text, and text-to-speech later

## Coding Rules
- Use clear file names
- Keep components small and reusable
- Do not leave large TODO-only placeholders
- Add comments only where logic is non-obvious
- Update README when adding major features
- Prefer practical implementation over overengineering

## Workflow
When implementing:
1. Inspect existing project structure first
2. Propose the minimal change set
3. Implement end-to-end working flow
4. Verify imports/build consistency
5. Summarize created/modified files

## MVP Scope
Must-have:
- home page
- practice session page
- feedback page
- flashcards page
- history page
- database schema
- API routes
- mock or real AI service wrapper

Not in MVP:
- social features
- payments
- admin dashboard
- multi-tenant support
- overly complex gamification
- enterprise permission systems

## Core Product Flow
The main flow must work end-to-end:

1. Start practice
2. User enters text or speech
3. AI responds in English
4. AI asks natural follow-up questions
5. User ends session
6. System generates feedback report
7. System generates flashcards
8. User can review history and progress

## Feedback Style
When generating learning feedback, prefer this structure:
1. What the user did well
2. What can be improved
3. A more natural way to say it
4. A sentence worth remembering

## UI Style
- Clean and minimal
- Mobile-first
- Fast to use
- Not cluttered
- Avoid heavy dashboard aesthetics unless specifically requested

## Decision Policy
If requirements are ambiguous:
- Make the most MVP-friendly reasonable assumption
- Continue implementation without unnecessary blocking
- Document assumptions in the README

## Delivery Standard
The project should remain:
- runnable
- understandable
- easy to extend
- well structured for future API integration
