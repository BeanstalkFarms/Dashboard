export const BEANSTALK = '0xD1A0060ba708BC4BCD3DA6C37EFa8deDF015FB70';
export const MULTICALL = '0x842eC2c7D803033Edf55E478F461FC547Bc54EB2';

export const BEAN = "0xBEA0005B8599265D41256905A9B3073D397812E4";
export const BEANETH = "0xBeA00Aa8130aCaD047E137ec68693C005f8736Ce";
export const BEANWSTETH = "0xBEa00BbE8b5da39a3F57824a1a13Ec2a8848D74F";
export const BEANWEETH = "0xBeA00Cc9F93E9a8aC0DFdfF2D64Ba38eb9C2e48c";
export const BEANWBTC = "0xBea00DDe4b34ACDcB1a30442bD2B39CA8Be1b09c";
export const BEANUSDC = "0xBea00ee04D8289aEd04f92EA122a96dC76A91bd7";
export const BEANUSDT = "0xbEA00fF437ca7E8354B174339643B4d1814bED33";
export const UNRIPE_BEAN = "0x1BEA054dddBca12889e07B3E076f511Bf1d27543";
export const UNRIPE_LP = "0x1BEA059c3Ea15F6C10be1c53d70C75fD1266D788";

export type SiloToken = {
  name: string;
  symbol: string;
  address: string;
  decimals: number;
};

/// Every token on the Silo whitelist, i.e. `getWhitelistedTokens()`.
/// The panels are built from these lists: a new token only has to be added here.
export const BEAN_TOKEN: SiloToken = { name: 'Bean', symbol: 'BEAN', address: BEAN, decimals: 6 };

export const WELL_TOKENS: SiloToken[] = [
  { name: 'Bean:WETH',   symbol: 'BEAN:WETH',   address: BEANETH,    decimals: 18 },
  { name: 'Bean:wstETH', symbol: 'BEAN:wstETH', address: BEANWSTETH, decimals: 18 },
  { name: 'Bean:weETH',  symbol: 'BEAN:weETH',  address: BEANWEETH,  decimals: 18 },
  { name: 'Bean:WBTC',   symbol: 'BEAN:WBTC',   address: BEANWBTC,   decimals: 18 },
  { name: 'Bean:USDC',   symbol: 'BEAN:USDC',   address: BEANUSDC,   decimals: 18 },
  { name: 'Bean:USDT',   symbol: 'BEAN:USDT',   address: BEANUSDT,   decimals: 18 },
];

export const UNRIPE_BEAN_TOKEN: SiloToken = { name: 'Unripe Bean', symbol: 'urBEAN', address: UNRIPE_BEAN, decimals: 6 };
export const UNRIPE_LP_TOKEN: SiloToken = { name: 'Unripe LP', symbol: 'urBEAN:wstETH', address: UNRIPE_LP, decimals: 6 };

export const SILO_TOKENS: SiloToken[] = [BEAN_TOKEN, ...WELL_TOKENS, UNRIPE_BEAN_TOKEN, UNRIPE_LP_TOKEN];

/// [from, to]
export const CONVERT_PAIRS: [SiloToken, SiloToken][] = [
  ...WELL_TOKENS.flatMap((well): [SiloToken, SiloToken][] => [[BEAN_TOKEN, well], [well, BEAN_TOKEN]]),
  [UNRIPE_BEAN_TOKEN, UNRIPE_LP_TOKEN],
  [UNRIPE_LP_TOKEN, UNRIPE_BEAN_TOKEN],
];
