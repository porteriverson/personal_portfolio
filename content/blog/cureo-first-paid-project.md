---
title: "Cureo: I can get paid for this?"
description: "A real project that I got paid real money for."
date: "2026-12-30"
draft: false
tags:
  - Web App
  - Professional
  - AWS
projectIds: [8]
---

I was pumped that my uncle, Tyler, asked me to build cureo. He and his business partner, both doctors, found a problem in the industry. There are certain, easily diagnosable things that people go straight to the pharmacy to get medicine for. The problem? Those meds were prescription only. Cureo fills the gap and helps sick people get medicine faster and cheaper. 

## Optimism's Two Edges

Having the chance to build something and get paid for it was thrilling. Factor in that it was for family, I optimistically said I could get it finished within weeks, and I offered my time and skills at a frankly cheap rate. It was my first paid project I wasn’t about to haggle them for money. Fast forward a few months, and surprise surprise, I was spending a lot more time on it than I was expecting. 

I was always optimistic that I was right on the edge of figuring out the bugs and having it complete. I was excited about how it was coming together but there was a lot of learning that I had to do. 

## Technically Speaking

Their preferred infrastructure was AWS which made me grateful for my cloud infra class I had just completed, thanks Professor Kettles. I love learning new things so I started by trying out terraform/IaC. It was cool but overkill here. I ended up spinning up and down all sorts of things testing it out and I realized, this doesn’t need to be reproducible like I’m going to spin this up everyday. Let’s just get things right and make edits in the console as needed. 

The code was still a react framework built with typescript, the tech stack I'm most familiar with. Basic services I used were DynamoDB, S3, Cognito, Route 53, Lambda, etc.

My trouble came when setting up end user messaging. 

## Typos and Confusion

Backup, Cureo is just a paginated form that gets some data from the patient -> connects that patient to an available doctor -> links them to their telehealth software for a video call -> diagnosed and prescribed. The problem I had to solve was how to notify the doctor, notoriously busy people, that someone was waiting for a telehealth visit. Cureo is a web app so notifications would be shaky at best. Solution: just send them a text. For that we needed a number and for that we needed an EIN number. 

Come to find out, the reason we kept getting denied a number was because of a typo in the EIN number and after weeks of back and forth confusion, it got settled and working. I went back and forth with AWS end user messaging so many times and 

## Puzzle Pieces

AI is so capable of coding now, so I spend most of my time fitting together the pieces of the puzzle. That was mostly AWS products in this case. It also included stripe, I'm a big fan of stripe.

## Lessons learned 

### Keep things simple
IaC is cool and I want to work with it more, but this one-time setup just needed to be right. Also, simple typos can set back the project by weeks!

### Real Projects = Real Challenges
School projects were curated nicely for me to succeed with the knowledge I’d been taught. Real projects bring up real challenges that require learning quickly, and probably more time than I thought. 

### I have skill!
I’ve been paying to learn these skills in college, now somebody is paying me to use those skills?  That is a cool feeling. 
