# AI Development Guidelines for ContentFlow Pro

This document outlines the core technologies and best practices for AI developers contributing to the ContentFlow Pro application. Adhering to these guidelines ensures consistency, maintainability, and efficient development.

## 1. Tech Stack Overview

The ContentFlow Pro application is built using the following key technologies:

*   **React Native & Expo:** The primary framework for building cross-platform mobile applications. Expo provides a managed workflow and essential development tools.
*   **TypeScript:** Used throughout the codebase for type safety, improving code quality, readability, and reducing runtime errors.
*   **Expo Router:** Handles declarative routing and navigation within the application, providing a file-system-based routing solution.
*   **Zustand:** A lightweight, fast, and scalable state-management solution for simple, global client-side state (e.g., UI themes, temporary flags).
*   **React Query:** Manages server-side data, including fetching, caching, synchronization, and mutations, simplifying complex data management.
*   **Supabase:** Provides backend services, including user authentication, a PostgreSQL database, and real-time capabilities.
*   **Ayrshare:** Integrated for all social media platform interactions, such as account linking, content publishing, and retrieving linked account information.
*   **Google Gemini API:** Utilized for advanced AI functionalities like content generation, rewriting, hashtag suggestions, and sentiment analysis.
*   **n8n:** An open-source workflow automation tool integrated for triggering and managing complex automated workflows.
*   **Stripe:** Handles all aspects of subscription management and payment processing within the application.
*   **Lucide React Native:** Provides a comprehensive and customizable icon set for the user interface.

## 2. Library Usage Rules

To maintain a consistent and efficient codebase, please adhere to the following rules for library usage:

*   **State Management:**
    *   For simple, global client-side state that doesn't involve server data, use **Zustand**.
    *   For managing server-side data (fetching, caching, mutations, invalidation of data from Supabase or other APIs), use **React Query**.
*   **Authentication & Database:**
    *   All user authentication (sign-up, sign-in, sign-out, OAuth) and direct interactions with the database should be handled via the **Supabase** client (`lib/supabase.ts`).
*   **Social Media Integration:**
    *   All interactions with social media platforms (e.g., linking accounts, publishing posts, fetching linked accounts, analytics) must go through the **AyrshareService** (`services/ayrshare.ts`).
*   **AI Content Generation & Analysis:**
    *   For any AI-powered content generation, rewriting, hashtag generation, or sentiment analysis, use the **GeminiService** (`services/gemini.ts`).
*   **Workflow Automation:**
    *   To trigger or manage automated workflows, interact with the **n8nService** (`services/n8n.ts`).
*   **Payments & Subscriptions:**
    *   All subscription-related logic, including creating checkout sessions and managing billing portals, should be handled by the **StripeService** (`services/stripe.ts`).
*   **UI & Styling:**
    *   Styling for React Native components should primarily use `StyleSheet.create` with a utility-first approach, inspired by Tailwind CSS.
    *   For all icons, use components from **Lucide React Native**.
*   **Navigation:**
    *   All in-app navigation should be managed using **Expo Router**.