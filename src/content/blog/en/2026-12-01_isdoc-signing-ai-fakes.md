---
title: "An invoice you can no longer trust: why you should sign ISDOC, and how to do it in the browser"
description: "AI can now convincingly fake almost anything in seconds, invoices included. The ISDOC electronic signature is an answer that has existed for years. The story of how the ISDOC viewer and signer isdoc.80.cz came to be."
locale: "en"
categories: ["Standards & Society", "AI"]
date: 2026-12-01
tags: ["ISDOC", "e-invoicing", "electronic signature", "XMLDSig", "PWA", "AI", "open source"]
draft: false
image: "/images/2026-12-01_isdoc-viewer.webp"
translation_id: "2026-12-01_1"
---

Just a few years ago, if an invoice arrived as a PDF, it was more than likely genuine. You could forge one, of course, but it took some time, some skill, and really a motive. Today you can upload the original invoice to an AI tool, type “change the account number and the amount,” and a few seconds later you have a document that looks exactly the same: same font, same logo, same alignment. Nobody can tell by eye, not the accountant, not the bank, not you.

And it’s not just invoices. Today you can’t really trust anything that arrives as an image: a photo, a scan, a screenshot or a PDF. A voice can be cloned from a few seconds of recording, and even a video call isn’t entirely safe. For invoices it’s especially nasty, because there’s money behind them. The scam where someone swaps in a changed bank account for a supplier existed long before AI. Now it’s cheap, fast and perfectly convincing.

The good news is that an answer to this exists, and we’ve had it in the Czech Republic for a long time. It’s just not used much.

## Electronize wherever you can

I’m a big fan of digitization. Wherever paper, retyping and “manual checking” can be replaced with machine-readable data, I’m all for it. And invoicing was one of the places I was most looking forward to. An invoice is essentially a structured record: supplier, customer, line items, VAT rates, amounts, payment method. Sending that as an image, which someone (or an OCR engine) then retypes into the accounting system, is a pointless merry-go-round. Errors creep in every time information gets retyped.

