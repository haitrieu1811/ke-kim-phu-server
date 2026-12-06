import { createZodDto } from 'nestjs-zod'

import {
  BannerParamsSchema,
  BannerSchema,
  CreateBannerBodySchema,
  DeleteBannerResSchema,
  GetBannersQuerySchema,
  GetBannersResSchema,
  UpdateBannerBodySchema,
} from 'src/routes/banner/banner.schema.js'

export class GetBannersQueryDto extends createZodDto(GetBannersQuerySchema) {}
export class BannerParamsDto extends createZodDto(BannerParamsSchema) {}
export class CreateBannerBodyDto extends createZodDto(CreateBannerBodySchema) {}
export class UpdateBannerBodyDto extends createZodDto(UpdateBannerBodySchema) {}
export class BannerResDto extends createZodDto(BannerSchema) {}
export class GetBannersResDto extends createZodDto(GetBannersResSchema) {}
export class DeleteBannerResDto extends createZodDto(DeleteBannerResSchema) {}
