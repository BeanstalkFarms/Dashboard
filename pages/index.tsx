import React, { useState } from 'react';
import type { NextPage } from 'next'
import CallsModule, { ModuleSlot } from '../components/CallsModule';
import { BigNumber, ethers } from 'ethers';
import Sunrises from '../components/Sunrises';
import FertQueue from '../components/FertQueue';
import BeanstalkStorage from '../components/BeanstalkStorage';
import { Storage } from '../generated/Beanstalk'; 
import Page from '../components/layout/Page';
import { shortenAddress } from '../lib/utils';
import { CONVERT_PAIRS, SILO_TOKENS, UNRIPE_BEAN, UNRIPE_LP, WELL_TOKENS } from '../lib/constants';

export const localeNumber = (decimals: number, maxFractionDigits: number = 3) => 
  (v: ethers.BigNumber) => {
    const n = parseFloat(ethers.utils.formatUnits(v, decimals));
    // 1 Bean:WBTC LP token is worth so much that normal amounts of it would round to 0
    const roundsToZero = n !== 0 && Math.abs(n) < 0.5 * 10 ** -maxFractionDigits;
    return n.toLocaleString('en-us', roundsToZero ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: maxFractionDigits });
  };
export const percentNumber = (decimals: number, maxFractionDigits?: number) =>
  (v: ethers.BigNumber) => `${(parseFloat(ethers.utils.formatUnits(v, decimals))*100).toFixed(maxFractionDigits ?? 4)}%`

const COL_ITEM = "space-y-4 min-w-[300px]";

const BDV_SLOTS: ModuleSlot[] = [
  ...SILO_TOKENS.map((token): ModuleSlot => [
    token.name, "bdv", localeNumber(6, 6), [token.address, ethers.utils.parseUnits('1', token.decimals)],
    WELL_TOKENS.includes(token) ? 'BDV of 1 LP token. Reverts while the Well holds fewer than 1,000 Beans.' : undefined
  ]),
  ...SILO_TOKENS.map((token): ModuleSlot => [
    `Deposited ${token.name} BDV`, "getTotalDepositedBdv", localeNumber(6, 0), [token.address]
  ]),
  ["Total Deposited BDV", "getTotalBdv", localeNumber(6, 0)],
];

const CONVERT_SLOTS: ModuleSlot[] = [
  ...CONVERT_PAIRS.map(([from, to]): ModuleSlot => [
    `1 ${from.symbol} -> ${to.symbol}`, "getAmountOut", localeNumber(to.decimals, 6),
    [from.address, to.address, ethers.utils.parseUnits('1', from.decimals)],
    WELL_TOKENS.includes(from) ? 'Reverts while less than 1 LP token exists.' : undefined
  ]),
  ...CONVERT_PAIRS.map(([from, to]): ModuleSlot => [
    `Max: ${from.symbol} -> ${to.symbol}`, "getMaxAmountIn", localeNumber(from.decimals, 0), [from.address, to.address]
  ]),
];

const SILO_SLOTS: ModuleSlot[] = [
  ...SILO_TOKENS.map((token): ModuleSlot => [
    `${token.name} Seeds`, "tokenSettings", (value: Storage.SiloSettingsStructOutput) => {
      return localeNumber(6)(BigNumber.from(value.stalkEarnedPerSeason))
    }, [token.address]
  ]),
  ...SILO_TOKENS.map((token): ModuleSlot => [`${token.name} Stem Tip`, "stemTipForToken", undefined, [token.address]]),
  ["Average Grown Stalk/BDV", "getAverageGrownStalkPerBdv", localeNumber(4, 4)],
];

