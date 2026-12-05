---
title: "I'd pay for it. Nobody sells it."
description: "I wanted a simple app for my smart scale and would gladly have paid for one. None exists, so I wrote Zygos."
locale: "en"
categories: ["Software Engineering"]
tags: ["zygos", "bluetooth", "privacy", "ai", "open source"]
image: "/images/2026-12-08_zygos-overview-en.webp"
date: 2026-12-08
draft: false
translation_id: "2026-12-08_1"
---

I have a smart scale, a family, and a wish to do just one thing: step on the scale and see a number. I’d like to leave the rest to a program. I’d even happily pay for it once. But nobody sells such a program.

## What the manufacturer offered

I already had the scale, so I started with the manufacturer’s official app. It supports multiple users, I’ll give it that. The rest is worse.

Registration is formally optional, but it happens by itself in the background. So I’m registered somewhere without having clicked anything. My measurements are stored in a cloud I didn’t choose, and this is health data for the whole family, children included. Then there are the ads: on startup, on export, and probably in other places I didn’t run into.

What caught my attention most was something else, though. The app shows twenty different values. It looks wonderful until you realize where they come from. The scale measures one number. The height in the profile is outdated. Everything else is an estimate built on those two inputs. Twenty numbers that look like measurements, when in fact it’s one value and one stale one. For an adult that’s merely misleading. For a child who grows every month, it’s simply wrong.

## What I found elsewhere

I looked for alternatives. Besides the official app, I found exactly one: an Android app under the GPL. I’m on iOS.

The GPL would let me modify it. But porting it to iOS, or turning it into a desktop app, would take more work than writing my own from scratch. It’s a strange moment: free code exists, and yet it’s faster to start over.

## What I can’t wrap my head around

I’d understand it if smart scales didn’t sell. But they do. I couldn’t find exact numbers, and there’s no reliable figure for units sold available for free anywhere. Still, open any Czech e-shop and you’ll find dozens of models starting at a few hundred crowns, and over Bluetooth they all broadcast essentially the same thing Zygos reads. So the hardware is done, the offering is wide, and nobody makes decent, finished software.

One possible explanation: the scale maker sells scales. The app is a cost item, and a cloud with ads is a way to at least partly pay for it. Nobody profits from making a program with no account, no cloud and no ads, and selling it for a one-time price. That market is too small for a company and too laborious for an individual.

## So I wrote it

Zygos is a local smart scale monitor for the whole household. It listens to the scale’s Bluetooth broadcasts and stores measurements in a SQLite database on my own disk. No account, no cloud, no telemetry.

In the end I went with a desktop app with a web interface. The reason is simple: down the road I want Zygos to run permanently on a server, so that nothing needs to be launched before weighing, and so that anyone in the household can check the overviews from their own phone or computer. The web server is already in the app and works, but it’s off by default and everything is available only on that one computer. When I turn it on, I choose the port and which addresses may connect, and browsers are read-only by default.

![Person overview in Zygos: latest measurement, weight, BMI and a chart with the typical range for the given age (sample with fictional data)](/images/2026-12-08_zygos-overview-en.webp)

The picture shows fictional sample data, not my measurements.

The features grew out of the complaints in the intro. The most important decision is that only raw measurements go into the database. Everything else, meaning BMI, body composition, basal metabolic rate and ideal weight, is computed at runtime. So when someone comes up with a better formula, the whole history improves, not just future weigh-ins. Height is treated the same way: Zygos doesn’t keep it as a single number in a profile, but as a time series with an estimate based on WHO growth charts. For children it therefore doesn’t show the adult BMI range, which means nothing for a child, but a percentile by age and sex, and the chart shows how weight and height move relative to the usual range.

A household with one scale means several people stepping on it. Zygos recognizes a person by their weight history. When it isn’t sure, it doesn’t assign the measurement blindly but leaves it in a queue of unassigned ones, and I assign it with one click, and assignments can be corrected at any time. The scales themselves are handled similarly. Each has its own calibration (offset and scale), which can also be set from a known weight, and a new scale waits for approval before its measurements start to count.

So the data doesn’t stay locked in, Zygos can import from JSON and CSV as well as from the original app’s history, accept manual entry of measurements, and export to Markdown for each person separately. It also has an MCP server, because the question “how has my weight changed over the last six months?” can be put to an AI agent, with no need to read charts. And so that others can use the app too, it’s translated into nine languages and has both light and dark themes.

Development turned out surprisingly smooth. It went like clockwork with no delays. I spent two days on it, and only in the evenings. The longest part was finding out that my scale doesn’t measure any impedance. First I inferred it from what the scale broadcasts, and then I verified it with calculations from the values the official app displayed. And that’s a finding that fits the intro: the app shows body composition values for a scale that measures nothing of the kind.

Overall it shows that something is changing here. A few years ago, writing the same program would have taken me months, and I’d probably have given up. With AI it became a project of a few days, literally. There are thousands of such narrow needs where a product doesn’t pay off. What’s new is only the price at which a person can solve them on their own.

If someone had offered it to me a week ago for a reasonable one-time price, I’d have bought it without hesitation and saved myself the work with AI. I’d gladly have paid more than the tokens I spent building Zygos cost me.

## What works and what I only hope works

Honestly: so far only weight on OKOK/Chipsea scales is verified. My scale doesn’t measure body impedance, so I see no body composition values from real measurement on it.

But Zygos is ready for such scales. If a scale sends impedance in addition to weight, the program derives further values from it, for example body fat or basal metabolic rate. As with everything else, only the raw value is stored in the database and the derived numbers are computed at runtime. And because impedance is an input to an estimate, not a fat measurement, Zygos won’t present it as more than it is.

Support for scales from other manufacturers, such as Xiaomi, Renpho or Beurer, is prepared in a similar way. I wrote it from public protocol descriptions and verified it only against communication captures that someone else recorded, and against simulated conversations. Whether it works on a real unit, I don’t know. Zygos is not a commercial product, so I can’t afford to buy various scales just to try them. The app works on macOS. Builds for Windows and Linux exist, but they’re freshly built and untested.

If you want your scale to work in Zygos (the manufacturer is welcome too), I’ll gladly add support and fix it. But it won’t work without some cooperation. It’s enough to lend me a scale, or to run a communication capture and send me the log along with what the display showed. The procedure is in the README on GitHub.

Zygos is free, under the MIT license, at [zygos.80.cz](https://zygos.80.cz/en/).
