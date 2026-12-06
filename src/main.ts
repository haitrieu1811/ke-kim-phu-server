import { NestFactory } from '@nestjs/core'

import { AppModule } from 'src/app.module.js'
import ENV_CONFIG from 'src/shared/config.js'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  await app.listen(ENV_CONFIG.PORT ?? 4000)
}
await bootstrap()
