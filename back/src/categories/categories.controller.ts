import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiConflictResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { StaffOnly } from '../auth/decorators/staff-only.decorator';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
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

  @StaffOnly()
  @Post()
  @ApiConflictResponse({ description: 'Já existe uma categoria com o nome.' })
  createCategory(@Body() dto: CreateCategoryDto): Promise<CategoryDto> {
    return this.categoriesService.createCategory(dto);
  }

  @StaffOnly()
  @Patch(':id')
  @ApiConflictResponse({ description: 'Já existe uma categoria com o nome.' })
  updateCategory(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateCategoryDto,
  ): Promise<CategoryDto> {
    return this.categoriesService.updateCategory(id, dto);
  }

  @StaffOnly()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiConflictResponse({ description: 'A categoria tem tópicos.' })
  removeCategory(@Param('id', ParseIdPipe) id: number): Promise<void> {
    return this.categoriesService.removeCategory(id);
  }
}
