import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import { RewardConfig } from 'src/shared/database/referral_production/entities/RewardConfig';
import { RewardHistory } from 'src/shared/database/referral_production/entities/RewardHistory';
import { Repository } from 'typeorm';

@Injectable()
export class RewardHistoryService {
  constructor(
    @InjectRepository(RewardHistory, 'referralConnection')
    private readonly rewardHistoryRepository: Repository<RewardHistory>
  ) {}

  async getRewardHistories(uid: string) {
    return this.rewardHistoryRepository.find({ where: { uid }, order: { createdAt: 'DESC' } });
  }
}
