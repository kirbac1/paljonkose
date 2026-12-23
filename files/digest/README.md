# Päivän rahat: news, database and letter

| Address | What |
|---|---|
| `/uutiset/` | short stories, filtered by topic and area |
| `/uutiset/:id/` | one story: comparisons, vote, sharing. `kuva.png` is a tall image for social media |
| `/tietokanta/` | search over public spending, with CSV and JSON download |
| `/suomi/` | the economy since 2005, from Eurostat, refreshed once a day by itself |
| `/tilastot/` | the database at a glance |
| `/tilaa/`, `/tietosuoja/` | sign-up and privacy notice |
| `/hallinta/` | the editor: check, edit, publish. Sign in with a user name, `ADMIN_PASSWORD` and a one-time code; the session lasts 8 hours |

Nothing is published without the editor pressing **Julkaise**.

## The agents

    collector (code + small model)   agent.mjs         feeds -> tips and drafts
    researcher (large model + web)   tutkija.mjs       new spending, and what others paid
    checker (code only)              tarkistus.mjs     opens the source page, looks for the amount
    analyst (large model)            analyytikko.mjs   what else the money could do; code does the sums
    editor (you)                     /hallinta/        nothing goes out before you press Julkaise

`putki.mjs` runs them in order. The researcher only searches and opens the official sites in `topics.mjs`.
It reads web pages, not PDF files, and only euro amounts.

## Settings (`files/.env` on the server), each on its own line

    ADMIN_PASSWORD=            # at least 12 characters, otherwise /hallinta/ does not exist

    ANTHROPIC_API_KEY=         # without it the feeds only give tips
    AGENT_MONTHLY_USD=10       # the agents stop here. An estimate from list prices
    # AGENT_DAILY_DRAFTS=20  AGENT_DAILY_SEARCHES=1  AGENT_DAILY_COMPARISONS=3  AGENT_DAILY_ANALYSES=10
    # DIGEST_MODEL=claude-haiku-5-5   ANALYST_MODEL=claude-sonnet-5-6

    BREVO_API_KEY=             # transactional email API, or use SMTP below instead
    SMTP_HOST=smtp-relay.brevo.com
    SMTP_PORT=587
    SMTP_USER=                 # the SMTP login shown in Brevo
    SMTP_PASS=                 # an SMTP key, not an API key
    MAIL_FROM="Päivän rahat <uutiset@paljonkose.fi>"
    CONTACT_EMAIL=             # shown in the privacy notice; sign-up stays closed without it
    # ADMIN_EMAIL=             # gets a note about each new reader and admin setup. Default CONTACT_EMAIL
    MAIL_DAILY_LIMIT=300       # Brevo's free plan. Readers who do not fit get theirs the next day
    # DATA_DIR=                # default ~/paljonkose-data, outside the web root. Back this up.

**Anthropic key:** make a workspace of its own in the Console, set its monthly spend limit, and create the key there.
The default workspace cannot have a limit. That limit is the hard stop; the one above is the first brake.

**Brevo:** verify paljonkose.fi as a sending domain and add the DNS records it shows (DKIM, DMARC), or letters go to spam.
Turn off open and click tracking: the privacy notice says letters are not tracked.

Then restart the app and run

    node digest-check.mjs                 # checks everything, costs nothing
    node digest-check.mjs oma@osoite.fi   # also sends one test message

Needs Node 22.13 or newer. On an older one the calculator still works and these pages are off.

## Scheduled tasks (Plesk > Scheduled Tasks)

    0 6,11,16 * * *   cd ~/httpdocs/files && ~/.nodenv/versions/22/bin/node digest-collect.mjs
    0 7 * * *         cd ~/httpdocs/files && ~/.nodenv/versions/22/bin/node digest-send.mjs

## Where the data is

`~/paljonkose-data`, outside the releases, so a deploy never touches it: `paljonkose.db`, `stats.json` and
`varmuuskopiot/` (one copy a day, 14 kept, made by `digest-collect.mjs`). The copies are on the same server:
add the folder to Plesk's own backup, sent somewhere else, in case the server is lost.
Database file permissions are owner-only.

## Adding a lot of data

`node db-import.mjs` loads an open-data CSV, added up per supplier and year. See the top of the file.
Leave out private persons: purchase data can contain sole traders' names.

## Feeds

`feeds.json`. Yle's terms allow linking but not copying or modifying, so its items are tips for the editor only (`vainVinkki`).

## Custom newsletters

### Signing in

The first sign-in with `ADMIN_PASSWORD` opens a setup page: scan the QR code with an authenticator app and pick a user name. After that every sign-in needs all three. Lost the phone, or suspect the password? Change `ADMIN_PASSWORD` in `files/.env` and restart: every session ends and the setup starts again.

In /hallinta/uutiskirjeet/ save a draft with a topic and area, check the two previews and send a test to your own address. The preview and test omit subscriber links. Each edit saves a new copy. Review the recipient count and tick the confirmation box before sending now or scheduling in Helsinki time. The queue snapshots confirmed readers and checks their preferences again before sending. Cancellation stops pending recipients only.

The app checks SQLite at startup and every 30 seconds. The production availability workflow also wakes idle Passenger processes approximately every 15 minutes. A scheduled time is the earliest send time. An idle server, the daily allowance or a previous newsletter can delay a send. The daily digest and custom letters share a one-per-reader limit by Helsinki calendar day. Test messages count against the provider quota.

History records provider acceptance, skips, failures and uncertain attempts. It cannot confirm inbox delivery or opens. Check the provider before resending an uncertain attempt. Never resend the whole audience just to retry one failed address.

## Analytics and operations

/hallinta/analytiikka/ uses counts by Helsinki calendar day for up to 90 days. The browser reports only a fixed event name and screen class after opt-in. The browser remembers consent locally and a list of groups in session storage. The group counts are tab-based, can overlap and do not measure unique people. Infrastructure totals include automated requests reaching the app. Check the Production availability workflow for outages upstream of Express.
