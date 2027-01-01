const {chromium} = require('playwright-core')
module.exports = async function run(test) {
  const browser = await chromium.launch({channel:process.env.FORGE_BROWSER || 'chrome', headless:true})
  try {
    const page = await browser.newPage({viewport:{width:1080,height:1500}})
    await page.context().setOffline(true)
    await test(page)
  } finally { await browser.close() }
}
