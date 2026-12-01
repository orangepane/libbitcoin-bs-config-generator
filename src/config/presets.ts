import type { Preset, Settings } from './types';
import type { Catalog } from '../catalog';
import { networkLocation } from '../catalog';
import { mixDefaults } from './defaults';

import bitcoindBackend from '../presets/bitcoind-backend.json';
import explorerBackend from '../presets/explorer-backend.json';
import genesisValidation from '../presets/genesis-validation.json';
import lowBandwidth from '../presets/low-bandwidth.json';
import miningServer from '../presets/mining-server.json';
import sparrowServer from '../presets/sparrow-server.json';
import torPrivacy from '../presets/tor-privacy.json';
import walletServer from '../presets/wallet-server.json';

export const PRESETS: Preset[] = [
  {
    id: 'wallet-server',
    title: 'Wallet server',
    rationale:
      'Electrum wallets are served on the local machine; set electrum.bind to 0.0.0.0 to accept clients from another host.',
    config: walletServer,
  },
  {
    id: 'sparrow-server',
    title: 'Sparrow server',
    rationale:
      'Sparrow wallets, including silent payment scans, stay on the local machine until sparrow.bind admits another host.',
    config: sparrowServer,
  },
  {
    id: 'explorer-backend',
    title: 'Explorer backend',
    rationale:
      'Esplora and the native explorer stay on the local machine; widen esplora.bind and native.bind to serve another machine.',
    config: explorerBackend,
  },
  {
    id: 'bitcoind-backend',
    title: 'bitcoind backend',
    rationale:
      'Publish blocks and transactions to Bitcoin Core (bitcoind) on port 8280 and notifications on 8380, loopback only.',
    config: bitcoindBackend,
  },
  {
    id: 'mining-server',
    title: 'Mining server',
    rationale:
      'Both Stratum servers, v1 and v2, accept miners on the local machine; set payout_address on each and the Noise keys on v2. Widen a bind to admit another host, or clear one to serve a single protocol.',
    config: miningServer,
  },
  {
    id: 'tor-privacy',
    title: 'Tor privacy',
    rationale:
      'Route outbound connections through a local Tor SOCKS proxy, gossip only Tor addresses, and listen only on loopback. Set inbound.self to your own onion address so the node advertises it.',
    config: torPrivacy,
  },
  {
    id: 'low-bandwidth',
    title: 'Low bandwidth',
    rationale:
      'Cap the send rate and hold eight peers in each direction. For metered or slow links.',
    config: lowBandwidth,
  },
  {
    id: 'genesis-validation',
    title: 'Full validation from genesis',
    rationale:
      'Set the milestone to the genesis block. Validates the whole chain; plan for the storage and time it costs.',
    config: genesisValidation,
    // The genesis hash is mainnet's; on another chain it names a block that is
    // not in that chain.
    networks: ['mainnet'],
  },
];

export function presetById (id: string): Preset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}

/**
 * A preset is a starting point: defaults overlaid with the preset's sparse config.
 *
 * The network frames the file: a preset chooses settings inside it, so one that
 * does not name the network keeps the one already selected.
 */
export function applyPreset (
  defaults: Settings,
  preset: Preset,
  current?: Settings,
  catalog?: Catalog,
): Settings {
  const applied = mixDefaults(defaults, preset.config);

  const location = catalog ? networkLocation(catalog) : null;
  if (!current || !location) return applied;

  // A preset that names the network is switching, so it wins.
  if (preset.config[location.section]?.[location.key] !== undefined) return applied;

  const chosen = current[location.section]?.[location.key];
  const fallback = defaults[location.section]?.[location.key];
  if (chosen === undefined || chosen === fallback) return applied;

  return mixDefaults(applied, { [location.section]: { [location.key]: chosen } });
}
