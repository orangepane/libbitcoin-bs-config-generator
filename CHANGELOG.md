# Changelog

Notable changes to the bs.cfg generator. One entry per tag, newest first; versions are the git
tags. An entry is written at merge time from the ticked checklist, so it describes work that
shipped. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Nothing is published to
a registry, so the number exists for the deploy record and for references such as "as of v0.2.0".

## Unreleased

### Added

- `balance` and `conflicts` on bitcoind, btcd, Electrum, Sparrow and Esplora: the conflict
  outcome of balances (`pessimistic`, `optimistic` or `expected`), and whether conflicting
  unconfirmed transactions are presented together.
- `maximum_subscriptions` on admin and native: the address subscriptions one connection may
  hold.
- `[metrics]`: `enable`, `diagnostics_seconds` and `totals_seconds`, the counters admin serves at
  `/v1/metrics`.
- `[signet] key`: the private keys of a signet challenge, signing the blocks the mining services
  submit. A field only, marked secret; never generated.
- `[stratum_sl]`, the Stratum local mining server: 32 settings, modelled as a service so the
  exposure warning covers it. `graffiti_budget` and `miner_outputs` let the miner extend the
  coinbase it is given.
- A warning when a mining server is on, `[forks] signet` is set and `[signet] key` is empty: bs
  will not start unless the signet challenge is satisfied by an empty solution.

### Changed

- Defaults follow `v4.0.4296`: `electrum.protocol_minimum` and `sparrow.protocol_minimum` are
  `1.4`, so a client below Electrum protocol 1.4 is refused, and regtest runs with no currency
  window.
- The no-payout note covers `stratum_sl` and says the condition it depends on: with
  `miner_outputs` above 0 the miner allocates the reward, so the coinbase it is handed pays no
  address.

### Removed

- `database.cold_reads`, which `bs` no longer declares.

### Notes

- Pinned to `libbitcoin-server` `9db78d4e` (`v4.0.4296`), the first release since
  `v4.0.3627-preview`, published as the prerelease `v4.0.4296-preview`. Library tags are system
  `v4.0.10694`, database `v4.0.5072`, network `v4.0.7673` and node `v4.0.4598`, read from the
  release's own version output and matching the release body. Values came from the release's
  signed `bs-macos-arm64` asset with `bs -n <net> -s` on all six networks.
- 605 settings across 50 sections.
- The `[zmq]` section name, adopted in 0.3.0 ahead of the release, is confirmed by `v4.0.4296`,
  which prints `[zmq]`. No catalog change; the hold on `92b04f6` is spent.

## 0.3.1 - 2026-12-02

### Added

- Search reads section names too, so `stratum_v1` lists every stratum v1 setting, `strat`
  reaches both strata, and `stratum_v1.payout_address` finds that one row. A service card that
  matches keeps its On/Off chip while the search is up.
- New Mining server preset: both Stratum servers listen on loopback. `payout_address` on each, and
  the Noise keys on v2, still need filling in.
- Switching on a Stratum server with no `payout_address` now gets a note saying the coinbase it
  builds has no address to pay.

### Removed

- The Local admin preset is gone; Explorer backend still binds `native` to loopback.

## 0.3.0 - 2026-12-01

### Added

- `[stratum_v1]` and `[stratum_v2]`, the two mining servers `bs` serves: 66 settings, both
  modelled as services so the exposure warning covers them. The v2 Noise keys are fields only,
  and `noise_secret` and `noise_authority` are marked secret.
- `advertise` on the eight HTTP services and both strata; `host`, `origin` and
  `allow_opaque_origin` on Electrum, Sparrow and Stratum v1; `trust_blocks` on bitcoind and btcd;
  `enable_utxo` on bitcoind and btcd; `maximum_history` on admin, bitcoind and native;
  `node.fee_filter_minutes`; `relay_slots` and `request_mempool` on manual; `relay_slots` on
  outbound; `maximum_requests` and `request_timeout_seconds` on peer; `log.thread_priority`.
- Seven `pool` template settings: `coinbase_sigops`, `cutoff_rate`, `estimate_cache_seconds`,
  `estimate_room`, `template_fee_increase`, `template_interval_seconds`, `thread_priority`.
- `bitcoin.bip9_bit3_*`: the five settings for the deployment that replaced the bip54 flags.

### Changed

