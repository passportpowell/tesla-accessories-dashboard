import { test, expect, type Page } from '@playwright/test';
import { revealVehicleCategory } from './vehicle-options';
import replacements from '../../src/data/catalogue-replacements.json' with {type:'json'};
import photos from '../../src/data/product-images.json' with {type:'json'};

const stage=(page:Page)=>page.getByTestId('vehicle-3d');
const panel=(page:Page)=>page.getByRole('complementary',{name:'Vehicle accessories'});
const item=(page:Page,id:string)=>panel(page).locator(`article[data-product-id="${id}"]`);
async function selectOption(page: Page, id: string) {
  const row = item(page, id);
  await revealVehicleCategory(row);
  await row.locator('.map-select').click();
}
function sameCamera(actual:string|null,expected:string|null){
  const a=actual!.split(',').map(Number),b=expected!.split(',').map(Number);
  // Orbit damping may settle after pointer release.
  expect(Math.hypot(...a.map((v,i)=>v-b[i]))).toBeLessThan(.2);
}
async function view(page:Page,name:string){
  await page.locator('.view-switch').getByRole('button',{name,exact:true}).click();
  await panel(page).getByRole('button',{name:/^All .* options$/}).click();
  await page.waitForTimeout(850);
}
test.beforeEach(async({page})=>{
  await page.goto('/#Car%20map');
  await expect(stage(page)).toHaveAttribute('data-state','ready',{timeout:30000});
  await expect(stage(page)).toHaveAttribute('data-cabin-loaded','true',{timeout:30000});
  await page.waitForTimeout(850);
});

test('blank canvas, free drag, wheel selection preserves camera and replaces conflicting cover',async({page})=>{
  await expect(stage(page)).toHaveAttribute('data-equipped','');
  await view(page,'Wheels');
  const canvas=stage(page).locator('canvas');const bounds=(await canvas.boundingBox())!;
  const initial=await stage(page).getAttribute('data-camera');
  await page.mouse.move(bounds.x+bounds.width*.55,bounds.y+bounds.height*.5);
  await page.mouse.down();await page.mouse.move(bounds.x+bounds.width*.30,bounds.y+bounds.height*.54,{steps:20});await page.mouse.up();
  await page.waitForTimeout(1000);
  const orbited=await stage(page).getAttribute('data-camera');expect(orbited).not.toBe(initial);
  await selectOption(page,'wheel-covers--1');
  await expect(stage(page)).toHaveAttribute('data-equipped','wheel-covers--1');
  sameCamera(await stage(page).getAttribute('data-camera'),orbited);
  await selectOption(page,'wheel-covers--2');
  await expect(stage(page)).toHaveAttribute('data-equipped','wheel-covers--2');
  await expect(item(page,'wheel-covers--1').locator('.map-select')).toHaveAttribute('aria-pressed','false');
  sameCamera(await stage(page).getAttribute('data-camera'),orbited);
  await page.getByRole('button',{name:'Full vehicle',exact:true}).click();await page.waitForTimeout(850);
  expect(await stage(page).getAttribute('data-camera')).not.toBe(orbited);
  await expect(stage(page).locator('canvas')).toBeVisible();
  await expect(page.locator('.product-inspection-stage')).toHaveCount(0);
});

test('under-screen alternatives are exclusive; selected assembly follows a repeating swivel',async({page})=>{
  await view(page,'Dashboard/centre screen');
  await selectOption(page,'physical-controls-s3xy-ecosystem--6');
  await expect(stage(page)).toHaveAttribute('data-equipped',/physical-controls-s3xy-ecosystem--6/);
  await selectOption(page,'physical-controls-s3xy-ecosystem--7');
  await expect(stage(page)).not.toHaveAttribute('data-equipped',/physical-controls-s3xy-ecosystem--6/);
  await expect(stage(page)).toHaveAttribute('data-equipped',/physical-controls-s3xy-ecosystem--7/);
  await selectOption(page,'main-screen-swivel--1');
  const first=await stage(page).getAttribute('data-swivel-angle');
  await page.waitForTimeout(1200);expect(await stage(page).getAttribute('data-swivel-angle')).not.toBe(first);
  await page.waitForTimeout(6300);const later=await stage(page).getAttribute('data-swivel-angle');
  await page.waitForTimeout(900);expect(await stage(page).getAttribute('data-swivel-angle')).not.toBe(later);
  await page.getByRole('button',{name:'Pause effects',exact:true}).click();await page.waitForTimeout(150);
  const paused=await stage(page).getAttribute('data-swivel-angle');await page.waitForTimeout(500);
  expect(await stage(page).getAttribute('data-swivel-angle')).toBe(paused);
  await stage(page).screenshot({path:'test-results/3d-dashboard-equipped.png'});
});

