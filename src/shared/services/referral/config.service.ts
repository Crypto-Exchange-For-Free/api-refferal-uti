import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Config } from 'src/shared/database/referral_production/entities/Config';
import { Repository } from 'typeorm';

const COMMISSION_CONFIG_KEY = 'commission-config-key';

@Injectable()
export class ReferralConfigService {
  constructor(
    @InjectRepository(Config, 'referralConnection')
    private readonly referralConfigRepository: Repository<Config>
  ) {}

  async getConfig() {
    return this.referralConfigRepository.findOne({
      where: {
        id: COMMISSION_CONFIG_KEY,
      },
    });
  }

  async updateConfig({ commissionRate }) {
    return this.referralConfigRepository.update(
      { id: COMMISSION_CONFIG_KEY },
      { commissionRate }
    );
  }
}