- Defaults follow the `v4.0.4132` build: `admin.inactivity_minutes` and `expiration_minutes` are
  `0`, `admin.maximum_backlog` is 1 GiB, `inbound.connections` is 200, every network gains the
  `carmine` and `wormer` seeds, testnet5 runs 5 outbound connections with no batch, the signet
  table sizes are the larger set, and `table.scan.buckets` is `0`.
- The README now says "When `bs` declares a new setting", because the pin names a build, not a
  release.

### Removed

- The 25 `bitcoin.bip54_*` settings, which `bs` no longer declares.

### Fixed

- Regtest no longer inherits mainnet's checkpoints or its seed list.

### Notes

- Pinned to `libbitcoin-server` `2eeaf6b6` (`v4.0.4132`), a CI build with no release body. The
  library tags are system `v4.0.10660`, database `v4.0.5015`, network `v4.0.7639` and node
  `v4.0.4559`, read from the build's own version output. Values came from `bs -n <net> -s` on
  that build for all six networks.
- 558 settings across 47 sections.
- The build prints a reference placeholder for `stratum_v2.noise_authority_key` and
  `noise_certificate` while its help and its source default both say none; the catalog ships
  empty, following the source.

## 0.2.0 - 2026-11-08

### Fixed

- Defaults follow the selected network. `bs` applies a network's defaults before it reads the
  file, so a value equal to mainnet's default was dropped on another chain and `bs` ran with the
  network's value. The file now always names the network, since a file without it runs mainnet
  against a testnet store.
- `database.path` is the base of a network-named store directory: it defaults to the working
  directory and the store lands in `./mainnet`, `./testnet4` and so on.
- Table bucket counts are presented as derived from each table's `expected` count and the
  installed memory, which is how `bs` computes them, rather than as one machine's numbers.
- The exposure warning requires both halves of a service's keypair, or a credential. A credential
  on a clear connection is a notice that says the password travels in the clear.
- The fixed-at-creation set matches the documentation: the `[bitcoin]` and `[forks]` sections,
  `database.interval_depth`, `node.limited_blocks`, `node.provide_filters` and
  `node.silent_start_height`. `node.maximum_height` limits a download at any time and is no longer
  reported as store state.
- The store is created by `bs --config` or `bs --make`. The old hint taught `bs -n <net>`, which
  selects a network and, with a configured path, creates a different store than the file names.
- Tor preset: loopback inbound, Tor-only gossip, `manual.socks` guidance, and `provide_privacy`
  removed because it is BIP324 encryption rather than Tor.
- Wallet, Sparrow and explorer presets listen on loopback with the network's default port.
- The milestone is described as the block from which `bs` verifies identity, with full validation
  above it. The milestone/network mismatch warning is gone: it fired exactly when `bs` did the
  right thing.
- Version strings (`peer.user_agent`, `electrum.server_name`, `sparrow.server_name`) say that an
  empty value uses the build's own.

### Added

- `credential` for admin, native, electrum, sparrow and esplora; `cert_auth` and `key_pass` for
  electrum and sparrow; `bitcoin.signet_challenge`; `forks.signet`; `log.objects`.
- Per-network defaults for testnet3, testnet4, signet and regtest, with the page and commit each
  value came from.
- `CHANGELOG.md` and annotated tags.

### Removed

- `node.announcement_cache`, which no longer exists in the settings parser.
- The `milestone-network-mismatch` warning.
- `provide_privacy` from the Tor preset.

### Notes

- Setting names, help strings and defaults verified against `libbitcoin-server` at `c99e607` and
  the site's configuration pages at `3575750`. The site's reference dump omits `credential` for
  five services and prints stale version strings, so it is not a source for either.
- 462 settings across 43 sections.

## 0.1.0 - 2026-11-07

### Added

- Static, client-side generator for libbitcoin server (`bs`) v4 configuration files, covering
  43 sections and 451 settings.
- Diff-only output: only values differing from their mainnet defaults are written, each under
  its `[section]` header and preceded by its catalog description as a `#` comment.
- Eight intent presets: wallet server, Sparrow server, explorer backend, bitcoind backend, local
  admin, low bandwidth, Tor privacy, genesis validation.
- Import an existing `bs.cfg` and re-export it, keeping keys the catalog does not know.
- Share a configuration as a link, with the choices in the URL fragment.
- Warnings for exposure without credentials, milestone and network mismatch, filters without
  buckets, a disabled address index, out-of-range values, and settings fixed at store creation.
- Fully static: no backend, accounts, telemetry or third-party requests.
