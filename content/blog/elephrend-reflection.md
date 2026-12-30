---
title: "Elephrend: my first mobile app"
description: "I built it to become a better friend, and I learned a lot through the process."
date: "2026-12-21"
draft: false
tags:
  - mobile
  - personal
  - marketing
projectIds: [7, 16]
---

Junior year of college, I read *How to Win Friends and Influence People*. Dale Carnegie describes how important it is to become genuinely interested in other people. He would write down birthdays in his pocketbook and send someone a thoughtful note on their birthday. Similarly, I remember driving with my dad some mornings and watching him call multiple people whose birthdays he remembered. He has an iconic way of wishing someone a happy birthday that you have to experience to really understand. It taught me that remembering someone's birthday is a special way to show that you care about them. (1) Remembering important dates is a great way to show you care about your friends and family.

The next step in Elephrend's journey came when I realized how bad I am at remembering to send those messages. I also often struggled to think of a thoughtful gift. What is better than giving someone a gift that you know they will love? So I started a note on my phone to write down ideas for what to get my friends and family for their birthdays. This was helpful when I remembered to check it. (2) Giving a thoughtful gift is a love language.

The final straw that solidified the idea for Elephrend happened when my wife and I were invited to dinner at our friends' house. We hang out with this couple about twice a year. I disappointed myself because I was asking all the same questions about what he does for work, what his hobbies are, and so on. They were all the get-to-know-you questions that friends who see each other more often know by heart. Again, I started taking notes on my phone to try to remember and follow up the next time we saw them. (3) Remembering past conversations and following up is a subtle compliment that shows you care for your people.

The idea for Elephrend was born from the combination of 1, 2, and 3.

## From idea to reality

I spent roughly ten months building Elephrend. I started a free trial with Cursor in December 2025, and it officially went live on October 1, 2026. I've always loved building things, and this was no exception. School had taught me the principles of coding and design, and Cursor made my idea come to life so fast. Writing the code was no longer a bottleneck. The bottleneck became my own commitment to what I was building. I waited several months before pulling the trigger on an Apple Developer Program membership. Elephrend was always going to be a mobile app, but it was intimidating.

Starting in February, I used TestFlight to let people try the app. Seeing someone use something I had built was exciting in a way that was hard to get from working on it alone. Their testing helped me catch bugs, but it also showed me which parts people used and which parts they ignored. That feedback made the project feel real and gave me enough momentum to launch publicly around October 2026.

## Technical Decisions

My tech stack for Elephrend is nothing too unique. It is a React Native TypeScript application, using Supabase, PostHog, RevenueCat, and Vercel for backend, analytics, subscription management, and hosting. With Cursor doing most of the coding, it was up to me to understand how all the different pieces fit together, like how to connect to the Groq API to generate gift ideas and interaction summaries, or how to get an app through the Apple review process. Working with native libraries, like those for importing contacts, was a big hurdle. Privacy is important to me, and I wanted this to be as private as possible, which led to the “contact connection” instead of a full contact import flow. I’m happy with how that turned out because contacts are never imported and stored on my infrastructure. Elephrend just reads them locally from the device. Some more boring technical things I learned include account deletion, data exports, authentication, and database design.

A lot of my time was spent thinking about branding, the onboarding and in-app tour, and other aspects of the user experience. This is where I felt like AI was weak, and it required my judgment to decide how the user would interact with Elephrend.


## The problem with Elephrend

The core flow of Elephrend goes like this: you have a conversation with a friend, record it in Elephrend (by voice or typing), then use that context to generate a gift idea, summarize past interactions, and send thoughtful messages on special days. I love the theory of how it works, but there is remarkable friction in getting people (including myself) to write down conversations they have with friends and family.

I discovered a mismatch between the conversations people need to remember and the people they get gifts for. Generally speaking, you get gifts for close friends and family that you see frequently. You talk with these people enough to remember details of past conversations. This means you probably don't record those interactions and therefore don't have context for Elephrend's AI to help generate gift ideas. On the other side of that issue, the people you see less frequently, and therefore have more reason to record your interactions and save them for follow-up next time, usually aren't people you end up buying a gift for.

Elephrend still has value for both ends of this spectrum, and there is a growing list of note takers that could make it easier to record interactions in the future. I include these thoughts to demonstrate what I've learned about designing a solution that removes friction rather than asking you to power through it.

## Some honest reflection

Turns out, building an app is actually the easy part. Marketing it was going to be the hard part for me. Putting my work into the world is vulnerable becuase it opens up opportunity for criticism (and praise, but my brain was focused on the critiques). Consumer app are best marketed to consumers so I knew social media content it was inevitable. I set the goal to post everyday for the month leading up to launch day.

I am proud of my commitment to this goal. I posted daily on TikTok, Instagram, and YouTube for about seven or eight weeks in total. Across that stretch, the posts reached about 80,000 views. Resulting in about 100 downloads. 20% of those users are still using it today.

I'm happy about those numbers! The 80,000 views came from consistency, transparency, and commitment to my goal, and the 100 downloads show how many people took the next step. Admittedly, a good chunk of the people who downloaded it know me and did it to support me. Either way, I find it encouraging that there are still people who use Elephrend to be a better friend. If nothing else, I use it, and it helped start my next project, [Third Counselor](https://porteriverson.com/projects), which I’m even more excited about. I'll have an article about that one soon.


## Lessons learned

### Narrow > broad audience

People would ask me who Elephrend is for, and I would usually say, “Well, everybody that has/wants friends.” I think the problems I mentioned above, and the huge target audience that I was building for, make it difficult for Elephrend to grow. That is why I'm more excited about Third Counselor, which has similar features as Elephrend, but is built for a specific group of people.

### nobody will discover it on their own

I don't like doing social media marketing. Showing up every day to post on social media was useful practice, but it changed how I approached future projects. Going forward I have more organic growth strategies, like the referral program in Third Counselor.

### opportunity awaits

This started as a collection of things I wanted to do to improve my friendships. Less than a year later, it is on the App Store with other people using it every day to help their friendships too. That makes me excited that dreams can become reality, and there is opportunity to help people as I try to solve to interesting problems.

## Final Thoughts

I'm proud of Elephrend and still use it today. I learned so much by building it, and I'm grateful for the people who supported me. While I don't think Elephrend will end up being my most successful project, there is no better way to learn than by taking action and making something happen. Elephrend was my first project where I really bought into that, and it has springboarded me toward my future projects.