const Home: NextPage = () => {
  const [raw, setRaw] = useState(false);
  const rightHeader = (
    <>
      <label htmlFor="raw">Show raw values</label>
      <input id="raw" type="checkbox" checked={raw} onChange={() => setRaw(!raw)} />
    </>
  );
  return (
    <Page rightHeader={rightHeader}>
      <div className={COL_ITEM}>
        <CallsModule
          title="Sun"
          slots={[
            ['Paused', 'paused'],
            ['Season', 'season'],
            ['Season Time', 'seasonTime']
          ]}
          raw={raw}
        />
        <Sunrises />
        <CallsModule
          title="Owner"
          slots={[
            ['Owner', 'owner', shortenAddress],
          ]}
          raw={raw}
        />
        <BeanstalkStorage displayResult={true} />
      </div>
      <div className={COL_ITEM}>
        <CallsModule
          title="BDV"
          slots={BDV_SLOTS}
          raw={raw}
          multicall={false}
        />
        <CallsModule
          title="Convert"
          slots={CONVERT_SLOTS}
          raw={raw}
          multicall={false}
        />
      </div>
      <div className={COL_ITEM}>
        <CallsModule
          title="Silo"
          slots={SILO_SLOTS}
          raw={raw}
        />
        <CallsModule
          title="Field"
          slots={[
            ["Pods", "totalPods", localeNumber(6, 0), [0]],
            ["Soil", "totalSoil", localeNumber(6, 0), undefined],
            ["Temperature", "maxTemperature", percentNumber(9, 2), undefined],
            ["Harvested Pods", "totalHarvested", localeNumber(6, 0), [0]],
            ["Harvestable Index", "harvestableIndex", localeNumber(6, 0), [0]]
          ]}
          raw={raw}
        />
      </div>
      <div className={COL_ITEM}>
        <CallsModule
          title="Fertilizer"
          slots={[
            // Whether the Fertilizer system is being used
            ['Is Fertilizing?', 'isFertilizing', undefined, undefined, 'True if Beanstalk still owes beans to Fertilizer.'],
            // BPF indices
            ['Current BPF', 'beansPerFertilizer', localeNumber(6, 6), undefined, 'The current number of Beans paid per Fertilizer.'],
            ['End BPF', 'getEndBpf', localeNumber(6, 6), undefined, 'The BPF at which Fertilizer bought during this Season will stop receiving new Bean mints.'],
            // Amounts of Fertilizer, Beans, etc.
            ['Fertilized Beans', 'totalFertilizedBeans', localeNumber(6, 0), undefined, 'Beans paid to Fertilizer.'],
            ['Unfertilized Beans', 'totalUnfertilizedBeans', localeNumber(6, 0), undefined, 'Beans owed to Fertilizer.'],
            ['Fertilized + Unfertilized Beans', 'totalFertilizerBeans', localeNumber(6, 0), undefined, 'Fertilized Beans + Unfertilized Beans'],
            ['Active Fertilizer', 'getActiveFertilizer', localeNumber(0), undefined, 'The number of Fertilizer currently receiving Bean mints.'],
            // Recapitalization Progress
            ['Remaining Recap', 'remainingRecapitalization', localeNumber(6, 0), undefined, 'The number of USDC remaining to be raised. 1 USDC can purchase 1 FERT.'], // measured in USDC
            ['Recap Paid Percent', 'getRecapPaidPercent', percentNumber(6)],
          ]}
          raw={raw}
        />
        <CallsModule
          title="Unripe"
          slots={[
            ['Is Unripe? (BEAN)', 'isUnripe', undefined, [UNRIPE_BEAN]],
            ['Is Unripe? (BEAN:wstETH)', 'isUnripe', undefined, [UNRIPE_LP]],
            ['Total Underlying (BEAN)', 'getTotalUnderlying', localeNumber(6, 0), [UNRIPE_BEAN]],
            ['Total Underlying (BEAN:wstETH)', 'getTotalUnderlying', localeNumber(18, 0), [UNRIPE_LP]],
            ['% of Sprouts Fertilized', 'getRecapPaidPercent', percentNumber(6)],
            ["Underlying Per Unripe----------", 'isUnripe', undefined, [UNRIPE_BEAN]],
            ['Penalized Underlying per Unripe (BEAN)', 'getPenalty', localeNumber(6), [UNRIPE_BEAN]],
            ['Penalized Underlying per Unripe (BEAN:wstETH)', 'getPenalty', localeNumber(18), [UNRIPE_LP]],
            ['Underlying per Unripe (BEAN)', 'getUnderlyingPerUnripeToken', localeNumber(6), [UNRIPE_BEAN]],
            ['Underlying per Unripe (BEAN:wstETH)', 'getUnderlyingPerUnripeToken', localeNumber(18), [UNRIPE_LP]],
            ["Chop Rate-------------", 'isUnripe', undefined, [UNRIPE_BEAN]],
            ['Chop Rate (BEAN)', 'getPercentPenalty', percentNumber(6), [UNRIPE_BEAN]],
            ['Chop Rate (BEAN:wstETH)', 'getPercentPenalty', percentNumber(6), [UNRIPE_LP]],
            ['% Recapitalized (BEAN)', 'getRecapFundedPercent', percentNumber(6), [UNRIPE_BEAN]],
            ['% Recapitalized (BEAN:wstETH)', 'getRecapFundedPercent', percentNumber(6), [UNRIPE_LP]],
          ]}
          raw={raw}
        />
      </div>
      <div className={COL_ITEM}>
        <FertQueue />
      </div>
      <div className={COL_ITEM}>
        <CallsModule
          title="Season of Plenty"
          slots={[
            ["Rain", "rain", (value: Storage.RainStructOutput) => ({
              roots: localeNumber(12)(value.roots).toString(),
              pods: localeNumber(6)(value.pods).toString()
            })],
            ["Seasons", "time", (value: Storage.SeasonStructOutput) => ({
              lastSopStart: value.lastSop.toString(),
              lastSopEnd: value.lastSopSeason.toString(),
              rainStart: value.rainStart.toString(),
              raining: value.raining.toString(),
              sopTime: (value.withdrawSeasons + 1).toString()
            })]
          ]}
          raw={raw}
        />
      </div>
    </Page>
  )
}

export default Home
