import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiConflictResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../auth/decorators/admin-only.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { CategoriesService } from './categories.service';
import {
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/category.dto';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Public()
  @Get()
  findAllCategories(): Promise<CategoryDto[]> {
    return this.categoriesService.findAllCategories();
  }

  @AdminOnly()
  @Post()
  @ApiConflictResponse({ description: 'Já existe uma categoria com o nome.' })
  createCategory(@Body() dto: CreateCategoryDto): Promise<CategoryDto> {
    return this.categoriesService.createCategory(dto);
  }

  @AdminOnly()
  @Patch(':id')
  @ApiConflictResponse({ description: 'Já existe uma categoria com o nome.' })
  updateCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
  ): Promise<CategoryDto> {
    return this.categoriesService.updateCategory(id, dto);
  }

  @AdminOnly()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiConflictResponse({ description: 'A categoria tem tópicos.' })
  removeCategory(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.categoriesService.removeCategory(id);
  }
}
