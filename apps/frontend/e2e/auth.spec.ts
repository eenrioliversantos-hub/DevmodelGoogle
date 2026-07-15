import { test, expect } from '@playwright/test';

test.describe('Nexus Platform E2E Flow', () => {
  test('should display login page titles and allow tabs toggle', async ({ page }) => {
    // Navigate to local port 3000
    await page.goto('/');

    // Check application title
    await expect(page.locator('h1')).toContainText('Nexus Platform');
    
    // Check default tab is active and visible
    await expect(page.getByRole('button', { name: 'Login Real' })).toBeVisible();

    // Toggle tab to demo access
    await page.getByRole('button', { name: 'Acesso Demo (Sem Senha)' }).click();

    // Check guest access cards are rendered
    await expect(page.getByText('Operator')).toBeVisible();
    await expect(page.getByText('Client')).toBeVisible();
    await expect(page.getByText('Team Member')).toBeVisible();
    await expect(page.getByText('Admin')).toBeVisible();
  });
});
