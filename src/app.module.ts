import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_PIPE } from '@nestjs/core'
import { ScheduleModule } from '@nestjs/schedule'

import { AppController } from 'src/app.controller.js'
import { AppService } from 'src/app.service.js'
import { BackupDBCronjob } from 'src/cronjobs/backup-db.cronjob.js'
import { CleanupRefreshTokensCronjob } from 'src/cronjobs/cleanup-refresh-tokens.cronjob.js'
import { CleanupUploadsCronjob } from 'src/cronjobs/cleanup-uploads.cronjob.js'
import { AnalyticsModule } from 'src/routes/analytics/analytics.module.js'
import { AuthModule } from 'src/routes/auth/auth.module.js'
import { BannerModule } from 'src/routes/banner/banner.module.js'
import { ContactModule } from 'src/routes/contact/contact.module.js'
import { MediaModule } from 'src/routes/media/media.module.js'
import { PostCategoryModule } from 'src/routes/post-category/post-category.module.js'
import { PostModule } from 'src/routes/post/post.module.js'
import { ProductCategoryModule } from 'src/routes/product-category/product-category.module.js'
import { ProductModule } from 'src/routes/product/product.module.js'
import { SiteSettingModule } from 'src/routes/site-setting/site-setting.module.js'
import { UserModule } from 'src/routes/user/user.module.js'
import CustomZodValidationPipe from 'src/shared/pipes/custom-zod-validation.pipe.js'
import { SharedModule } from 'src/shared/shared.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    SharedModule,
    AuthModule,
    MediaModule,
    BannerModule,
    ContactModule,
    ProductCategoryModule,
    PostCategoryModule,
    ProductModule,
    PostModule,
    UserModule,
    AnalyticsModule,
    SiteSettingModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    BackupDBCronjob,
    CleanupRefreshTokensCronjob,
    CleanupUploadsCronjob,
    {
      provide: APP_PIPE,
      useClass: CustomZodValidationPipe,
    },
  ],
})
export class AppModule {}
