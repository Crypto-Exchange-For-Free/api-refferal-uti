import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Connections } from 'src/shared/database/referral_production/entities/Connections';
import { Repository } from 'typeorm';

@Injectable()
export class ReferralConnectionsService {
  constructor(
    @InjectRepository(Connections, 'referralConnection')
    private readonly referralConnectionsRepository: Repository<Connections>
  ) {}

  getAllConnections() {
    return this.referralConnectionsRepository.find();
  }

  async getReferralConnections(uid: string) {
    const referralConnections = await this.referralConnectionsRepository.find({
      where: {
        mainUid: uid,
      },
      order: {
        referralDate: 'DESC',
      },
    });

    return referralConnections;
  }

  scanReferralsFromDate(fromDate: Date | string) {
    return this.referralConnectionsRepository
      .createQueryBuilder('connections')
      .where('connections.createdAt >= :fromDate', { fromDate })
      .getMany();
  }

  totalReferrals() {
    return this.referralConnectionsRepository.count();
  }
}
