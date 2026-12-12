import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WS_RECONNECT_CONFIG } from '../config/env';
import {
  CONTRACT_GET_STATISTICS_RESPONSE,
  CONTRACT_VEHICLES,
  CONTRACT_WS_INITIAL_DATA_MESSAGE,
} from '../test/contracts/fleetApiContracts';
import { FleetWebSocketClient } from './fleetWebSocket';

class MockWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static instances: MockWebSocket[] = [];

  readonly url: string;
  readyState = MockWebSocket.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent<string>) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  close = vi.fn(() => {
    this.readyState = MockWebSocket.CLOSED;
  });

  constructor(url: string) {
    this.url = url;
    MockWebSocket.instances.push(this);
  }

  emitOpen(): void {
    this.readyState = MockWebSocket.OPEN;
    this.onopen?.(new Event('open'));
  }

  emitMessage(data: string): void {
    this.onmessage?.(new MessageEvent('message', { data }));
  }

  emitClose(): void {
    this.readyState = MockWebSocket.CLOSED;
    this.onclose?.(new CloseEvent('close'));
  }
}

describe('FleetWebSocketClient', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    MockWebSocket.instances = [];
    vi.stubGlobal('WebSocket', MockWebSocket);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('connects, handles snapshots, single updates, statistics, and ignores bad JSON', () => {
    const onStatusChange = vi.fn();
    const onVehiclesSnapshot = vi.fn();
    const onVehicleUpdated = vi.fn();
    const onStatisticsUpdated = vi.fn();

    const client = new FleetWebSocketClient(
      {
        onStatusChange,
        onVehiclesSnapshot,
        onVehicleUpdated,
        onStatisticsUpdated,
      },
      'wss://example.test',
    );

    client.connect();
    expect(onStatusChange).toHaveBeenCalledWith('connecting');

    const socket = MockWebSocket.instances[0];
    socket.emitOpen();
    expect(onStatusChange).toHaveBeenCalledWith('connected');

    const vehicle = CONTRACT_VEHICLES[1];

    socket.emitMessage(JSON.stringify(CONTRACT_WS_INITIAL_DATA_MESSAGE));
    expect(onVehiclesSnapshot).toHaveBeenCalledWith(
      CONTRACT_WS_INITIAL_DATA_MESSAGE.data,
      undefined,
    );

    socket.emitMessage(
      JSON.stringify({
        type: 'vehicle_update',
        data: vehicle,
      }),
    );
    expect(onVehicleUpdated).toHaveBeenCalledWith(vehicle, undefined);

    const stats = CONTRACT_GET_STATISTICS_RESPONSE.data;
    socket.emitMessage(JSON.stringify({ type: 'statistics', data: stats }));
    expect(onStatisticsUpdated).toHaveBeenCalledWith(stats);

    expect(() => socket.emitMessage('{invalid-json')).not.toThrow();
    client.disconnect();
  });

  it('reconnects with backoff on unexpected close and stops cleanly on disconnect', () => {
    const onStatusChange = vi.fn();
    const client = new FleetWebSocketClient(
      {
        onStatusChange,
        onVehiclesSnapshot: vi.fn(),
        onVehicleUpdated: vi.fn(),
        onStatisticsUpdated: vi.fn(),
      },
      'wss://example.test',
    );

    client.connect();
    const firstSocket = MockWebSocket.instances[0];
    firstSocket.emitOpen();
    firstSocket.emitClose();

    expect(onStatusChange).toHaveBeenCalledWith('reconnecting');
    expect(MockWebSocket.instances).toHaveLength(1);

    vi.advanceTimersByTime(WS_RECONNECT_CONFIG.initialDelayMs);
    expect(MockWebSocket.instances).toHaveLength(2);

    client.disconnect();
    expect(onStatusChange).toHaveBeenLastCalledWith('disconnected');
    vi.advanceTimersByTime(WS_RECONNECT_CONFIG.maxDelayMs);
    expect(MockWebSocket.instances).toHaveLength(2);
  });
});
