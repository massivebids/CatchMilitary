import { createApp } from './app';
import { env } from './config/env';

const app = createApp();

app.listen(env.port, () => {
  console.log(
    `[CatchMilitary API] Listening on http://localhost:${env.port} (env=${env.nodeEnv}, mode=demonstration-data)`
  );
});
