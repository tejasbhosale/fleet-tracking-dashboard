import { WS_RECONNECT_CONFIG, WS_URL } from '../config/env';
import type {
  FleetStatistics,
  Vehicle,
  WsConnectionStatus,
} from '../types/fleet';

export interface FleetWebSocketHandlers {
  onStatusChange: (status: WsConnectionStatus) => void;
  onVehiclesSnapshot: (vehicles: Vehicle[], timestamp?: string) => void;
  onVehicleUpdated: (vehicle: Vehicle, timestamp?: string) => void;
  onStatisticsUpdated?: (statistics: FleetStatistics) => void;
  onError?: (error: Event) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isVehicle(value: unknown): value is Vehicle {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.vehicleNumber === 'string' &&
    typeof value.status === 'string'
  );
}

function isStatistics(value: unknown): value is FleetStatistics {
  return (
    isRecord(value) &&
    typeof value.total === 'number' &&
    typeof value.idle === 'number' &&
    typeof value.en_route === 'number' &&
    typeof value.delivered === 'number'
  );
}

/**
 * Manages a resilient raw WebSocket connection to the Fleet Tracking server
 * with automatic exponential-backoff reconnection and clean teardown.
 */
export class FleetWebSocketClient {
  private socket: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private reconnectAttempt = 0;
  private shouldReconnect = true;
  private readonly handlers: FleetWebSocketHandlers;
  private readonly url: string;

  constructor(handlers: FleetWebSocketHandlers, url: string = WS_URL) {
    this.handlers = handlers;
    this.url = url;
  }

  connect(): void {
    this.shouldReconnect = true;
    this.clearReconnectTimer();

    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.handlers.onStatusChange(
      this.reconnectAttempt > 0 ? 'reconnecting' : 'connecting',
    );

    const ws = new WebSocket(this.url);
    this.socket = ws;

    ws.onopen = () => {
      if (this.socket !== ws) return;
      this.reconnectAttempt = 0;
      this.handlers.onStatusChange('connected');
    };

    ws.onmessage = (event: MessageEvent<string>) => {
      if (this.socket !== ws) return;
      this.handleRawMessage(event.data);
    };

    ws.onerror = (event: Event) => {
      if (this.socket !== ws) return;
      this.handlers.onError?.(event);
    };

    ws.onclose = () => {
      if (this.socket !== ws) return;
      this.socket = null;
      if (!this.shouldReconnect) {
        this.handlers.onStatusChange('disconnected');
        return;
      }
      this.scheduleReconnect();
    };
  }

  disconnect(): void {
    this.shouldReconnect = false;
    this.clearReconnectTimer();

    if (this.socket) {
      const ws = this.socket;
      this.socket = null;
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      ws.close();
    }

    this.handlers.onStatusChange('disconnected');
  }

  private scheduleReconnect(): void {
    this.clearReconnectTimer();
    const delay = Math.min(
      WS_RECONNECT_CONFIG.maxDelayMs,
      Math.round(
        WS_RECONNECT_CONFIG.initialDelayMs *
          Math.pow(WS_RECONNECT_CONFIG.backoffMultiplier, this.reconnectAttempt),
      ),
    );
    this.reconnectAttempt += 1;
    this.handlers.onStatusChange('reconnecting');

    this.reconnectTimer = window.setTimeout(() => {
      this.connect();
    }, delay);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private handleRawMessage(raw: string): void {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return;
    }

    if (Array.isArray(parsed)) {
      const vehicles = parsed.filter(isVehicle);
      if (vehicles.length > 0) {
        this.handlers.onVehiclesSnapshot(vehicles);
      }
      return;
    }

    if (!isRecord(parsed)) return;

    const timestamp =
      typeof parsed.timestamp === 'string' ? parsed.timestamp : undefined;

    if (isStatistics(parsed.statistics)) {
      this.handlers.onStatisticsUpdated?.(parsed.statistics);
    }

    const payloadData = parsed.data ?? parsed.vehicle ?? parsed.vehicles;

    if (isStatistics(payloadData)) {
      this.handlers.onStatisticsUpdated?.(payloadData);
      return;
    }

    if (Array.isArray(payloadData)) {
      const vehicles = payloadData.filter(isVehicle);
      this.handlers.onVehiclesSnapshot(vehicles, timestamp);
      return;
    }

    if (isVehicle(payloadData)) {
      this.handlers.onVehicleUpdated(payloadData, timestamp);
    }
  }
}
