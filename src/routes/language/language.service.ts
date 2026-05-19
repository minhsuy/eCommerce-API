import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { LanguageRepository } from './language.repo';

import {
  CreateLanguageType,
  UpdateLanguageType,
  QueryLanguageType,
} from './dto/language.dto';

@Injectable()
export class LanguageService {
  constructor(private readonly languageRepository: LanguageRepository) {}

  async create(dto: CreateLanguageType, userId: number) {
    const exist = await this.languageRepository.findById(dto.id);
    if (exist) {
      throw new ConflictException('Language already exists');
    }

    return this.languageRepository.create({
      id: dto.id.toLowerCase(),
      name: dto.name,
      createdById: userId,
    });
  }

  async findAll(query: QueryLanguageType) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const search = query.search;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.languageRepository.findMany({
        skip,
        take: limit,
        search,
      }),
      this.languageRepository.count({ search }),
    ]);

    return {
      data,
      total,
    };
  }

  async findOne(id: string) {
    const language = await this.languageRepository.findById(id);

    if (!language) {
      throw new NotFoundException('Language not found');
    }

    return language;
  }

  async update(id: string, dto: UpdateLanguageType, userId: number) {
    const exist = await this.languageRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Language not found');
    }

    return this.languageRepository.update(id, {
      name: dto.name,
      updatedById: userId,
    });
  }

  async delete(id: string, userId: number) {
    const exist = await this.languageRepository.findById(id);

    if (!exist) {
      throw new NotFoundException('Language not found');
    }

    await this.languageRepository.softDelete(id, userId);

    return {
      message: 'Deleted successfully',
    };
  }
}
