---
title: "Agents in production"
order: 3
updated: "December 2026"
---

Most teams talk about AI agents like a demo. In release engineering, a bad agent breaks production for hundreds of engineers.

While I was an AMTS at Salesforce, I built an MCP server for our AI tools and an agentic framework on the side. It wasn't a heavy abstraction layer. It was built around simple, composable tool calls that teams could actually trust and debug. About 10 teams picked it up in roughly 20 weeks.

I wrote down the broader pattern I keep coming back to in [API-First AI Agentic Patterns](https://levelup.gitconnected.com/api-first-ai-agentic-patterns-building-smarter-systems-without-the-framework-overhead-1a0bac2f1b04) on Medium: skip the framework overhead until you actually need it.

That's also what excites me as MTS now. The hard part of agents isn't getting a prompt to work once. It's making them safe, boring, and reliable enough to be part of how real teams ship software every day.
