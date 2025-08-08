import {
  CacheModule,
  Logger,
  MiddlewareConsumer,
  Module,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Accounts } from './shared/database/peatio_production/entities/Accounts';
import { Members } from './shared/database/peatio_production/entities/Members';
import { Currencies } from './shared/database/peatio_production/entities/Currencies';
import { Users } from './shared/database/barong_production/entities/Users';
import { UserAuthMiddleware } from './shared/middlewares/user-auth.middleware';
import { Blockchains } from './shared/database/peatio_production/entities/Blockchains';
import { Withdraws } from './shared/database/peatio_production/entities/Withdraws';
import { Deposits } from './shared/database/peatio_production/entities/Deposits';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import * as path from 'path';
import {
  I18nModule,
  AcceptLanguageResolver,
  QueryResolver,
  HeaderResolver,
} from 'nestjs-i18n';
import { RedisModule, RedisModuleOptions } from '@liaoliaots/nestjs-redis';

import { UserModule } from './modules/user/user.module';
import { Connections } from './shared/database/referral_production/entities/Connections';
import { Distribution } from './shared/database/referral_production/entities/Distribution';
import { RewardHistory } from './shared/database/referral_production/entities/RewardHistory';
import { AdminModule } from './modules/admin/admin.module';
import { Config } from './shared/database/referral_production/entities/Config';
import { RewardConfig } from './shared/database/referral_production/entities/RewardConfig';
import { PublicModule } from './modules/public/public.module';
import { TrashDistribution } from './shared/database/referral_production/entities/TrashDistribution';

const defaultTypeOrmConfig = {
  synchronize: false,
  autoLoadEntities: true,
};

@Module({
  imports: [
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.join(__dirname, '/i18n/'),
        watch: true,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        AcceptLanguageResolver,
        new HeaderResolver(['x-lang']),
      ],
    }),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 50,
    }]),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CacheModule.register({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      database: 'barong_production',
      name: 'barongConnection',
      entities: [Users],
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      ...defaultTypeOrmConfig,
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      database: 'peatio_production',
      name: 'peatioConnection',
      entities: [
        Members,
        Accounts,
        Currencies,
        Blockchains,
        Withdraws,
        Deposits,
      ],
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      ...defaultTypeOrmConfig,
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      database: 'referral_production',
      name: 'referralConnection',
      entities: [Config, Connections, Distribution, RewardHistory, RewardConfig, TrashDistribution],
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 3306,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASS,
      ...defaultTypeOrmConfig,
    }),
    RedisModule.forRoot({
      config: {
        url: process.env.REDIS_URL,
        lazyConnect: true,
        keepAlive: 1000,
      },
    }),
    PublicModule,
    UserModule,
    AdminModule,
  ],
  controllers: [],
  providers: [
    // TotpService,
    Logger,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(UserAuthMiddleware).forRoutes({
      path: 'user/*',
      method: RequestMethod.GET,
    });
    consumer.apply(UserAuthMiddleware).forRoutes({
      path: 'user/*',
      method: RequestMethod.POST,
    });
  }
}
