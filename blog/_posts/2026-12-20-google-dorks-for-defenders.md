---
title: "Google Dorks for Defenders: Search Your Own Domain Before Someone Else Does"
description: "What Google dorking is, which operators still work in 2026, and a short monthly routine for finding your own exposed files, logins and keys."
date: 2026-12-20 08:00:00 -0600
tags: [security, osint, defense]
---

Most exposures I have cleaned up over the years were not clever attacks. They were a spreadsheet in the wrong folder, a staging site nobody shut down, or a backup file sitting in a web directory. No one broke in. The file was simply public, and a search engine had already indexed it.

That is the whole idea behind Google dorking: a search query that uses advanced operators to narrow results to one site, one file type or one exact phrase. It breaks into nothing. It only surfaces what is already out there. Attackers use it as free reconnaissance that never touches your systems. MITRE ATT&CK even tracks it as its own technique (T1593.002, Search Engines). You cannot block it. What you can do is run the same searches against your own domains first.

Brandefense recently published a thorough guide on this, [Google Dorks 101](https://brandefense.io/knowledge-hub/guides/google-dorking-101/), and it is the best current reference I have seen. Below is my condensed take on it, focused on what a small team can actually run and act on.

## A little history

Johnny Long popularized the technique around 2000 and started cataloguing the queries that became the Google Hacking Database. His word for it, "Googledork," was aimed at the people who left things exposed, not at Google. He handed the database to OffSec in 2010, and it now lives inside the Exploit Database. The point still holds: the fault is almost always a misconfiguration on our side.

## Which operators still work

Old cheat sheets are full of operators that no longer do anything. Google's own documentation now lists only a short set:

- `"exact phrase"`: match a phrase exactly
- `site:`: limit results to a domain, subdomain or URL prefix
- `-` (minus): exclude a term, or a host such as `-site:www.example.com`
- `filetype:`: limit results to one file type
- `before:` and `after:`: limit results by last-updated date

Operators like `intitle:`, `inurl:` and `intext:` still show up in the OWASP testing guide and often work, but Google does not document them. Before you rely on one, compare it against the same query without it. If the filtered list is shorter and every result actually matches, it worked that day.

Drop `cache:` and `related:` entirely. Google retired `related:` in 2023 and `cache:` in 2024. For an old copy of a page, use the Wayback Machine instead.

Three syntax habits save time:

1. No space after the colon. `site:example.com` works; `site: example.com` does not.
2. Group alternatives with parentheses and `OR` in capitals, e.g. `(filetype:sql OR filetype:bak)`. If a combined query looks off on Google, split it into one query per file type.
3. Treat every result list as a sample, not an inventory. Google itself says `site:` results are not exhaustive.

## Build a dork one step at a time

Start broad and narrow down, so you can see what each piece removes.

1. This shows what is indexed for the domain and its subdomains:

   ```text
   site:example.com
   ```

2. This hides the main site so test, staging and old portals stand out:

   ```text
   site:example.com -site:www.example.com
   ```

3. Add `filetype:pdf` to keep only PDFs on those hosts:

   ```text
   site:example.com -site:www.example.com filetype:pdf
   ```

4. Add `"confidential"` to keep the ones carrying your own marker word:

   ```text
   site:example.com -site:www.example.com filetype:pdf "confidential"
   ```

5. Add `after:2026-11-01` to see only what changed since your last check:

   ```text
   site:example.com -site:www.example.com filetype:pdf "confidential" after:2026-11-01
   ```

## My short list to run against your own domain

Replace `example.com` with a domain you own. Run these only against your own organization, or with written permission. Opening, downloading or logging into something on someone else's system can be illegal even when the search result is public.

**Inventory**

```text
site:example.com -site:www.example.com
site:example.com (inurl:test OR inurl:dev OR inurl:staging)
```

The first query finds hosts nobody listed. Those are shadow IT, and nobody patches them.

**Documents that should not be public**

```text
site:example.com filetype:pdf ("confidential" OR "internal use only")
site:example.com (filetype:xlsx OR filetype:csv)
"@example.com" filetype:xlsx -site:example.com
```

The last query finds staff lists sitting on other people's sites.

**Dumps, backups and logs**

```text
site:example.com (filetype:sql OR filetype:bak OR filetype:log)
site:example.com (filetype:zip OR filetype:gz)
```

**Secrets and config**

```text
site:example.com filetype:env
site:example.com "BEGIN RSA PRIVATE KEY"
site:example.com ("api_key" OR "secret_key")
```

**Login pages and admin panels**

```text
site:example.com (inurl:admin OR inurl:wp-login.php OR inurl:phpmyadmin)
site:example.com (inurl:jenkins OR inurl:grafana OR inurl:kibana)
```

**Listings and error pages**

```text
site:example.com intitle:"index of"
site:example.com ("stack trace" OR "Fatal error")
```

**You, on other sites**

```text
"example.com" (site:pastebin.com OR site:github.com OR site:trello.com)
```

An indexed login page is not a leak by itself, but it tells an attacker exactly where to try stolen passwords. Each one should need to be public, and each one should require MFA.

## Make it a routine, not a one-off

A dork only pays off when it runs on a schedule, by someone who owns the results. Monthly works for most teams, plus a run after any launch, migration or new file-sharing tool.

1. **Prepare:** list every domain you own and the marker words you use (project code names, "confidential").
2. **Search:** run the list on Google, then on Bing. Engines crawl at different times, and Bing documents a few extra operators such as `inbody:` and `ip:`.
3. **Record:** one row per hit: date, query, address, type of data, owner, action and date closed.
4. **Fix and confirm:** repeat the same query a week later to make sure it is gone.

If you were planning to script this against Google's Custom Search JSON API, check its status first. Google has closed it to new customers, and existing customers have until January 1, 2027 to move off it.

## Found something? Fix it in this order

1. **Take the file offline or put it behind a login.** It is the only step that stops new downloads.
2. **Rotate every secret it held.** Once a password, key or token has been public, treat it as burned.
3. **Check your web server logs** for earlier requests to that address, so you know whether it was taken.
4. **Then remove the search result.** Search Console's Removals tool hides a URL for about six months. It will come back unless the page is gone, password-protected or marked `noindex`.
5. **Fix the cause:** the upload setting, folder permission or deploy script that published it.

One thing I want to call out because I still see it often: **robots.txt hides nothing.** Google says plainly that it is not a way to keep a page out of results, and the file is public. Listing your sensitive paths there just hands someone a map. Use a login, or `noindex` for pages that must stay public.

## What dorking will never show you

A clean result is not a clean bill of health. Search engines only show what they have indexed. Three big categories sit outside that view:

- **Open services with no page linking to them:** a database port, a forgotten VPN gateway, a test server. A scanner will find these; a search will not.
- **Public code repositories.** MITRE tracks this separately (T1593.003). Use GitHub's own code search on your org, for example:

  ```text
  org:your-org path:*.env
  ```

- **Paste sites, Telegram channels and criminal forums**, where leaked credentials actually travel.

So treat dorking as what it is: a fast, free, manual check. It belongs in your routine next to continuous attack-surface monitoring, not in place of it.

If you want to go deeper, the full [Brandefense guide](https://brandefense.io/knowledge-hub/guides/google-dorking-101/) has a 40-query cheat sheet with what each hit means and what to do about it. Pick one domain this week, run the inventory queries, and see what comes back. You may be surprised.

*Source: [Google Dorks 101: Commands and a Cheat Sheet for Defenders](https://brandefense.io/knowledge-hub/guides/google-dorking-101/), Brandefense Research Team, updated November 2026. Further reading: [OWASP WSTG-INFO-01](https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/01-Information_Gathering/01-Conduct_Search_Engine_Discovery_Reconnaissance_for_Information_Leakage/), [MITRE ATT&CK T1593.002](https://attack.mitre.org/techniques/T1593/002/), [Google Hacking Database](https://www.exploit-db.com/google-hacking-database).*