test('clear current view keeps other equipment; clear vehicle removes everything',async({page})=>{
  await view(page,'Wheels');await selectOption(page,'wheel-covers--1');
  await view(page,'Dashboard/centre screen');await selectOption(page,'physical-controls-s3xy-ecosystem--1');
  await page.getByRole('button',{name:'Remove all for this view',exact:true}).click();
  await expect(stage(page)).toHaveAttribute('data-equipped','wheel-covers--1');
  await page.getByRole('button',{name:'Remove all for entire vehicle',exact:true}).click();
  await expect(stage(page)).toHaveAttribute('data-equipped','');
  await page.reload();await expect(stage(page)).toHaveAttribute('data-state','ready');
  await expect(stage(page)).toHaveAttribute('data-equipped','');
});

test('interior controls and blind-spot indicator render, animate and disappear on removal',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await view(page,'Dashboard/centre screen');
  for(const id of ['physical-controls-s3xy-ecosystem--1','physical-controls-s3xy-ecosystem--2','driver-display-instrument-cluster--1','blind-spot-monitoring--1']){
    await selectOption(page,id);await expect(stage(page)).toHaveAttribute('data-equipped',new RegExp(id));
  }
  const before=await stage(page).getAttribute('data-bsm-phase');await page.waitForTimeout(650);
  expect(await stage(page).getAttribute('data-bsm-phase')).not.toBe(before);
  await page.getByRole('button',{name:'Remove all for entire vehicle',exact:true}).click();
  await expect(stage(page)).toHaveAttribute('data-equipped','');
  expect(await stage(page).getAttribute('data-bsm-phase')).toBeNull();expect(errors).toEqual([]);
});

test('every named replacement loads its own photo and opens the same photograph',async({page})=>{
  await page.getByRole('button',{name:'Catalogue',exact:true}).click();
  for(const [id,row] of Object.entries(replacements)){
    await page.getByLabel('Search catalogue').fill(row.patch.name);
    const card=page.getByTestId('product-card').first();
    const base = (photos as Record<string, {
      src: string;
      defaultVariant?: string;
      variants?: Record<string, { src: string; sourceUrl: string }>;
    }>)[id];
    const finish = base.defaultVariant ? base.variants?.[base.defaultVariant] : undefined;
    const expected = finish?.src ?? base.src;
    await expect(card.locator('img')).toHaveAttribute('src',expected);
    await expect.poll(()=>card.locator('img').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
    await card.getByRole('button',{name:/Enlarge photo/}).click();
    const dialog=page.getByRole('dialog');await expect(dialog.locator('.product-lightbox img')).toHaveAttribute('src',expected);
    await expect(dialog.getByRole('link',{name:'Image source'})).toHaveAttribute('href',finish?.sourceUrl ?? row.patch.productUrl);
    await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
  }
});

test('door lights repeat and remain selected when doors move while effects are paused',async({page})=>{
  await view(page,'Doors');await selectOption(page,'door-warning-lights--1');
  await expect(stage(page)).toHaveAttribute('data-equipped','door-warning-lights--1');
  const first=await stage(page).getAttribute('data-door-light-phase');await page.waitForTimeout(500);
  expect(await stage(page).getAttribute('data-door-light-phase')).not.toBe(first);
  await page.getByRole('button',{name:'Pause effects',exact:true}).click();await page.waitForTimeout(100);
  const phase=await stage(page).getAttribute('data-door-light-phase');
  await page.getByRole('button',{name:'Close doors',exact:true}).click();
  await page.getByRole('button',{name:'Open doors',exact:true}).click();
  expect(await stage(page).getAttribute('data-door-light-phase')).toBe(phase);
  await expect(stage(page)).toHaveAttribute('data-equipped','door-warning-lights--1');
});

test('open armrest shows hidden storage and clearing the view removes its accessory',async({page})=>{
  await view(page,'Open storage');await selectOption(page,'hidden-cabin-storage--3');
  await page.getByRole('button',{name:'Open armrest',exact:true}).click();
  await expect(page.getByRole('button',{name:'Close armrest',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(stage(page)).toHaveAttribute('data-equipped','hidden-cabin-storage--3');
  await page.waitForTimeout(800);await stage(page).screenshot({path:'test-results/3d-open-armrest.png'});
  await page.getByRole('button',{name:'Remove all for this view',exact:true}).click();
  await expect(stage(page)).toHaveAttribute('data-equipped','');
});
