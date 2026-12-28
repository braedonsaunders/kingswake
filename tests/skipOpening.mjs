// Somebody new looks themselves over before anything else.
export async function looked(page,done=()=>page.click('#dialog [data-mr="done/"]')){
 await page.waitForSelector('#dialog.mirror .mr',{timeout:4000});await done()
 await page.waitForFunction(()=>document.getElementById('dialog').hidden)
}
// Tests that start on foot need their first key to reach the player.
export async function skipOpening(page){
 await page.waitForSelector('#loading',{state:'hidden',timeout:60000})
 if(await page.locator('#opening').count()){
  await page.keyboard.press('Space')
  await page.waitForSelector('#opening',{state:'detached'})
  await looked(page)
 }
}
