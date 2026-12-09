import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'

import {
  CreatePostCategoryBodyDto,
  DeletePostCategoryResDto,
  GetPostCategoriesQueryDto,
  GetPostCategoriesResDto,
  PostCategoryParamsDto,
  PostCategoryResDto,
  UpdatePostCategoryBodyDto,
} from 'src/routes/post-category/post-category.dto.js'
import { PostCategoryService } from 'src/routes/post-category/post-category.service.js'
import { AccessTokenGuard } from 'src/shared/guards/access-token.guard.js'

@Controller('post-categories')
export class PostCategoryController {
  constructor(private readonly postCategoryService: PostCategoryService) {}

  @Get()
  @ZodSerializerDto(GetPostCategoriesResDto)
  list(@Query() query: GetPostCategoriesQueryDto) {
    return this.postCategoryService.list(query)
  }

  @Get(':id')
  @ZodSerializerDto(PostCategoryResDto)
  findById(@Param() params: PostCategoryParamsDto) {
    return this.postCategoryService.findById(params.id)
  }

  @Post()
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(PostCategoryResDto)
  create(@Body() body: CreatePostCategoryBodyDto) {
    return this.postCategoryService.create(body)
  }

  @Put(':id')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(PostCategoryResDto)
  update(
    @Param() params: PostCategoryParamsDto,
    @Body() body: UpdatePostCategoryBodyDto,
  ) {
    return this.postCategoryService.update(params.id, body)
  }

  @Delete(':id')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(DeletePostCategoryResDto)
  delete(@Param() params: PostCategoryParamsDto) {
    return this.postCategoryService.delete(params.id)
  }
}
