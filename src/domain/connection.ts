/**
 * Connection state as a discriminated union. UI must render every branch explicitly.
 * Milestone 0 only ever produces `disconnected`; the rest exist so screens are designed for them.
 */
export type ConnectionState =
  | { readonly kind: 'disconnected' }
  | { readonly kind: 'scanning' }
  | { readonly kind: 'connecting'; readonly deviceLabel: string }
  | { readonly kind: 'connected'; readonly deviceLabel: string }
  | { readonly kind: 'unsupported'; readonly reason: string }
  | { readonly kind: 'error'; readonly reason: string };

export const initialConnectionState: ConnectionState = { kind: 'disconnected' };
