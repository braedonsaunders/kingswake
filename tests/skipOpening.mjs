// Tests that start on foot need their first key to reach the player.
export async function skipOpening(page){
 await page.waitForSelector('#loading',{state:'hidden',timeout:60000})
 if(await page.locator('#opening').count()){
  await page.keyboard.press('Space')
  await page.waitForSelector('#opening',{state:'detached'})
 }
}
