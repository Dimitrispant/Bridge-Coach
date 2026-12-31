# Bridge coach for the Raspberry Pi AI server

A contract bridge trainer from complete beginner to advanced. It runs in one Docker container next to your existing stack and uses your own local models. Nothing is sent to a cloud service.

| Part | Runs on | Does |
|---|---|---|
| Bidding system, card players and solver | Your browser (phone or computer) | Partner, opponents, hints, warnings, hand review |
| `gemma3:4b`, Ollama on port 11434 | The Pi's processor | The coach that answers your questions |
| AI HAT model, `hailo-ollama` on port 8000 | AI HAT+ 2 | A short comment from partner after each hand |
| This container on port 8091 | The Pi | Serves the app, saves progress, passes questions to the models |

## Install

1. Copy the zip file to the Pi 5 from your computer (use your own user name and the Pi's address):

   ```bash
   scp bridge-coach.zip YOUR_USER@PI5_IP:~
   ```

2. On the Pi:

   ```bash
   unzip bridge-coach.zip
   cd bridge-coach
   docker compose up -d --build
   ```

3. Open `http://PI5_IP:8091`. Your plan starts at **Complete beginner**.

Check both models at `http://PI5_IP:8091/api/status`. Each should say `"ok":true`.

## The bidding systems

Choose one under **My plan** or **Play**. Practice, lessons, partner and opponents all follow your choice, and each hand remembers the system it was played with.

- **Standard American (generic)**, the default: 5-card majors, 1NT opening with 15 to 17 points, weak two bids, strong 2 clubs, Stayman, transfers, Jacoby 2NT, Blackwood, takeout and negative doubles.
- **Greek federation (ΕΟΜ yellow card)**, based on the «Κίτρινη Κάρτα Συμβάσεων» in the federation's 2024 yearbook. The same foundation, with these differences:

| Bid | Meaning in the Greek option |
|---|---|
| 1NT opening | 15 to 17, may include a 5-card major |
| 1♥/1♠ then 2♣/2♦ | 10 points or more |
| 1♥/1♠ then 2NT | Balanced, 13 to 15, forcing to game |
| 1♥/1♠ then 3NT | 12 to 15 with 4 or more trumps, no singleton or void |
| 1♣/1♦ then 2NT / 3NT | Balanced, 13 to 15 / 16 to 18 |
| 1NT then 2♠ | Relay to 3♣, to stop in a long minor |
| 1NT then 3♣/3♦ | 6-card suit, invites 3NT |
| 1NT or 2NT then 4♣ | Gerber, asks for aces |
| Weak two then 2NT | Asks opener to describe the hand |
| 2♣ then a suit / 2NT | Positive: 5+ cards and 8+ points / balanced 8 to 10 |
| Their suit, or 2NT, as an overcall | Two-suited hands, at least 5-5 |

The card leaves some points open or was unclear, such as the Blackwood answers, 2NT after 1NT and the exact invitational hands. There the Greek option uses the Standard American meaning. Not included from the card: 1NT then 3♥/3♠ as a slam try, the gambling 3NT opening, king-asking bids, cue bids by the overcaller's partner and SOS redoubles. The federation's PDF is the authority: check it, or ask your teacher, before you play at a club.

This is a teaching system written for this app. It handles everyday hands well, but an expert would disagree with some bids in rare or very competitive auctions.

## If a model is not available

Lessons, practice and play work without any model. If one model server fails, the app tries the other one.

- **"cannot connect"**: check the services with `systemctl status hailo-ollama ollama`.
- **"none of … is installed"**: list your models with `curl http://localhost:8000/api/tags` and `curl http://localhost:11434/api/tags`. Then copy `.env.example` to `.env`, put the exact name in `HAT_MODELS` or `CPU_MODELS`, and run `docker compose up -d`.

## Optional: connect it to the rest of your stack

- **Uptime Kuma**: HTTP(s) monitor, `http://PI5_IP:8091/healthz`
- **n8n**: an HTTP Request node on `http://host.docker.internal:8091/api/summary` returns your stage, next task, hands played and score.

## Everyday commands (in this folder)

```bash
docker compose logs -f                                              # what it is doing
docker compose up -d --build                                        # update after replacing files
docker compose cp bridge:/data/progress.json ./progress-backup.json # back up your progress
docker compose down                                                 # stop; progress is kept
```

## Good to know

- There is no login, and one shared progress file. Keep it on your home network or Tailscale; do not open port 8091 on your router.
- The double dummy solver is by Bo Haglund and Soren Hein, used through the `bridge-dds` package under Apache 2.0: `public/DDS-LICENSE.txt`. The Jost font is under the SIL Open Font License.