So when the **ISDOC** standard appeared, I was thrilled. ISDOC is the Czech standard for electronic invoicing: essentially an XML file that holds all the invoice data in machine-readable form. It was created under the auspices of the [ICT Union (ICT Unie)](https://ictu.cz) (formerly SPIS) and has been maintained by the Ministry of the Interior since 2021. It’s built on XML schemas, so you can automatically check whether a document is well-formed. There is also an **ISDOCX** variant, an archive that bundles a PDF or other attachments with the invoice.

## How I met ISDOC at UOL

When ISDOC came out, I was working at [UOL](https://www.uol.cz), which was (and still is) the largest accounting firm in the Czech Republic. So I implemented it right away. It wasn’t only about invoices being able to export ISDOC. It also included **automatic invoice exchange between UOL clients**: when one client issued an invoice to another, the document was transferred between them automatically and nobody had to retype anything. And UOL itself used ISDOC when invoicing its own clients, as did some other suppliers.

It was one of those things that are fun to program: the standard is clear, the result is visible immediately, and it genuinely saves everyone work.

## The viewer that never got built

Even back then, though, one thing was missing: a proper **ISDOC file viewer**. A few existed, but practically only for Windows. I worked on macOS, and at the company we used Linux. Someone who received an ISDOC by e-mail had two options: open it as XML (which is useless) or have accounting software at hand.

I started something back then but never finished it. As usual, there was always something more important. The idea stayed in my head, though.

## And now, finally finished

Today I have capable AI helpers who turn “I’d like to do that someday” into “it’s done in a few days.” So I came back to the viewer and took it further than I had originally planned. The result is at **[isdoc.80.cz](https://isdoc.80.cz)**.

It’s a **PWA**. You can use it right on the web, or install it on your computer through the browser and then it works offline too. Files are never uploaded anywhere; everything happens on your device.

![The ISDOC viewer at isdoc.80.cz: green notices for a valid document and a valid signature, invoice appearance and QR payment options, and the invoice preview](/images/2026-12-01_isdoc-viewer.webp)

Currently it can:

- **open and display** `.isdoc` and `.isdocx` files (attachments can be downloaded from the archive), on any system: Windows, macOS and Linux
- **validate the document**, i.e. check that it conforms to the official ISDOC XSD schemas. The app shows the document version and a list of errors with line numbers
- **check the electronic signature** of a document: whether the signature matches the content, and list details of the certificate the document was signed with, including its fingerprint; you can save a specific certificate as trusted
- **show a QR code for payment**, both the Czech QR payment and SEPA QR for euros
- **sign an invoice** (more on that in a moment)

It has eight language versions, a dark mode and a few options for how the invoice looks. But the two main things revolve around the signature.

## What the signature check shows, and what it doesn’t

The ISDOC electronic signature is an XML signature (XMLDSig). It’s attached directly to the file and contains two essential things: a checksum of the content and a signature of that checksum made with the signer’s private key. If anyone changes even a single character after signing, say the account number, **the signature stops matching**.

The app verifies this and shows who signed the document, who issued the certificate, how long it’s valid and when the signing took place. On the site you’ll find sample files, among them an **invoice altered after signing**, which shows what the check looks like when someone tries to tamper with an invoice.

Now, in fairness, here is what the app **can’t** do: verify the **trustworthiness of the certificate**, i.e. that it was issued by a recognized certification authority and hasn’t been revoked. That unfortunately lies beyond what a web app in a browser can do. So the app tells you “the content matches the signature and this certificate signed it,” but whether to trust that certificate is up to you (or you can check it in a tool that can). I’d rather say this plainly than promise “verified” where it wouldn’t be true.

### Your own list of trusted certificates

In practice, though, trust often looks different from “a chain all the way up to a root authority.” You know your supplier. You know they always send you invoices signed with the same certificate, and once you can confirm that, say by phone or in person.

That’s why I added the option to **save a specific certificate as trusted**. In the signature details there’s a *Trust this certificate* button. Once you use it, the next document signed with the same certificate is shown straight away as valid and trusted, with no further decisions to make.

An important detail: a certificate is identified by its **fingerprint (SHA-256)**, not by its name. An attacker can easily make a certificate with the same name as your supplier, but can’t make one with the same fingerprint. That’s why the app shows the fingerprint right next to the signature, and you’ll find the same value in the signing dialog, so you can compare it with your supplier.

But it’s **your personal list, not verification with a certification authority**. It’s stored only in this browser and isn’t synced anywhere. It evaluates “this is the certificate I decided to trust,” not “this certificate is legally recognized and not revoked.” Nothing less, nothing more.

When you print a signed invoice, the app can add a signature note to the printout: who signed, when, the certificate fingerprint and the SHA-256 fingerprint of the file. A paper copy can then always be matched to the electronic original.

## Signing: when your accounting software can’t

The second thing the site does that may come in handy is **signing** a finished ISDOC file. The *Sign* button sits next to the Print button.

Why would anyone want that? Two typical cases:

- You use **cloud accounting** and don’t dare entrust it with your electronic signature. That’s sensible caution, by the way: the private key is your signature and there’s no reason to store it anywhere else.
- Your accounting software **can’t sign ISDOC at all**. It generates the invoice but doesn’t add a signature.

In both cases you download the finished ISDOC, sign it here and send it to your customer. The key stays with you: the app stores it in the browser as a non-exportable key and never sends it anywhere. A practical note: the certificate is added from PEM files (the certificate and an unencrypted private key), so for this use a **separate certificate dedicated to invoicing** rather than the personal one you use for other things too.

The signature is added to the file as a standard XMLDSig, so other tools can verify it as well. The app won’t sign an already signed document a second time, because a second signature would invalidate the first.

## Why this makes sense right now

A signature says nothing about whether an invoice is **truthful**. You can sign nonsense. But it does tell you two things that matter: that nobody has **changed the content after signing**, and that it was signed by the **holder of a specific key**. Exactly what AI can fake in an image or a PDF, it can’t fake in a signed XML, because it doesn’t have the key.

In a time when AI can convincingly turn anything into anything else within moments, an electronically signed invoice is a pretty good call. It’s not a new technology. It’s a technology that has been around for years, and combined with ISDOC you can use it today, for free, and without any special program.

A signature does have one weakness worth knowing about: it only protects the person who **actually checks it**. A signed invoice whose signature nobody verifies is useless. And an unsigned invoice is no different from a forgery. So until your accounting software checks signatures itself, the good old rule applies: **if a supplier tells you by e-mail that their account number has changed, verify it through another channel before paying**, for instance by calling the supplier yourself on a number you already know. What matters is that you initiate the call, not the person who wrote to you. The signature does make this check cheaper and simpler, though: instead of “it looks fine,” you get an unambiguous answer on whether the document matches.

## Try it

If you work with ISDOC files, take a look at **[isdoc.80.cz](https://isdoc.80.cz)**. You’ll find sample invoices there (signed, unsigned and altered after signing), so you can try everything without uploading anything. The source code is on [GitHub](https://github.com/heptau/isdoc) under the MIT license, so ideas, bug reports and additional invoice layouts are welcome.

And if you don’t use ISDOC, maybe it’s time to think about whether you can remove “a PDF as proof” from your invoicing.
