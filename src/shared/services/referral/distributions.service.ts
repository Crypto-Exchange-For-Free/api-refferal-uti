import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Distribution } from 'src/shared/database/referral_production/entities/Distribution';
import { Repository } from 'typeorm';

@Injectable()
export class ReferralDistributionsService {
  constructor(
    @InjectRepository(Distribution, 'referralConnection')
    private readonly distributionRepository: Repository<Distribution>
  ) {}

  async getDistributions(uid?: string, status?: string, options?: { month: number; year: number }) {
    return this.distributionRepository
      .createQueryBuilder('distribution')
      .leftJoinAndSelect('distribution.connection', 'connection')
      .where(uid ? 'connection.mainUid = :mainUid' : '1=1', { mainUid: uid })
      .andWhere(status ? 'distribution.status = :status' : '1=1', { status })
      .andWhere(options?.month ? 'MONTH(distribution.createdAt) = :month' : '1=1', {
        month: options.month,
      })
      .andWhere(options?.year ? 'YEAR(distribution.createdAt) = :year' : '1=1', {
        year: options.year,
      })
      .orderBy('distribution.tradeId', 'DESC')
      .getMany();
  }

  getDistributionsInCurrentMonth() {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return this.distributionRepository
      .createQueryBuilder('distribution')
      .where('distribution.createdAt >= :start', { start })
      .andWhere('distribution.createdAt <= :end', { end })
      .orderBy('distribution.tradeId', 'DESC')
      .getMany();
  }
}
