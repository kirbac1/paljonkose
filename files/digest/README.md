# Päivän rahat: news, database and letter

| Address | What |
|---|---|
| `/uutiset/` | short stories, filtered by topic and area |
| `/uutiset/:id/` | one story: comparisons, vote, sharing. `kuva.png` is a tall image for social media |
| `/tietokanta/` | search over public spending, with CSV and JSON download |
| `/tilaa/`, `/tietosuoja/` | sign-up and privacy notice |
| `/hallinta/` | the editor: check, edit, publish. Any user name, password from `ADMIN_PASSWORD` |

Nothing is published without the editor pressing **Julkaise**.

## Settings (`files/.env` on the server)

    ADMIN_PASSWORD=          # at least 12 characters, otherwise /hallinta/ does not exist
    ANTHROPIC_API_KEY=       # optional: without it the feeds only give tips, no drafts
    # DIGEST_MODEL=claude-haiku-5-5
    SMTP_HOST=  SMTP_PORT=587  SMTP_USER=  SMTP_PASS=
    MAIL_FROM="Päivän rahat <kirje@paljonkose.fi>"
    CONTACT_EMAIL=           # shown in the privacy notice; sign-up stays closed without it
    # DATA_DIR=              # default ~/paljonkose-data, outside the web root. Back this up.

Put each setting on its own line. Set SPF, DKIM and DMARC for the domain in Plesk, or the letters go to spam.
Needs Node 22.13 or newer. On an older one the calculator still works and these pages are off.

## Scheduled tasks (Plesk > Scheduled Tasks)

    0 6,11,16 * * *   cd ~/httpdocs/files && ~/.nodenv/versions/22/bin/node digest-collect.mjs
    0 7 * * *         cd ~/httpdocs/files && ~/.nodenv/versions/22/bin/node digest-send.mjs

## Adding a lot of data

`node db-import.mjs` loads an open-data CSV, added up per supplier and year. See the top of the file.
Leave out private persons: purchase data can contain sole traders' names.

## Feeds

`feeds.json`. Yle's terms allow linking but not copying or modifying, so its items are tips for the editor only (`vainVinkki`).
