import { expect, test, type Page, type WebSocketRoute } from '@playwright/test';
import {
  CONTRACT_GET_STATISTICS_RESPONSE,
  CONTRACT_GET_VEHICLES_EN_ROUTE_RESPONSE,
  CONTRACT_GET_VEHICLES_RESPONSE,
  CONTRACT_GET_VEHICLE_BY_ID_RESPONSE,
  CONTRACT_VEHICLES,
  CONTRACT_WS_INITIAL_DATA_MESSAGE,
} from '../src/test/contracts/fleetFixtures';

async function setupFleetMocks(
  page: Page,
  options?: { failFirstVehiclesLoad?: boolean },
): Promise<{ getWebSocket: () => WebSocketRoute | null }> {
  let activeWs: WebSocketRoute | null = null;
  let vehicleAttempts = 0;

  await page.routeWebSocket('wss://case-study-26cf.onrender.com', (ws) => {
    activeWs = ws;
    // A live snapshot clears load errors, so hold it back when testing Retry.
    if (!options?.failFirstVehiclesLoad) {
      ws.send(JSON.stringify(CONTRACT_WS_INITIAL_DATA_MESSAGE));
    }
  });

  await page.route('**/api/statistics', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(CONTRACT_GET_STATISTICS_RESPONSE),
    });
  });

  await page.route('**/api/vehicles/status/en_route', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(CONTRACT_GET_VEHICLES_EN_ROUTE_RESPONSE),
    });
  });

  await page.route(
    `**/api/vehicles/${CONTRACT_VEHICLES[0].id}`,
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(CONTRACT_GET_VEHICLE_BY_ID_RESPONSE),
      });
    },
  );

  await page.route('**/api/vehicles', async (route) => {
    vehicleAttempts += 1;
    if (options?.failFirstVehiclesLoad && vehicleAttempts === 1) {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          error: 'Service unavailable',
          message: 'Temporary backend error',
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(CONTRACT_GET_VEHICLES_RESPONSE),
    });
  });

  return {
    getWebSocket: () => activeWs,
  };
}

test.describe('Fleet Tracking Dashboard E2E', () => {
  test('renders dashboard, fits all columns without horizontal overflow, filters, and opens modal', async ({
    page,
  }) => {
    await setupFleetMocks(page);
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Fleet Tracking Dashboard' }),
    ).toBeVisible();
    await expect(page.getByText('Live Updates Active')).toBeVisible();
    await expect(page.getByText('Vehicles (3)')).toBeVisible();
    await expect(page.getByText('FL-001')).toBeVisible();

    const overflow = await page.evaluate(() => {
      const table = document.querySelector('table');
      const container = table?.parentElement;
      if (!table || !container) return { scrollWidth: 1, clientWidth: 0 };
      return {
        scrollWidth: table.scrollWidth,
        clientWidth: container.clientWidth,
      };
    });
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

    const enRouteButton = page.getByRole('button', { name: /En Route/i });
    await enRouteButton.click();
    await expect(enRouteButton).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Vehicles (1)')).toBeVisible();
    await expect(page.getByText('FL-022')).toBeVisible();
    await expect(page.getByText('FL-001')).toBeHidden();

    await page.getByRole('button', { name: /All/i }).click();
    await expect(page.getByText('Vehicles (3)')).toBeVisible();

    await page.getByText('FL-001').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('John Smith • IDLE')).toBeVisible();
    await expect(dialog.getByText('+11419116555')).toBeVisible();
    await expect(dialog.getByText('68%')).toBeVisible();
    await expect(dialog.getByText('54%')).toBeVisible();

    await page.getByRole('button', { name: 'Close vehicle details' }).click();
    await expect(dialog).toBeHidden();
  });

  test('live-updates table row and open modal on WebSocket push', async ({
    page,
  }) => {
    const { getWebSocket } = await setupFleetMocks(page);
    await page.goto('/');

    await expect(page.getByText('Vehicles (3)')).toBeVisible();
    await page.getByText('FL-001').click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('0 km/h')).toBeVisible();

    const ws = getWebSocket();
    expect(ws).not.toBeNull();
    ws?.send(
      JSON.stringify({
        type: 'vehicle_update',
        data: {
          ...CONTRACT_VEHICLES[0],
          status: 'en_route',
          speed: 64,
          lastUpdated: '2026-12-12T16:10:00.000Z',
        },
      }),
    );

    await expect(dialog.getByText('64 km/h')).toBeVisible();
    await expect(dialog.getByText('John Smith • EN ROUTE')).toBeVisible();

    await page.getByRole('button', { name: 'Close vehicle details' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('table').getByText('64 km/h')).toBeVisible();
  });

  test('displays error banner on API failure and recovers on Retry', async ({
    page,
  }) => {
    await setupFleetMocks(page, { failFirstVehiclesLoad: true });
    await page.goto('/');

    const alert = page.getByRole('alert');
    await expect(alert).toContainText('Temporary backend error');

    await page.getByRole('button', { name: 'Retry' }).click();
    await expect(alert).toBeHidden();
    await expect(page.getByText('Vehicles (3)')).toBeVisible();
  });

  test('switches to dark mode and remembers it after a reload', async ({
    page,
  }) => {
    await setupFleetMocks(page);
    await page.goto('/');

    const body = page.locator('body');
    await expect(body).toHaveCSS('background-color', 'rgb(255, 255, 255)');

    await page.getByRole('button', { name: 'Switch to dark mode' }).click();
    await expect(body).toHaveCSS('background-color', 'rgb(11, 18, 32)');

    await page.reload();
    await expect(body).toHaveCSS('background-color', 'rgb(11, 18, 32)');
    await expect(
      page.getByRole('button', { name: 'Switch to light mode' }),
    ).toBeVisible();
  });

  test('shows filtered vehicles on the map and opens the modal from a marker', async ({
    page,
  }) => {
    await setupFleetMocks(page);
    await page.route('https://tile.openstreetmap.org/**', (route) =>
      route.abort(),
    );
    await page.goto('/');
    await expect(page.getByText('Vehicles (3)')).toBeVisible();

    await page.getByRole('button', { name: 'Map' }).click();
    const markers = page.locator('path.leaflet-interactive');
    await expect(markers).toHaveCount(3);

    await page.getByRole('button', { name: /En Route/i }).click();
    await expect(markers).toHaveCount(1);

    // The map refits to the filtered vehicles, so a lone marker is centred.
    const mapBox = await page.locator('.leaflet-container').boundingBox();
    await expect
      .poll(async () => {
        const box = await markers.first().boundingBox();
        if (!box || !mapBox) return Infinity;
        return Math.hypot(
          box.x + box.width / 2 - (mapBox.x + mapBox.width / 2),
          box.y + box.height / 2 - (mapBox.y + mapBox.height / 2),
        );
      })
      .toBeLessThan(5);

    await markers.first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});
