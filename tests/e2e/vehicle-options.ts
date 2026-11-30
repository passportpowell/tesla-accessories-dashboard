import type { Locator } from '@playwright/test';

export async function revealVehicleCategory(option: Locator) {
  const category = option.locator('xpath=ancestor::details[1]');
  if ((await category.getAttribute('open')) === null) {
    await category.locator('summary').click();
  }
}
