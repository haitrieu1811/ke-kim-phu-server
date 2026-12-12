import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import type { Request } from 'express'
import { ZodSerializerDto } from 'nestjs-zod'

import {
  CreatePostBodyDto,
  DeletePostResDto,
  GetPostsQueryDto,
  GetPostsResDto,
  PostParamsDto,
  PostResDto,
  UpdatePostBodyDto,
} from 'src/routes/post/post.dto.js'
import { PostService } from 'src/routes/post/post.service.js'
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from 'src/shared/guards/access-token.guard.js'

@Controller('posts')
export class PostController {
  constructor(private readonly postService: PostService) {}

  private getOrigin(req: Request) {
    const protocol = req.get('x-forwarded-proto') || req.protocol
    const host = req.get('x-forwarded-host') || req.get('host')
    return `${protocol}://${host}`
  }

  private resolveUrl(url: string | null, origin: string) {
    if (!url) return url
    const idx = url.indexOf('/media/static/')
    return idx !== -1 ? `${origin}${url.slice(idx)}` : url
  }

  private mapPost<T extends { thumbnail: string | null }>(
    post: T,
    origin: string,
  ): T {
    return {
      ...post,
      thumbnail: this.resolveUrl(post.thumbnail, origin),
    }
  }

  @Get()
  @ZodSerializerDto(GetPostsResDto)
  async list(@Query() query: GetPostsQueryDto, @Req() req: Request) {
    const result = await this.postService.list(query)
    const origin = this.getOrigin(req)
    return {
      ...result,
      data: result.data.map((item) => this.mapPost(item, origin)),
    }
  }

  @Get('slug/:slug')
  @ZodSerializerDto(PostResDto)
  async findBySlug(@Param('slug') slug: string, @Req() req: Request) {
    const post = await this.postService.findBySlug(slug)
    return this.mapPost(post, this.getOrigin(req))
  }

  @Get(':id')
  @ZodSerializerDto(PostResDto)
  async findById(@Param() params: PostParamsDto, @Req() req: Request) {
    const post = await this.postService.findById(params.id)
    return this.mapPost(post, this.getOrigin(req))
  }

  @Post()
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(PostResDto)
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() body: CreatePostBodyDto,
  ) {
    const post = await this.postService.create(req.user.userId, body)
    return this.mapPost(post, this.getOrigin(req))
  }

  @Put(':id')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(PostResDto)
  async update(
    @Param() params: PostParamsDto,
    @Body() body: UpdatePostBodyDto,
    @Req() req: Request,
  ) {
    const post = await this.postService.update(params.id, body)
    return this.mapPost(post, this.getOrigin(req))
  }

  @Delete(':id')
  @UseGuards(AccessTokenGuard)
  @ZodSerializerDto(DeletePostResDto)
  delete(@Param() params: PostParamsDto) {
    return this.postService.delete(params.id)
  }
}
