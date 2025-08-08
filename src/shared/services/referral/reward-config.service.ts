import { InjectRedis } from '@liaoliaots/nestjs-redis';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import Redis from 'ioredis';
import { RewardConfig } from 'src/shared/database/referral_production/entities/RewardConfig';
import { getTTL } from 'src/shared/utils/getTTL';
import { Repository } from 'typeorm';

@Injectable()
export class RewardConfigService {
  constructor(
    @InjectRedis() private readonly redis: Redis,
    @InjectRepository(RewardConfig, 'referralConnection')
    private readonly rewardConfigRepository: Repository<RewardConfig>
  ) {}

  async getRewardConfigs(props: { useCache: boolean } = { useCache: false }) {
    const cacheKey = 'referral-reward-configs';

    if (props?.useCache) {
      const cached = await this.redis.get(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }
    }

    const result = await this.rewardConfigRepository.find();

    await this.redis.set(cacheKey, JSON.stringify(result), 'EX', getTTL(0.5));

    return result;
  }

  async createReward(id: number, amount: number, currencyId: string) {
    const rewardConfig = new RewardConfig();
    rewardConfig.id = id;
    rewardConfig.rewardAmount = amount;
    rewardConfig.currencyId = currencyId;

    const errors = await validate(rewardConfig);

    if (errors.length > 0) {
      throw new Error('Fail create reward');
    }

    return await this.rewardConfigRepository.save(rewardConfig);
  }

  deleteReward(id: number) {
    return this.rewardConfigRepository.delete({ id });
  }
}
