# Agenti notturni (cloud scheduled tasks su claude.ai/code/routines)

1. **Sviluppo** — ogni giorno 04:00 Europe/Madrid (`CRON_TZ=Europe/Madrid 0 4 * * *`), prompt in `sviluppo.txt`.
2. **Controllo** — ogni giorno 05:30 Europe/Madrid (`CRON_TZ=Europe/Madrid 30 5 * * *`), prompt in `controllo.txt`: verifica il lavoro della notte e annulla il commit se rompe qualcosa.

Repo: https://github.com/vincenzodema/scadenze · modello claude-sonnet-5-5 · ambiente Default.
