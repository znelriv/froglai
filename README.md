# FrogLAI

Talk to **FrogLee**, an androgynous squishy frog pin! Some of their siblings are [this guy](https://s.alicdn.com/@sc04/kf/H0b073fda20324535917c4b3ac3c6c59ef.jpg_720x720q50.jpg) and [this guy](https://www.instagram.com/clawsurprizemtl/p/C75blfNIS4x/?img_index=5), with [this guy](https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1kL89P1W77q-Otnmk0IVjrwdYQdpTVsAjBw&s) being their 2nd cousin.

![Sample Image](docs/sample.png)

_Shoutout to FrogLee's owner for giving me the idea!_

## Key Features

- Push-to-talk voice chat and responses
- Personalized conversations via long-term memory
- Account system to facilitate personalization
- "Hardcore" 汉字 practice mode (FrogLee speaks Mandarin)

## Running Instructions

As a preface, create an `.env.local` file in the root directory for the secrets.

```conf
JWT_SECRET_KEY="<value>"
GROQ_API_KEY="<value>"

# Other relevant API keys depending on the configuration...
```

### Docker

Run the build script to build and run the containers:

```bash
sh ./scripts/build.sh
```

The application will be served at `https://localhost` (`AudioWorkletNodes` require an HTTPS connection to function).

### Development

FrogLAI can be opened as a VS Code workspace. Ensure that `npm` and `uv` are installed. VS Code launch configurations are also available for both frontend and backend components.

```sh
# Run only the database containers
sh ./scripts/dev.sh
```

```sh
# Run the backend
cd backend
uv sync
uv run uvicorn backend.main:app --port 4000 --reload
```

```sh
# Run the frontend
cd frontend
npm i
npm run dev -- --port 3000
```

#### Tech Stack

- React (frontend) + FastAPI & PostgresDB (backend)
- Conversation data communicated via WebSockets
- OpenAI Whisper for speech-to-text
- Pydantic AI for LLM interfacing
- Mem0 for long-term LLM memory
- gTTS for text-to-speech

## Future Improvements

### UX

- Profile page (I couldn't get this one done in time)
  - "Describe Yourself" field to get FrogLee to know a user more
- "Forget Password" mechanism
- OAuth 2.0 sign up/in mechanisms
- Voice Activity Detection (VAD) mode
- Camera (image and/or video) input

### DX

- Tests for frontend and backend
- Docker Compose setup for development
- Cleaner and more realistic Docker setup for actual deployment procedures
- Don't expose DB port unless debugging
- Handle WebSocket errors and propagate them to clients better
