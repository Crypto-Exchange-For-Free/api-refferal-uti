import { toLower, toNumber, toUpper } from 'lodash';
import { Distribution } from '../database/referral_production/entities/Distribution';
import { Currencies } from '../database/peatio_production/entities/Currencies';
import { plus, enableBoundaryChecking, times } from 'number-precision';
import { formatDistance } from 'date-fns';
import { Connections } from '../database/referral_production/entities/Connections';

enableBoundaryChecking(false);

export const getCurrencyDistributuionStatistics = (
  distributions: Distribution[],
  currencies: Currencies[]
) => {
  const currencyDistributeData = [];

  distributions.forEach((distribution) => {
    const currency = toLower(distribution.tradeCurrency);
    const amount = toNumber(distribution.tradeValue);
    const currencyIndex = currencyDistributeData.findIndex(
      (data) =>
        data.currency === currency && data.status === distribution.status
    );

    if (currencyIndex === -1) {
      currencyDistributeData.push({
        currency,
        amount,
        status: distribution.status,
      });
    } else {
      currencyDistributeData[currencyIndex].amount = plus(
        currencyDistributeData[currencyIndex].amount,
        amount
      );
    }
  });

  return currencyDistributeData.map((data) => {
    const currency = currencies.find(
      (currency) => currency.id === data.currency
    );

    return {
      currency_id: data.currency,
      currency_url: currency.iconUrl,
      amount: data.amount,
      status: data.status,
    };
  });
};

export const getDistributionHistory = (
  distributions: Distribution[],
  connections: Connections[],
  currencies: Currencies[]
) => {
  return distributions.map((distribution) => {
    const connection = connections.find(
      (connection) => connection.connectionId === distribution.connectionId
    );

    return {
      id: distribution.id,
      main_uid: connection.mainUid,
      referral_uid: connection.referralUid,
      reward_balance: `${getRewardBalance(
        toNumber(distribution.tradeValue),
        toNumber(distribution.commissionRate)
      )} ${toUpper(distribution.tradeCurrency)}`,
      currency_id: toLower(distribution.tradeCurrency),
      currency_url: currencies.find(
        (currency) =>
          toLower(currency.id) === toLower(distribution.tradeCurrency)
      ).iconUrl,
      status: distribution.status,
      created_at: distribution.createdAt,
      created_distance: formatDistance(
        new Date(distribution.createdAt),
        new Date(),
        { addSuffix: true }
      ),
    };
  });
};

export const getRewardBalance = (
  tradeValue: number,
  commissionRate: number
) => {
  return times(toNumber(tradeValue), toNumber(commissionRate));
};
