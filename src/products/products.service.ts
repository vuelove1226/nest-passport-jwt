import { Injectable } from '@nestjs/common';
// import { PrismaService } from '../prisma/prisma.service';
import { Product } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(data: Omit<Product, 'id'>): Promise<Product> {
    return this.prisma.product.create({ data });
  }

  async findAll(userId: number, page = 1, limit = 10, search: string) {
    const skip = (page - 1) * limit;
    console.log({ search, page, limit, userId });
    return this.prisma.product.findMany({
      where: {
        userId,
        ...(search && {
          OR: [
            {
              title: {
                contains: search,
                mode: 'insensitive',
              },
            },
            {
              description: {
                contains: search,
                mode: 'insensitive',
              },
            },
          ],
        }),
      },
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number, userId: number): Promise<Product | null> {
    return this.prisma.product.findFirst({ where: { id, userId } });
  }

  async update(
    id: number,
    data: Partial<Product>,
    userId: number,
  ): Promise<Product | null> {
    return this.prisma.product
      .updateMany({
        where: { id, userId },
        data,
      })
      .then((result) =>
        result.count ? this.prisma.product.findUnique({ where: { id } }) : null,
      );
  }

  async remove(id: number, userId: number): Promise<Product | null> {
    return this.prisma.product
      .deleteMany({
        where: { id, userId },
      })
      .then((result) =>
        result.count ? this.prisma.product.findUnique({ where: { id } }) : null,
      );
  }
}
