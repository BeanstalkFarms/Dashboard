import { useEffect, useState } from "react"
import flatten from 'lodash/flatten';
import contracts from "../lib/contracts"
import { provider } from "../lib/provider";
import { ethers } from "ethers";
import { TypedEvent } from "../generated/common";
import { WELL_TOKENS } from "../lib/constants";
import { shortenAddress } from "../lib/utils";

const NUM_SEASONS = 5;
const AVG_BLOCKS_PER_HOUR = 4 * 60 * 60; // Arbitrum: 0.25s per block

type SeasonEventNames = 'WellOracle' | 'SeasonOfPlentyWell' | 'Shipped' | 'Soil' | 'TemperatureChange';
type Seasons = { [season: string] : { [event: string] : any[] } };
const none = <em>None</em>
const wellName = (address: string) => WELL_TOKENS.find(well => well.address === address)?.name || shortenAddress(address);

export function Sunrise({ season, events } : { season: string, events: Seasons[string] }) {
  const [exp, setExp] = useState(false);
  return (
    <div key={season} className="border-gray-400 border-b px-2 py-1 hover:bg-gray-800 cursor-pointer" onClick={() => setExp(!exp)}>
      Sunrise #{season.toString()}
      {exp && (
        <div className="ml-2 mt-1 space-y-2 text-sm">
          {/* Event: WellOracle */}
          <div>
            <h2 className="font-bold">WellOracle</h2>
            {events['WellOracle']?.map((event, index) => (
              <div key={index} className="ml-2">
                {wellName(event.well)} deltaB: {parseInt(ethers.utils.formatUnits(event.deltaB || '0', 6))}
              </div>
            )) || none}
          </div>
          {/* Event: TemperatureChange */}
          <div>
            <h2 className="font-bold">TemperatureChange</h2>
            {events['TemperatureChange']?.map((event, index) => (
              <div key={index} className="ml-2">
                <div>caseId: {event.caseId.toString()}</div>
                <div>absChange: {event.absChange.toString()}</div>
              </div>
            )) || none}
          </div>
          {/* Event: SeasonOfPlentyWell */}
          {events['SeasonOfPlentyWell'] ? (
            <div>
              <h2 className="font-bold">SeasonOfPlentyWell</h2>
              {events['SeasonOfPlentyWell'].map((event, index) => (
                <div key={index} className="ml-2">
                  {wellName(event.well)} amount: {event.amount.toString()}
                </div>
              ))}
            </div>
          ) : null}
          {/* Event: Shipped */}
          <div>
            <h2 className="font-bold">Shipped</h2>
            {events['Shipped']?.map((event, index) => (
              <div key={index} className="ml-2">
                shipmentAmount: {parseInt(ethers.utils.formatUnits(event.shipmentAmount || '0', 6))}
              </div>
            )) || none}
          </div>
          {/* Event: Soil */}
          <div>
            <h2 className="font-bold">Soil</h2>
            {events['Soil']?.map((event, index) => (
              <div key={index} className="ml-2">
                soil: {parseInt(ethers.utils.formatUnits(event.soil || '0', 6))}
              </div>
            )) || none}
          </div>
        </div>
      )}
      {/* <div>
        {exp && <pre>{JSON.stringify(events, null, 2)}</pre>}
      </div> */}
    </div>
  )
}


export default function Sunrises() {
  const [eventsBySeason, setSeasonEvents] = useState<null | Seasons>(null);
  useEffect(() => {
    (async () => {
      const [season, blockNumber] = await Promise.all([
        contracts.beanstalk.season(),
        provider.getBlockNumber(),
      ]);
      const fromBlock = blockNumber - (NUM_SEASONS + 1) * AVG_BLOCKS_PER_HOUR;
      const seasonsToQuery = Array(NUM_SEASONS).fill(0).map((_, index) => season - index);
      const filters = (name: SeasonEventNames) => {
        return seasonsToQuery.map(
          season => contracts.beanstalk.queryFilter(
            contracts.beanstalk.filters[name](season.toString()),
            fromBlock,
          )
        );
      };

      const queries = await Promise.all([
        ...filters('WellOracle'),
        ...filters('TemperatureChange'),
        ...filters('SeasonOfPlentyWell'),
        ...filters('Shipped'),
        ...filters('Soil'),
      ]);
      const seasons : Seasons = {};
      const flattened = flatten<TypedEvent<any, { season: number | ethers.BigNumber }>>(queries);

      flattened.forEach((event) => {
        const s = event.args?.season?.toString();
        if (s) {
          if (!seasons[s]) seasons[s] = {};
          const name = event.event || 'Unknown';
          seasons[s][name] = [...(seasons[s][name] || []), event.args];
        }
      });

      setSeasonEvents(seasons);
    })();
  }, [])
  return (
    <div className="border border-gray-400 max-w-sm">
      <h2 className="border-b border-gray-400 bg-gray-700 px-2 py-1 font-bold">
        Sunrises
      </h2>
      {eventsBySeason ? Object.keys(eventsBySeason).sort((a, b) => parseInt(b) - parseInt(a)).map(season => {
        const events = eventsBySeason[season];
        return (
          <Sunrise
            key={season}
            season={season}
            events={events}
          />
        )
      }) : null}
    </div>
  )
}